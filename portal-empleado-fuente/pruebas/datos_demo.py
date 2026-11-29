"""Datos de demostración con nombres inventados (nunca datos reales)."""
import json,random,datetime as dt,os
AQUI=os.path.dirname(os.path.abspath(__file__))
random.seed(7)
T=dt.date.today()
def d(n):return (T+dt.timedelta(days=n)).isoformat()
nom=['Marta','Jordi','Laura','Sergi','Núria','Ahmed','Ioana','Pau','Cristina','Mohamed','Elena','Xavier','Fatima','Andrei','Marc','Raquel','David','Montse','Joan','Aisha','Carlos','Anna','Mihai','Sara','Oriol','Lucía','Youssef','Gemma','Roberto','Iris','Albert','Rosa','Hassan','Clara','Víctor','Mireia','Florin','Judit','Enric','Olga','Rubén','Alba','Karim','Silvia','Toni','Neus','Adrián','Paula','Ismael','Berta']
ape=['Puig','Serra','Vidal','Roca','Ferrer','Soler','Pujol','Font','Riera','Costa','Martí','Sala','Camps','Bosch','Mas','Pons','Vila','Torres','Romero','Navarro','Popescu','El Amrani','Benali','Ionescu','García','López','Sánchez','Moreno','Ruiz','Ortega']
secs=['Cartón','Servilletas 1','Servilletas 2','Bolsas','Manteles','Mantenimiento','Expedición']
cats=['Categoría 9','Categoría 10','Categoría 11','Categoría 12']
emps=[{'id':2,'no':'90001','name':'Recursos Humanos','center':'Oficinas','role':'hr','active':1,'start':''}]
for i in range(60):
    n=nom[i%len(nom)];a=ape[(i*7)%len(ape)];b=ape[(i*11+3)%len(ape)]
    emps.append({'id':10+i,'no':'%05d'%(1200+i*7),'name':f'{n} {a} {b}','center':secs[i%len(secs)],'role':'employee','active':1,'category':cats[i%4],'start':(T-dt.timedelta(days=200+(i*331)%9000)).isoformat(),'pin':'x'})
emps[1].update({'name':'Marta Puig Serra','center':'Cartón','category':'Categoría 11','start':'2014-03-17'})
rows=[];seq=0
def add(L,x,k=None):
    global seq;seq+=1;rows.append({'list':L,'k':k or ('id:%s'%x['id']),'data':x,'deleted':False,'seq':seq})
for e in emps:add('employees',e)
for e in emps:
    add('signatures',{'id':5000+e['id'],'eid':e['id'],'version':'2026-11.2','at':'2026-11-03T08:10'})
    add('vehicles',{'id':6000+e['id'],'eid':e['id'],'kind':'Coche','brand':'Seat','model':'León','plate':'%04dKLM'%(1000+e['id'])})
lid=100
kinds=[('Baja médica',6),('Vacaciones',4),('Asuntos propios',1),('Permiso retribuido',2),('Cita médica',1)]
for i in range(26):
    e=emps[2+(i*5)%58];k,ln=kinds[i%5];s=d(-25+i)
    st='Aprobada' if i%6 else 'Pendiente'
    add('leaves',{'id':lid,'eid':e['id'],'kind':k,'start':s,'end':(dt.date.fromisoformat(s)+dt.timedelta(days=ln-1)).isoformat(),'status':st,'created':d(-30)});lid+=1
add('leaves',{'id':lid,'eid':10,'kind':'Vacaciones','start':'2026-12-28','end':'2027-01-05','status':'Pendiente','comment':'Navidad en familia','created':d(-1)});lid+=1
add('leaves',{'id':lid,'eid':10,'kind':'Vacaciones','start':'2026-08-03','end':'2026-08-21','status':'Aprobada','created':'2026-05-02'});lid+=1
add('leaves',{'id':lid,'eid':10,'kind':'Cita médica','start':d(-12),'end':d(-12),'status':'Aprobada','created':d(-14)});lid+=1
# nóminas
M=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre']
for i,m in enumerate(M):add('payslips',{'id':300+i,'eid':10,'period':m+' 2026','file':'nomina_%s_2026.pdf'%m.lower(),'created':'2026-%02d-28'%(i+1)})
add('payroll',{'period':'2026-11','close':'2026-11-28','pay':'2026-11-30','note':''},'p:2026-11')
add('payroll',{'period':'2026-12','close':'2026-12-22','pay':'2026-12-31','note':'Este mes el cierre se adelanta por las fiestas.'},'p:2026-12')
for wd in range(0,5):add('shifts',{'eid':10,'weekday':wd,'name':'Mañana','start':'06:00','end':'14:00'},'w:10:%d'%wd)
for i,(f,t) in enumerate([('2026-12-08','Inmaculada Concepción'),('2026-12-25','Navidad'),('2026-12-26','Sant Esteve'),('2026-12-07','Puente (cierre de fábrica)')]):
    add('events',{'id':700+i,'date':f,'title':t,'desc':'','type':'Festivo' if i<3 else 'Vacaciones empresa'})
