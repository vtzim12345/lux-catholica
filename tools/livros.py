# Gera assets/livros/*.json a partir de tools/livros-busca.json (textos da Wikisource).
import json,re,hashlib,sys
from bs4 import BeautifulSoup,Comment
d=json.load(open('tools/livros-busca.json'))['textos']
M=json.load(open('tools/livros-mais.json'))
d.update(M['textos'])
d['enchiridion']=[x for x in d['enchiridion'] if x['t']=='Enchiridion de Fide, Spe et Charitate']
d['soliloquia']=[x for x in d['soliloquia'] if x['t']=='Soliloquia animae ad Deum']
d['magistro']=[x for x in d['magistro'] if x['t']=='De magistro']
d['civitate']=[x for x in d['civitate'] if '/' in x['t']]
R={'I':1,'V':5,'X':10,'L':50}
def romano(x): return sum(-R[c] if i+1<len(x) and R[x[i+1]]>R[c] else R[c] for i,c in enumerate(x))
d['civitate'].sort(key=lambda x:romano(x['t'].split('Liber ')[-1]) if 'Liber' in x['t'] else 0)
d['historia-futuro'].sort(key=lambda x:romano(x['t'].split('/')[-1]))
BLOCOS=['p','h2','h3','h4','li','dd','dt','blockquote']
LIXO='.headertemplate,.noprint,.titulusHeaderBox,.ws-noexport,.pagenum,.ws-pagenum,.reference,.references,.mw-editsection,.mw-references-wrap,.mw-collapsible,.navbox,.toc,style,script,table,sup.reference,.header_notes,#headerContainer,.gen_header_title,figure,audio'
def limpa(t): return re.sub(r'\s+',' ',t.replace('\xa0',' ')).strip()
def blocos(h):
    s=BeautifulSoup(h,'html.parser')
    for c in s.find_all(string=lambda x:isinstance(x,Comment)): c.extract()
    for e in s.select(LIXO): e.decompose()
    for e in s.select('[class*=header]'): e.decompose()
    for br in s.find_all('br'): br.replace_with('\n')
    out=[]
    raiz=s.select_one('.mw-parser-output') or s
    def anda(el):
        for c in el.children:
            nome=getattr(c,'name',None)
            if nome is None:
                t=limpa(str(c))
                if len(t)>60: out.append(['p',t])
                continue
            if nome in BLOCOS and not c.find(BLOCOS):
                for i,parte in enumerate(c.get_text().split('\n')):
                    t=limpa(parte)
                    if t: out.append(['h' if nome[0]=='h' else 'p',t])
            elif nome in('span','i','b','a','em','strong'):
                t=limpa(c.get_text())
                if len(t)>60: out.append(['p',t])
            else: anda(c)
    anda(raiz)
    lixo=re.compile(r'^(←|→|↑|EPUB|Informações desta edição|Liber [IVX]+\s*(Liber [IVX]+)?$|Caput [IVX]+$|Prologus Caput)|Ouça este texto')
    return [b for b in out if not lixo.search(b[1]) and re.search(r'\w',b[1])]
def titulo(k,t,bl,i):
    n=t.split('/')[-1]
    if k=='vida-anchieta':
        if i==0: return 'Apresentação'
        return 'Livro '+t.split('/')[1]+', capítulo '+n
    if k=='castelo-perigoso': return n if n=='Prólogo' else 'Capítulo '+n
    if k=='imitatione': return 'Liber '+n
    if k=='historia-futuro': return 'Livro I, capítulo '+n
    if k=='consolatione': return 'De consolatione philosophiae'
    return n
