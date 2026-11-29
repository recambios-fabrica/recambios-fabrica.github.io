// Portal del empleado · traductor (Groq)
// POST { texts: string[], to: "ro", mode: "ui" | "msg" }
//  - ui: textos de la interfaz (solo RR. HH.). Devuelve { t: string[] }
//  - msg: mensajes entre personal y RR. HH. Devuelve { t: string[], src: string[] }
// No guarda nada: el texto solo se envía a Groq para traducirlo.
const MODELS = (Deno.env.get("GROQ_MODELS") || "openai/gpt-oss-120b,openai/gpt-oss-20b,qwen/qwen3-32b").split(",").map((s) => s.trim()).filter(Boolean);
const DAILY = +(Deno.env.get("TRAD_DAILY") || 400);
const used = new Map<string, { d: string; n: number }>();
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const out = (o: unknown, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { ...CORS, "Content-Type": "application/json" } });
const NAMES: Record<string, string> = {
  es: "Spanish (Spain)", ca: "Catalan", en: "English", ro: "Romanian", fr: "French", pt: "Portuguese (Portugal)", de: "German",
  it: "Italian", pl: "Polish", zh: "Simplified Chinese", tl: "Filipino (Tagalog)", ar: "Modern Standard Arabic", cs: "Czech",
  hu: "Hungarian", wo: "Wolof", uk: "Ukrainian", ru: "Russian", bg: "Bulgarian", nl: "Dutch",
};
function sysPrompt(mode: string, lang: string) {
  if (mode === "ui") {
    return `You translate the user interface of an employee portal (HR self-service) of García de Pou, a Spanish paper and cardboard packaging factory, from Spanish into ${lang}.
Rules:
- You receive a JSON object {"t":[...]} with Spanish strings. Return ONLY a JSON object {"t":[...]} with exactly the same number of strings, in the same order.
- Many strings are fragments that are joined with other strings on screen (they may start or end with punctuation, a comma, a colon, a space, "→", or be lowercase). Translate them as fragments: keep leading/trailing punctuation and symbols and do not add or remove sentence endings.
- Keep placeholders exactly as written: {n}, {M}, {m}. Keep emojis, numbers, URLs, e-mail addresses, "BOE", "RGPD", "PDF", "Excel", "PIN", "IPC", "García de Pou" and product/company names unchanged.
- "RR. HH."/"RRHH" means the Human Resources department. "Nómina" is the monthly payslip/payroll. "Encargado" is the section supervisor. "Comité de empresa" is the works council. "Sábados" are optional Saturday shifts. "Convenio" is the collective labour agreement.
- Glossary: translate "RR. HH."/"RRHH" with the usual name or abbreviation for Human Resources in the target language (never leave "RR. HH."). "Asuntos propios" = personal days off (paid days for personal matters). "Permiso retribuido" = paid leave. "Baja médica" = sick leave. "Encargado" = section supervisor/foreman. "Pendiente encargado" = waiting for the supervisor. "Plantilla" = the workforce/staff.
- Address the employee informally and naturally, as a modern workplace app would in ${lang}. Keep UPPERCASE strings in uppercase. Be concise, like button and menu labels.`;
  }
  return `You translate chat messages between factory employees and the Human Resources department of García de Pou (Spain) into ${lang}.
Rules:
- You receive a JSON object {"t":[...]}. Return ONLY a JSON object {"t":[...],"src":[...]} with the same number of items in the same order.
- "t": the faithful translation into ${lang}, keeping the tone, names, numbers, dates and line breaks. If a message is already in ${lang}, return it unchanged.
- "src": the ISO 639-1 code of the original language of each message (for example "es", "ca", "ro", "ar").
- Translate only. Never answer, summarise or add anything.`;
}
function check(src: string[], t: unknown): (string | null)[] | null {
  if (!Array.isArray(t) || t.length !== src.length) return null;
  const ph = (s: string) => (s.match(/\{[nMm]\}/g) || []).sort().join("");
  let ok = 0;
  const r = src.map((o, i) => {
    let x = typeof t[i] === "string" ? (t[i] as string) : "";
    if (!x.trim() || ph(o) !== ph(x)) return null;
    // conserva los espacios del principio y del final del original
    const lead = (o.match(/^\s*/) || [""])[0], tail = (o.match(/\s*$/) || [""])[0];
    x = lead + x.trim() + tail;
    ok++;
    return x;
  });
  return ok >= Math.ceil(src.length * 0.6) ? r : null;
}
async function groq(key: string, model: string, sys: string, texts: string[]) {
  const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
    body: JSON.stringify({
      model, temperature: 0.2, response_format: { type: "json_object" },
      messages: [{ role: "system", content: sys }, { role: "user", content: JSON.stringify({ t: texts }) }],
    }),
  });
  if (!r.ok) return { err: r.status, wait: +(r.headers.get("retry-after") || 0) };
  const j = await r.json();
  let c = String(j?.choices?.[0]?.message?.content || "").replace(/<think>[\s\S]*?<\/think>/g, "").trim();
  const a = c.indexOf("{"), b = c.lastIndexOf("}");
  if (a >= 0 && b > a) c = c.slice(a, b + 1);
  try { return { data: JSON.parse(c) }; } catch { return { err: 0 }; }
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return out({ error: "Método no permitido" }, 405);
  const key = Deno.env.get("GROQ_API_KEY");
  if (!key) return out({ error: "Falta la clave de IA." }, 503);
  const auth = req.headers.get("Authorization") || "";
  const base = Deno.env.get("SUPABASE_URL") || "", anon = Deno.env.get("SUPABASE_ANON_KEY") || "";
  const u = await fetch(base + "/auth/v1/user", { headers: { Authorization: auth, apikey: anon } }).catch(() => null);
  if (!u || !u.ok) return out({ error: "Tu sesión ha caducado. Vuelve a entrar en el portal." }, 401);
  const uid = (await u.json()).id || "-";
  let body: { texts?: unknown; to?: string; mode?: string } = {};
  try { body = await req.json(); } catch { return out({ error: "Petición no válida" }, 400); }
  const mode = body.mode === "ui" ? "ui" : "msg";
  const to = String(body.to || "").toLowerCase();
  const lang = NAMES[to];
  if (!lang) return out({ error: "Idioma no disponible" }, 400);
  const texts = Array.isArray(body.texts) ? body.texts.map((x) => String(x ?? "")).slice(0, 60) : [];
  if (!texts.length) return out({ t: [], src: [] });
  if (texts.join("").length > 12000) return out({ error: "Demasiado texto de una vez" }, 413);
  if (mode === "ui") {
    const me = await fetch(base + "/rest/v1/rpc/p_me", { method: "POST", headers: { Authorization: auth, apikey: anon, "Content-Type": "application/json" }, body: "{}" }).then((r) => r.ok ? r.json() : null).catch(() => null);
    if (!me || me.role !== "hr") return out({ error: "Solo RR. HH. puede traducir el portal." }, 403);
  } else {
    const today = new Date().toISOString().slice(0, 10);
    const c = used.get(uid);
    const n = c && c.d === today ? c.n : 0;
    if (n >= DAILY) return out({ error: "Se ha llegado al máximo de traducciones de hoy." }, 429);
    used.set(uid, { d: today, n: n + texts.length });
  }
  const sys = sysPrompt(mode, lang);
  let last = "", wait = 0;
  for (const model of MODELS) {
    for (let tries = 0; tries < 2; tries++) {
      const r = await groq(key, model, sys, texts).catch(() => ({ err: -1 } as { err: number }));
      if ("data" in r && r.data) {
        const t = check(texts, (r.data as { t?: unknown }).t);
        if (t) {
          if (mode === "ui") return out({ t, model });
          const s = (r.data as { src?: unknown }).src;
          const src = Array.isArray(s) && s.length === t.length ? s.map((x) => String(x || "").toLowerCase().slice(0, 5)) : t.map(() => "");
          return out({ t: t.map((x, i) => x ?? texts[i]), src, model });
        }
        last = "respuesta incompleta";
        continue;
      }
      const e = (r as { err?: number; wait?: number });
      last = "error " + e.err;
      if (e.err === 429) { wait = Math.max(wait, e.wait || 0); break; }
      if (e.err === 404 || e.err === 400) break;
    }
  }
  return out({ error: "No se ha podido traducir ahora (" + last + "). Inténtalo en un momento.", wait }, wait ? 429 : 502);
});