add('events',{'id':710,'date':'2026-12-03','title':'Formación PRL carretillas','desc':'Sala de formación, 10:00','type':'Prevención'})
# sábados
sid=900
for i in range(9):
    e=emps[2+i*3];st=['Pendiente encargado','Pendiente director','Autorizada'][i%3]
    add('satreq',{'id':sid,'eid':e['id'],'date':['2026-11-28','2026-12-05','2026-12-12'][i%3],'section':e['center'],'status':st,'supBy':'Encargado' if st!='Pendiente encargado' else '','dirBy':'Director' if st=='Autorizada' else '','created':d(-3)});sid+=1
# tickets
TK=[(11,'Nómina','Plus de nocturnidad de octubre',[(11,'Hola, en la nómina de octubre no me aparece el plus de las noches de la semana 42.'),(2,'Hola Jordi, lo revisamos con la gestoría y te confirmamos mañana.')]),
    (16,'Vacaciones y ausencias','Zile libere în decembrie',[(16,'Bună ziua, aș vrea să iau trei zile libere între 22 și 24 decembrie. Este posibil?'),(2,'Hola Ioana, sí, sin problema. Pídelas en el calendario y tu encargado las aprobará.'),(16,'Mulțumesc mult!')]),
    (24,'Certificados','Certificado de empresa',[(24,'Necesito un certificado de empresa para el banco.')]),
    (31,'Cambio de domiciliación bancaria','Cambio de cuenta',[(31,'He cambiado de banco, adjunto el certificado de titularidad.')])]
tid=800;mid=820
for j,(eid,cat,sub,msgs) in enumerate(TK):
    add('tickets',{'id':tid,'eid':eid,'cat':cat,'subject':sub,'status':'Abierto' if j!=3 else 'En curso','created':'2026-11-2%dT09:00'%(j+2),'updated':'2026-11-26T1%d:00'%j})
    for k,(snd,txt) in enumerate(msgs):
        add('tmsgs',{'id':mid,'tid':tid,'sender':snd,'message':txt,'created':'2026-11-26T%02d:%02d'%(8+j,10+k*7)});mid+=1
    tid+=1
add('consents',{'id':950,'cid':'trad','eid':16,'decision':'acepto','at':'2026-11-20T10:00'})
# firmas
sd=[(970,'Normas de seguridad en la Nave 1','all','2026-12-10',0.72),(971,'Protocolo de carretillas elevadoras','secs','2026-12-05',0.45),(972,'Entrega de EPIs 2026','all','',0.91)]
for did,t,aud,dl,frac in sd:
    add('sdocs',{'id':did,'title':t,'aud':aud,'secs':['Cartón','Expedición'] if aud=='secs' else [],'active':1,'created':d(-10),'deadline':dl,'files':[]})
    who=[e for e in emps[1:] if aud=='all' or e['center'] in ('Cartón','Expedición')]
    for e in who[:int(len(who)*frac)]:add('sdsigs',{'id':did*1000+e['id'],'did':did,'eid':e['id'],'at':d(-3)+'T10:00'})
# formación
for i in range(8):
    e=emps[3+i*6];add('trainings',{'id':1100+i,'eid':e['id'],'title':['Carretilla elevadora','PRL básico','Primeros auxilios','Puente grúa'][i%4],'done':'2024-01-10','expires':d([-15,20,45,300,-40,70,500,10][i]),'status':'ok'})
# EPIs
for i in range(6):
    e=emps[4+i*7];add('epis',{'id':1200+i,'eid':e['id'],'section':e['center'],'status':['Pendiente','Entregado','Recibido'][i%3],'req_at':d(-i-1)+'T08:00','items':{},'note':['Guantes anticorte talla 9','Gafas de protección','Botas S3 talla 42'][i%3]})
# comunicados
add('posts',{'id':1300,'role':'hr','title':'Cena de Navidad','body':'Este año la cena será el 19 de diciembre. Apúntate antes del día 10.','category':'Empresa','created':'2026-11-24T09:00','published':1})
add('posts',{'id':1301,'role':'hr','title':'Calendario laboral 2027','body':'Ya está disponible el calendario de 2027 en Información de empresa.','category':'RR. HH.','created':'2026-11-20T09:00','published':1})
json.dump(rows,open(os.path.join(AQUI,'datos_demo.json'),'w'),ensure_ascii=False)
absrows=[{'section':s,'total':t,'baja':b,'vac':v,'otros':o} for s,t,b,v,o in [('Cartón',58,3,4,1),('Servilletas 1',46,2,2,1),('Servilletas 2',41,1,3,0),('Bolsas',52,4,2,2),('Manteles',38,1,1,0),('Mantenimiento',22,0,1,1),('Expedición',30,2,1,0)]]
json.dump(absrows,open(os.path.join(AQUI,'presencia_demo.json'),'w'))
print(len(rows))