LIVROS={
 'vieira-sermoes':('Sermões escolhidos','Padre Antônio Vieira','pt','Pregação','Sete sermões do século XVII, entre eles o da Sexagésima.'),
 'vida-anchieta':('Vida do Padre José de Anchieta','Padre Pero Rodrigues','pt','Vidas de santos','Biografia escrita por um contemporâneo de São José de Anchieta.'),
 'castelo-perigoso':('Castelo Perigoso','Autor desconhecido','pt','Espiritualidade','Tratado medieval português de vida interior, em linguagem antiga.'),
 'imitatione':('De imitatione Christi','Tomás de Kempis','la','Espiritualidade','A Imitação de Cristo no original latino.'),
 'confessiones':('Confessiones','Santo Agostinho','la','Padres da Igreja','Os treze livros das Confissões em latim.'),
 'regula-benedicti':('Regula Sancti Benedicti','São Bento','la','Vida religiosa','A Regra de São Bento em latim.'),
 'regula-augustini':('Regula Sancti Augustini','Santo Agostinho','la','Vida religiosa','A Regra de Santo Agostinho em latim.'),
 'proslogion':('Proslogion','Santo Anselmo','la','Teologia','Meditação sobre a existência de Deus.'),
 'itinerarium':('Itinerarium mentis in Deum','São Boaventura','la','Teologia','O caminho da alma até Deus.'),
 'historia-futuro':('História do Futuro (Livro I)','Padre Antônio Vieira','pt','Teologia','O primeiro livro da obra profética de Vieira.'),
 'civitate':('De civitate Dei','Santo Agostinho','la','Padres da Igreja','A Cidade de Deus, em latim.'),
 'enchiridion':('Enchiridion de fide, spe et caritate','Santo Agostinho','la','Padres da Igreja','Manual sobre a fé, a esperança e a caridade.'),
 'magistro':('De magistro','Santo Agostinho','la','Padres da Igreja','Diálogo sobre o Mestre que ensina por dentro.'),
 'soliloquia':('Soliloquia animae ad Deum','Autor incerto (atribuído no passado a Santo Agostinho)','la','Oração','Colóquios da alma com Deus.'),
 'diligendo-deo':('De diligendo Deo','Autor incerto','la','Espiritualidade','Sobre o amor a Deus e ao próximo (texto transmitido na Patrologia Latina).'),
 'consolatione':('De consolatione philosophiae','Boécio','la','Filosofia cristã','A consolação escrita na prisão.'),
 'ente':('De ente et essentia','Santo Tomás de Aquino','la','Filosofia cristã','Pequeno tratado sobre o ser e a essência.'),
 'regula-francisci':('Regula Bullata','São Francisco de Assis','la','Vida religiosa','A Regra franciscana aprovada em 1223.'),
 'regula-clarae':('Regula Sanctae Clarae','Santa Clara de Assis','la','Vida religiosa','A Regra das Irmãs Pobres.')}
cat=[]
for k,(tit,autor,lingua,tema,desc) in LIVROS.items():
    caps=[]
    for i,x in enumerate(d[k]):
        bl=blocos(x['html'])
        if k=='vida-anchieta' and i==0: continue
        if sum(len(b[1]) for b in bl)<150: print('curto',k,x['t'],bl[:3]); continue
        junto=[];num=''
        for tp,tx in bl:
            if re.fullmatch(r'[\d.]+',tx): num=tx+' '; continue
            if tx!='Notas': junto.append([tp,num+tx]); num=''
        bl=junto
        if k=='magistro':
            u=[]
            for tp,tx in bl:
                if u and not re.search(r'[.?!:]$',u[-1][1]) and len(u[-1][1])<1500: u[-1][1]+=' '+tx
                else: u.append([tp,tx])
            bl=u
        # parágrafos enormes são divididos em frases, para ler e traduzir em partes
        partes=[]
        for tp,tx in bl:
            while len(tx)>2000:
                c=max(tx.rfind(p,600,1800) for p in ('. ','? ','! '))
                if c<0: c=tx.rfind(' ',600,1800)
                partes.append([tp,tx[:c+1].strip()]); tx=tx[c+1:].strip()
            partes.append([tp,tx])
        bl=[b for b in partes if not re.match(r'(Migne Patrologia|AucInc\.|Boetiu\.|Auctor incertus$)',b[1])]
        caps.append({'t':titulo(k,x['t'],bl,i),'u':x['url'],'b':bl})
    raw=json.dumps({'capitulos':caps},ensure_ascii=False,separators=(',',':'))
    open(f'assets/livros/{k}.json','w').write(raw)
    letras=sum(len(b[1]) for c in caps for b in c['b'])
    cat.append({'id':k,'titulo':tit,'autor':autor,'lingua':lingua,'tema':tema,'desc':desc,'tipo':'texto','capitulos':len(caps),'paginas':round(letras/1500),'v':hashlib.sha1(raw.encode()).hexdigest()[:8],'fonte':caps[0]['u']})
    print(k,len(caps),letras,len(raw))
    for c in (caps[0],caps[-1]): print('   [',c['t'],']',c['b'][0][1][:150],'…',c['b'][-1][1][-100:])
