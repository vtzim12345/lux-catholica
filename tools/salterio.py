"""Gera assets/dados/salterio.json: distribuição dos salmos e cânticos no saltério de 4 semanas
da Liturgia das Horas (referências conferidas em https://catholic-resources.org/LoH/Psalter.html),
já convertidas para a numeração da Bíblia do site (Vulgata). Só referências; o texto vem de biblia.json."""
import json, pathlib, re
R = pathlib.Path(__file__).resolve().parent.parent
B = json.loads((R/'assets/biblia.json').read_text(encoding='utf-8'))
IX = {b[1]: i for i, b in enumerate(B)}
# Semana|dia: horas separadas por " / "; itens por "; ". 's' = variante dos tempos fortes, 'c' = do Tempo Comum.
T = '''
1 dom: o 1;2;3 / l 63:2-9;Dn 3:57-88,56;149 / m 118:1-9;118:10-18;118:19-29 / i 141:1-9;142;Fl 2:6-11 / v 110:1-5,7;114;Ap 19:1-7
1 seg: o 6;9:2-11;9:12-21 / l 5:2-10,12-13;1Cr 29:10-13;29 / m 19:8-15;7:2-10;7:11-18 / v 11;15;Ef 1:3-10
1 ter: o 10:1-11;10:12-18;12 / l 24;Tb 13:1-8;33 / m 119:1-8;13;14 / v 20;21:2-8,14;Ap 4:11;5:9,10,12
1 qua: o 18:2-7;18:8-20;18:21-30 / l 36;Jt 16:2-3,13-15;47 / m 119:9-16;17:1-9;17:9-15 / v 27:1-6;27:7-14;Cl 1:12-20
1 qui: o 18:31-35;18:36-46;18:47-51 / l 57;Jr 31:10-14;48 / m 119:17-24;25:1-11;25:12-22 / v 30;32;Ap 11:17-18;12:10-12
1 sex: o 35:1-2,3,9-12;35:13-16;35:17-19,22-23,27-28 / l 51;Is 45:15-25;100 / m 119:25-32;26;28:1-3,6-9 / v 41;46;Ap 15:3-4
1 sab: s 105:1-15;105:16-22;105:23-45 / c 131;132:1-10;132:11-18 / l 119:145-152;Ex 15:1-4,8-13,17-18;117 / m 119:33-40;34:2-11;34:12-23
2 dom: i 119:105-112;16;Fl 2:6-11 / o 104:1-12;104:13-23;104:24-35 / l 118;Dn 3:52-57;150 / m 23;76:2-7;76:8-13 / v 110:1-5,7;115;Ap 19:1-7
2 seg: o 31:2-9;31:10-17;31:20-25 / l 42;Eclo 36:1-5,10-13;19:2-7 / m 119:41-48;40:2-9;40:10-14,17-18 / v 45:2-10;45:11-18;Ef 1:3-10
2 ter: o 37:1-11;37:12-29;37:30-40 / l 43;Is 38:10-14,17-20;65 / m 119:49-56;53;54:3-6,8-9 / v 49:2-13;49:14-21;Ap 4:11;5:9,10,12
2 qua: o 39:2-7;39:8-14;52 / l 77;1Sm 2:1-10;97 / m 119:57-64;55:2-12;55:13-15,17-24 / v 62;67;Cl 1:12-20
2 qui: o 44:2-9;44:10-17;44:18-27 / l 80;Is 12:1-6;81 / m 119:65-72;56:2-7,9-14;57 / v 72:2-11;72:12-19;Ap 11:17-18;12:10-12
2 sex: o 38:2-5;38:6-13;38:14-23 / l 51;Hab 3:2-4,13,15-19;147:12-20 / m 119:73-80;59:2-5,10-11,17-18;60 / v 116:1-9;121;Ap 15:3-4
2 sab: s 106:1-18;106:19-33;106:34-48 / c 136:1-9;136:10-15;136:16-26 / l 92;Dt 32:1-12;8 / m 119:81-88;61;64
3 dom: i 113;116:10-19;Fl 2:6-11 / o 145:1-9;145:10-13;145:13-21 / l 93;Dn 3:57-88,56;148 / m 118:1-9;118:10-18;118:19-29 / v 110:1-5,7;111;Ap 19:1-7
3 seg: o 50:1-6;50:7-15;50:16-23 / l 84;Is 2:2-5;96 / m 119:89-96;71:1-13;71:14-24 / v 123;124;Ef 1:3-10
3 ter: o 68:2-11;68:12-24;68:25-36 / l 85;Is 26:1-4,7-9,12;67 / m 119:97-104;74:1-12;74:13-23 / v 125;131;Ap 4:11;5:9,10,12
3 qua: o 89:2-19;89:20-30;89:31-38 / l 86;Is 33:13-16;98 / m 119:105-112;70;75 / v 126;127;Cl 1:12-20
3 qui: o 89:39-46;89:47-53;90 / l 87;Is 40:10-17;99 / m 119:113-120;79:1-5,8-11,13;80 / v 132:1-10;132:11-18;Ap 11:17-18;12:10-12
3 sex: o 69:2-13;69:14-22;69:30-37 / l 51;Jr 14:17-21;100 / m 22:2-12;22:13-23;22:24-32 / v 135:1-12;135:13-21;Ap 15:3-4
3 sab: o 107:1-16;107:17-32;107:33-43 / l 119:145-152;Sb 9:1-6,9-11;117 / m 119:121-128;34:2-11;34:12-23
4 dom: i 122;130;Fl 2:6-11 / o 24;66:2-12;66:13-20 / l 118;Dn 3:52-57;150 / m 23;76:2-7;76:8-13 / v 110:1-5,7;112;Ap 19:1-7
4 seg: o 73:1-12;73:13-20;73:21-28 / l 90;Is 42:10-16;135:1-12 / m 119:129-136;82;120 / v 136:1-9;136:10-26;Ef 1:3-10
4 ter: o 102:2-12;102:13-23;102:24-29 / l 101;Dn 3:26,27,29,34-41;144:1-10 / m 119:137-144;88:2-8;88:9-19 / v 137:1-6;138;Ap 4:11;5:9,10,12
4 qua: o 103:1-7;103:8-16;103:17-22 / l 108;Is 61:10-11 + Is 62:1-5;146 / m 119:145-152;94:1-11;94:12-23 / v 139:1-12;139:13-18,23-24;Cl 1:12-20
4 qui: o 44:2-9;44:10-17;44:18-27 / l 143:1-11;Is 66:10-14;147:1-11 / m 119:153-160;128;129 / v 144:1-8;144:9-15;Ap 11:17-18;12:10-12
4 sex: s 78:1-16;78:17-31;78:32-39 / c 55:2-10;55:10-15;55:17-24 / l 51;Tb 13:8-11,13-15;147:12-20 / m 119:161-168;133;140:2-9,13-14 / v 145:1-13;145:13-21;Ap 15:3-4
4 sab: s 78:40-51;78:52-64;78:65-72 / c 50:1-6;50:7-15;50:16-23 / l 92;Ez 36:24-28;8 / m 119:169-176;45:2-10;45:11-18
'''
# Cânticos do AT cuja contagem de versículos muda na Vulgata (conferidos no texto do site).
VG = {'Tb 13:1-8': '13:1-8', 'Tb 13:8-11,13-15': '13:10-18', 'Jt 16:2-3,13-15': '16:2-3,15-18', 'Eclo 36:1-5,10-13': '36:1-6,13-16'}
def vv(s):
    out = []
    for p in s.split(','):
        a, _, b = p.partition('-'); out.append([int(a), int(b or a)])
    return out
