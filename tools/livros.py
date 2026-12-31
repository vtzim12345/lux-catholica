# Gera assets/livros/*.json a partir de tools/livros-busca.json (textos da Wikisource).
import json,re,hashlib,sys
from bs4 import BeautifulSoup,Comment
d=json.load(open('tools/livros-busca.json'))['textos']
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
 'itinerarium':('Itinerarium mentis in Deum','São Boaventura','la','Teologia','O caminho da alma até Deus.')}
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
        caps.append({'t':titulo(k,x['t'],bl,i),'u':x['url'],'b':bl})
    raw=json.dumps({'capitulos':caps},ensure_ascii=False,separators=(',',':'))
    open(f'assets/livros/{k}.json','w').write(raw)
    letras=sum(len(b[1]) for c in caps for b in c['b'])
    cat.append({'id':k,'titulo':tit,'autor':autor,'lingua':lingua,'tema':tema,'desc':desc,'tipo':'texto','capitulos':len(caps),'paginas':round(letras/1500),'v':hashlib.sha1(raw.encode()).hexdigest()[:8],'fonte':caps[0]['u']})
    print(k,len(caps),letras,len(raw))
    for c in (caps[0],caps[-1]): print('   [',c['t'],']',c['b'][0][1][:150],'…',c['b'][-1][1][-100:])
# Livros antigos digitalizados (Internet Archive): só obras publicadas até 1928.
S=json.load(open('tools/livros-busca.json'))['scans']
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
for i,t,a,tema,ano in SCANS:
    x=S[i]; assert x['pdf'] and x['paginas'] and not x['restrito'],i
    cat.append({'id':i,'titulo':t,'autor':a,'lingua':'pt','tema':tema,'ano':ano,'tipo':'scan','pdf':x['pdf'],'mb':round(x['tam']/1e6)})
json.dump({'livros':cat},open('assets/dados/biblioteca.json','w'),ensure_ascii=False,separators=(',',':'))