# Livros antigos digitalizados (Internet Archive): só obras publicadas até 1928.
S=json.load(open('tools/livros-busca.json'))['scans']
S.update({i:{**x,'paginas':True,'restrito':''} for i,x in M['scans'].items()})
SCANS=[
('imitaodechri00thom','Imitação de Christo','Tomás de Kempis','Espiritualidade',1848),
('introducav00fran','Introducção à vida devota','São Francisco de Sales','Espiritualidade',1784),
('exerciciosespiri01lisbuoft','Exercícios espirituaes e meditações (vol. 1)','Autor não indicado','Espiritualidade',1731),
('pampartidoempe0102bernuoft','Pão partido em pequeninos','Padre Manuel Bernardes','Catequese',1726),
('resumodocatecism00gaum','Resumo do catecismo de perseverança','Jean-Joseph Gaume','Catequese',1868),
('catecismobrasili00ara','Catecismo brasílico da doutrina christãa','Padre Antônio de Araújo','Catequese',1686),
('biblia-sagrada-vulgata-antonio-pereira-de-figueiredo-1866','Bíblia Sagrada (Vulgata)','Tradução de António Pereira de Figueiredo','Sagrada Escritura',1866),
('onovotestamentod00lisb','O Novo Testamento','Edição de 1903','Sagrada Escritura',1903),
('DELTA53587_1FA','Horas Marianas','Ofício menor de Nossa Senhora','Oração',1824),
('mariarosamystica00viei','Maria Rosa Mystica: sermões do Rosário','Padre Antônio Vieira','Nossa Senhora',1686),
('historiadocultod00pime','História do culto de Nossa Senhora em Portugal','Alberto Pimentel','Nossa Senhora',1899),
('santuariomariano01sant','Santuário Mariano (tomo 1)','Frei Agostinho de Santa Maria','Nossa Senhora',1707),
('flossanctorumhis00rosa','Flos sanctorum: vidas de Cristo, de Maria e dos santos','Frei Diogo do Rosário','Vidas de santos',1681),
('ograndethaumatu01nevegoog','O grande thaumaturgo de Portugal, Santo Antônio','Carlos das Neves','Vidas de santos',1895),
('vidadobeatonunoa00cordiala','Vida do Beato Nuno Álvares Pereira','Valério A. Cordeiro','Vidas de santos',1921),
('vidaeregrasrelig00fruc','Vida e regras religiosas de São Frutuoso','São Frutuoso de Braga','Vida religiosa',1805),
('chronicadoscarme02sant','Chrônica dos carmelitas (tomo 2)','Frei José Pereira de Santana','Vida religiosa',1745),
('sermesselectos00vieigoog','Sermões selectos','Padre Antônio Vieira','Pregação',1872),
('sermoensdopanton01viei','Sermões (tomo de 1683)','Padre Antônio Vieira','Pregação',1683),
('ramalheteespirit00antouoft','Ramalhete espiritual','Frei Antônio das Chagas','Pregação',1764),
('meditaoensdaglo00quengoog','Meditações da gloriosa Ressurreição','Bartolomeu do Quental','Espiritualidade',1683),
('bub_gb_KAdCAAAAYAAJ','História da Egreja Catholica em Portugal e no Brasil','José de Sousa Amado','História',1870)]
SCANS+=[('DELTA53587_2FA', 'Formulário de orações e devoções', 'Autor não indicado', 'Oração', 1824), ('devoamdosantis00branuoft', 'Devoção do Santíssimo Coração de Jesus', 'Francisco Brandão', 'Oração', 1734), ('vidadogloriosopa00castuoft', 'Vida do glorioso patriarca São José', 'João Baptista de Castro', 'Vidas de santos', 1761), ('vidaprodigiozaep00fran', 'Vida e milagres de São Francisco de Paula', 'Francisco de Paula Bossio', 'Vidas de santos', 1779), ('vidaemilagresde00biblgoog', 'Vida e milagres de Santo Antônio de Lisboa', 'Edição de Fortunato de São Boaventura', 'Vidas de santos', 1830), ('olivrodaslagrima00pime', 'O livro das lágrimas: legendas de Santo Antônio', 'Alberto Pimentel', 'Vidas de santos', 1874), ('bub_gb_-NwzgDXrRmIC', 'Cuidados da morte e descuidos da vida', 'Boaventura Maciel Aranha', 'Vidas de santos', 1761), ('1730estimuloprat00bernuoft', 'Estímulo prático para seguir o bem', 'Padre Manuel Bernardes', 'Espiritualidade', 1730), ('novaflorestaousy01bernuoft', 'Nova floresta (tomo 1)', 'Padre Manuel Bernardes', 'Espiritualidade', 1706), ('novaflorestaousy02bernuoft', 'Nova floresta (tomo 2)', 'Padre Manuel Bernardes', 'Espiritualidade', 1706), ('DELTA53662_1FA', 'Manuel Bernardes: excertos', 'Padre Manuel Bernardes', 'Espiritualidade', 1865), ('instrucesgeraese00poug', 'Instruções gerais em forma de catecismo', 'François-Aimé Pouget', 'Catequese', 1770), ('cartasdopadreant00viei', 'Cartas do Padre Antônio Vieira', 'Padre Antônio Vieira', 'Cartas', 1912), ('bub_gb_4qkDAAAAYAAJ', 'Cartas do Padre Vieira (edição de 1854)', 'Padre Antônio Vieira', 'Cartas', 1854), ('sermoensdopanton00viei', 'Sermões (tomo de 1699)', 'Padre Antônio Vieira', 'Pregação', 1699), ('xavierdormindoex00viei', 'Xavier dormindo e Xavier acordado', 'Padre Antônio Vieira', 'Pregação', 1694), ('historiadasorden01branuoft', 'História das ordens monásticas em Portugal (vol. 1)', 'Manuel Bernardes Branco', 'História', 1888), ('deimitationechri00thom', 'De imitatione Christi (edição de 1889)', 'Tomás de Kempis', 'Espiritualidade', 1889)]
S.update({i:{**x,'paginas':True,'restrito':''} for i,x in json.load(open('tools/missais.json'))['scans'].items()})
ML='Missais e liturgia';IR='Igreja Católica'
LATIM={'deimitationechri00thom'}
for i,t,a,tema,ano in [
('missaleromanumex1889cath','Missale Romanum (1889)',IR,ML,1889),
('missale-romanum-1862','Missale Romanum (1862)',IR,ML,1862),
('missaleromanume00cath','Missale Romanum (1835)',IR,ML,1835),
('missaleromanumes00cath','Missale Romanum (1772)',IR,ML,1772),
('missaleromanumex00cath_0','Missale Romanum (1736)',IR,ML,1736),
('missaleromanumex00cath','Missale Romanum (1690)',IR,ML,1690),
('bub_gb_adC-aRGza70C','Missale Romanum de São Pio V (1570)',IR,ML,1570),
('ritualeromanum00cath','Rituale Romanum (1903)',IR,ML,1903),
('p1breviariumroma00cathuoft','Breviarium Romanum, parte 1 (1888)',IR,ML,1888),
('p2breviariumroma00cathuoft','Breviarium Romanum, parte 2 (1888)',IR,ML,1888),
('p3breviariumroma00cathuoft','Breviarium Romanum, parte 3 (1888)',IR,ML,1888),
('p4breviariumroma00cathuoft','Breviarium Romanum, parte 4 (1888)',IR,ML,1888),
('methododaliturgi00reis','Método da liturgia bracarense: como celebrar a Missa','António Tomás dos Reis',ML,1837),
('gri_33125007759364','Catechismus do Concílio de Trento (1905)',IR,'Catequese',1905),
('bub_gb_0KgukX-y27EC','Catechismus do Concílio de Trento (1855)',IR,'Catequese',1855),
('compendiodadoutr00bett','Compêndio da doutrina cristã em português e língua brasílica','João Felipe Bettendorff','Catequese',1800),
('catecismodadoutr00mami','Catecismo da doutrina cristã na língua kiriri','Luís Vincencio Mamiani','Catequese',1698),
('novena-de-nossa-senhora-do-desterro','Novena de Nossa Senhora do Desterro','Padre Manoel José','Oração',1803),
('wotb_6743637','Novena de Santa Rita de Cássia (1747)','Autor não indicado','Oração',1747),
('NovenaDaLaMilagrosaProtectora','Novena de Santa Rita de Cássia (1756)','Autor não indicado','Oração',1756),
('novaflorestaousy03bernuoft','Nova floresta (tomo 3)','Padre Manuel Bernardes','Espiritualidade',1706),
('novaflorestaousy04bernuoft','Nova floresta (tomo 4)','Padre Manuel Bernardes','Espiritualidade',1706),
('novaflorestaousy05bernuoft','Nova floresta (tomo 5)','Padre Manuel Bernardes','Espiritualidade',1706),
('res-1301-v_0000_capa-lombada_t24-C-R0150','Vida da Rainha Santa Isabel','Frei Francisco Brandão','Vidas de santos',1672),
('vida-do-patriarcha-sam-bruno-1649','Vida do patriarca São Bruno','Dom Basílio de Faria','Vidas de santos',1649),
('wotb_8690881','Epítome da vida de Santa Joana, Princesa de Portugal','António da Silveira','Vidas de santos',1755),
('wotb_6743690','Vida da venerável Madre Rosa Maria Serio','Giuseppe Gentili','Vidas de santos',1762),
('historiadaporten00coim','Vida de Santa Genoveva de Brabante','Manuel de Coimbra','Vidas de santos',1815),
('vidadesantasteph00amad','Vida de Santa Stephania','José de Sousa Amado','Vidas de santos',1858),
('roque_gonzalez','Vida e obras do Padre Roque González','Carlos Teschauer','Vidas de santos',1928),
('imagemdavirtudee02fran','Imagem da virtude: o noviciado jesuíta de Évora','António Franco','Vida religiosa',1714)]:
    SCANS.append((i,t,a,tema,ano))
    if t.startswith(('Missale','Rituale','Breviarium','Catechismus')): LATIM.add(i)
for i,t,a,tema,ano in SCANS:
    x=S[i]; assert x['pdf'] and x['paginas'] and not x['restrito'],i
    cat.append({'id':i,'titulo':t,'autor':a,'lingua':'la' if i in LATIM else 'pt','tema':tema,'ano':ano,'tipo':'scan','pdf':x['pdf'],'mb':round(x['tam']/1e6)})
json.dump({'livros':cat},open('assets/dados/biblioteca.json','w'),ensure_ascii=False,separators=(',',':'))

# Textos em latim que o servidor pode traduzir.
open('api/_latim.js','w').write('// Gerado por tools/livros.py.\nmodule.exports = {\n'+',\n'.join(f"  '{b['id']}': require('../assets/livros/{b['id']}.json')" for b in cat if b.get('tipo')=='texto' and b['lingua']=='la')+'\n};\n')
