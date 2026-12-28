"""Gera assets/vulgata/<n>.json (Vulgata Clementina, domínio público) a partir de
lat-clementine.usfx.xml de github.com/seven1m/open-bibles. Uso: python3 tools/vulgata.py arquivo.xml"""
import json, re, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parent.parent
ids = ('GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH TOB JDT EST 1MA 2MA JOB PSA PRO ECC SNG WIS SIR ISA JER LAM BAR EZK DAN '
       'HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV').split()
xml = open(sys.argv[1], encoding='utf-8').read()
livros = dict(re.findall(r'<book id="(\w+)">(.*?)</book>', xml, re.S))
pt = json.load(open(raiz / 'assets/biblia.json', encoding='utf-8'))
assert len(ids) == len(pt)
for n, i in enumerate(ids):
    caps = []
    for c, corpo in re.findall(r'<c id="(\d+)"\s*/>(.*?)(?=<c id=|$)', livros[i], re.S):
        vs = []
        for v, t in re.findall(r'<v id="(\d+)"[^>]*/>(.*?)<ve\s*/>', corpo, re.S):
            t = re.sub(r'<f .*?</f>|<x .*?</x>', '', t, flags=re.S)
            t = ' '.join(re.sub(r'<[^>]+>', ' ', t).split())
            while len(vs) < int(v) - 1: vs.append('')
            vs.append(t)
        caps.append(vs)
    (raiz / f'assets/vulgata/{n}.json').write_text(json.dumps(caps, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    dif = sum(1 for k, cap in enumerate(pt[n][3][:len(caps)]) if len(cap) != len(caps[k]))
    if len(caps) != len(pt[n][3]) or dif > 3: print(pt[n][1], 'caps', len(caps), '/', len(pt[n][3]), '· capítulos com contagem diferente:', dif)