def fatias(livro, cap, faixas, desloc=0):
    n = len(B[IX[livro]][3][cap-1]); out = []
    for a, b in faixas:
        a, b = a+desloc, min(b+desloc, n)
        assert 1 <= a <= b <= n, (livro, cap, a, b, n)
        out.append([a, b])
    return {'l': IX[livro], 'c': cap, 'v': out}
def salmo(ref):
    m = re.fullmatch(r'(\d+)(?::([\d,\-]+))?', ref); n = int(m[1]); f = vv(m[2]) if m[2] else None
    d, desl = n, 0
    if n == 10: d, desl = 9, 21
    elif 11 <= n <= 113: d = n-1
    elif n == 114: d = 113
    elif n == 115: d, desl = 113, 8
    elif n == 116: d, desl = (114, 0) if f[0][0] < 10 else (115, -9)
    elif 117 <= n <= 146: d = n-1
    elif n == 147: d, desl = (146, 0) if f[0][0] < 12 else (147, -11)
    total = len(B[IX['Sl']][3][d-1])
    x = fatias('Sl', d, f or [[1-desl, total-desl]], desl)
    nome = f'Salmo {n}' + (f' ({d})' if d != n else '') + (f', {m[2]}' if m[2] else '')
    return {'t': nome, 'p': [x], 's': 1}
def item(ref):
    if re.match(r'\d+(?::|$)', ref): return salmo(ref)
    partes = []
    if ref.startswith('Ap 4:11;'): partes = [fatias('Ap', 4, [[11, 11]]), fatias('Ap', 5, [[9, 10], [12, 12]])]
    elif ref.startswith('Ap 11:'): partes = [fatias('Ap', 11, [[17, 18]]), fatias('Ap', 12, [[10, 12]])]
    else:
        for p in ref.split(' + '):
            livro, r = p.rsplit(' ', 1); cap, v = r.split(':')
            v = VG.get(p, r).split(':')[1]
            partes.append(fatias(livro, int(cap), vv(v)))
    rot = ref.replace(':', ',').replace(' + Is ', '; ')
    return {'t': 'Cântico — ' + rot, 'p': partes}
def itens(txt):
    # "Ap 4:11;5:9,10,12" e "Ap 11:17-18;12:10-12" são um só cântico
    txt = txt.replace('Ap 4:11;', 'Ap 4:11§').replace('Ap 11:17-18;', 'Ap 11:17-18§')
    return [item(x.replace('§', ';')) for x in txt.split(';')]
S = {}
for linha in T.strip().splitlines():
    k, resto = linha.split(': ', 1); sem, dia = k.split()
    S.setdefault(sem, {})[dia] = {h.split(' ', 1)[0]: itens(h.split(' ', 1)[1]) for h in resto.split(' / ')}
S['1']['dom']['quaresma'] = item('1Pd 2:21-24')
S['1']['seg']['natal'] = item('Cl 1:12-20')
(R/'assets/dados/salterio.json').write_text(json.dumps(S, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
print('ok', sum(len(h) for s in S.values() for d in s.values() for h in d.values()))
# conferência dos cânticos do AT
if __import__('sys').argv[1:] == ['ver']:
    vistos = set()
    for s in S.values():
        for d in s.values():
            for i in (d['l'] if isinstance(d, dict) and 'l' in d else []):
                if 's' in i or i['t'] in vistos: continue
                vistos.add(i['t']); x = i['p'][0]; txt = B[x['l']][3][x['c']-1]; u = i['p'][-1]
                print(i['t'], '|', txt[x['v'][0][0]-1][:60], '…', B[u['l']][3][u['c']-1][u['v'][-1][1]-1][-50:])
