# Mais terços e coroinhas (2027). Acrescenta a assets/dados/devocoes.json, montando os passos e as contas.
# Rode: python3 tools/tercos2.py
import json, math
ARQ = 'assets/dados/devocoes.json'
d = json.load(open(ARQ))
NAT = 'Devoção particular. Ajuda a rezar, mas não é liturgia nem obrigação.'
RAC = {'titulo': 'The Raccolta, or Collection of Indulgenced Prayers (1857)', 'local': 'em inglês, domínio público', 'url': 'https://en.wikisource.org/wiki/The_Raccolta_(1857)'}

def g(titulo, meditacao, referencia, **extra):
    return dict(titulo=titulo, meditacao=meditacao, referencia=referencia, **extra)
def p(oracao, conta, vezes=1):
    r = {'oracao': oracao, 'conta': conta}
    if vezes > 1: r['vezes'] = vezes
    return r
def tx(titulo, pt, la=None, nota=None):
    r = {'titulo': titulo, 'pt': pt}
    if la: r['la'] = la
    if nota: r['nota'] = nota
    return r

def montar(t):
    s = t['structure']
    haste = lambda l: sum(x.get('vezes', 1) for x in l if x['conta'].startswith('haste'))
    nh = max(haste(s['abertura']), haste(s['fecho']))
    passos, hastes, anel = [], [None] * nh, []
    def passo(o, grupo, n, tot, peca, lugar):
        passos.append(dict(oracao=o, grupo=grupo, numero=n, total=tot, peca=peca, lugar=lugar))
    def fora(lista, prox, sentido):
        k = prox
        for x in lista:
            tot = x.get('vezes', 1)
            for n in range(1, tot + 1):
                if x['conta'] == 'cruz': passo(x['oracao'], None, n, tot, 'cruz', 'Segure a cruz')
                elif x['conta'] == 'medalha': passo(x['oracao'], None, n, tot, 'medalha', 'Na medalha')
                else:
                    hastes[k] = 'grande' if x['conta'] == 'haste-grande' else 'pequena'
                    passo(x['oracao'], None, n, tot, f'h{k}', 'Nas contas da haste'); k += sentido
    fora(s['abertura'], 0, 1)
    for i, grupo in enumerate(s['grupos']):
        pecas_grupo = [dict(x, vezes=grupo.get('vezes', x.get('vezes', 1)) if x['conta'] == grupo.get('varia') else x.get('vezes', 1)) for x in s['porGrupo']]
        tem_grande = any(x['conta'] == 'grande' for x in pecas_grupo)
        npeq = sum(x['vezes'] for x in pecas_grupo if x['conta'] == 'pequena')
        if tem_grande:
            anel.append((f'g{i}-0', 'grande'))
            passo('anuncio', i, 1, 1, f'g{i}-0', 'Na conta grande')
        else:
            passo('anuncio', i, 1, 1, f'c{i}-0', f'Conta pequena 1 de {npeq}')
        k, ultima = 0, f'g{i}-0'
        for x in pecas_grupo:
            for n in range(1, x['vezes'] + 1):
                if x['conta'] == 'pequena':
                    ultima = f'c{i}-{k}'; anel.append((ultima, 'pequena'))
                    passo(x['oracao'], i, n, x['vezes'], ultima, f'Conta pequena {k + 1} de {npeq}'); k += 1
                elif x['conta'] == 'grande':
                    ultima = f'g{i}-0'; passo(x['oracao'], i, n, x['vezes'], ultima, 'Na conta grande')
                else:
                    passo(x['oracao'], i, n, x['vezes'], ultima, 'Na mesma conta')
    fora(s['fecho'], nh - 1, -1)
    # contas: as dos grupos dão a volta no círculo; as da haste descem da medalha até a cruz
    pecas = [dict(id='medalha', tipo='medalha', x=300, y=560)]
    ys = [606 + 34 * i for i in range(max(nh, 1))]
    for k in range(nh):
        pecas.append(dict(id=f'h{k}', tipo=hastes[k] or 'pequena', x=300, y=ys[nh - 1 - k]))
    pecas.append(dict(id='cruz', tipo='cruz', x=300, y=(ys[nh - 1] + 26) if nh else 610))
    pesos = [0 if i == 0 else (2 if 'grande' in (tipo, anel[i - 1][1]) else 1) for i, (_, tipo) in enumerate(anel)]
    total, ac = sum(pesos) or 1, 0
    for (ident, tipo), w in zip(anel, pesos):
        ac += w
        a = math.radians(196 + (524 - 196 - 0) * ac / total)
        pecas.append(dict(id=ident, tipo=tipo, x=round(300 + 236 * math.sin(a), 1), y=round(284 - 236 * math.cos(a), 1)))
    t['passos'], t['pecas'] = passos, pecas
    return t

def terco(ident, nome, emblema, resumo, origem, tradicao, edicao, intro, refs, perguntas, estrutura, variantes=(), linguas=('pt',)):
    return montar(dict(id=ident, name=nome, emblem=emblema, languages=list(linguas), summary=resumo, origin=origem, tradition=tradicao,
        nature=NAT, edition=edicao, license='Estrutura tradicional ou de uso popular. Meditações escritas com IA, pendentes de revisão.',
        variants=[{'nome': a, 'explica': b} for a, b in variantes], intro=intro, refs=refs, questions=perguntas, structure=estrutura))

NOVOS = [
terco('preciosissimo-sangue', 'Coroinha do Preciosíssimo Sangue', 'gota',
  'Sete derramamentos do Sangue de Cristo, com 33 Pai-Nossos em honra dos seus anos.',
  'Difundida no século XIX por São Gaspar del Búfalo e pelos Missionários do Preciosíssimo Sangue; aparece nas coleções antigas de orações.',
  'É rezada sobretudo em julho, mês que a piedade popular dedica ao Preciosíssimo Sangue.',
  'Sete mistérios; cinco Pai-Nossos em cada um dos seis primeiros e três no sétimo, com Glória e uma súplica do Te Deum.',
  'Contemple cada mistério antes dos Pai-Nossos, sem pressa.',
  [RAC, {'titulo': 'Te Deum', 'local': 'o versículo “Te ergo quaesumus”'}], ['Quem foi São Gaspar del Búfalo?'],
  {'nomeGrupo': 'mistério', 'abertura': [p('sinal-da-cruz', 'cruz')],
   'porGrupo': [p('pai-nosso', 'pequena', 5), p('gloria-ao-pai', 'mesma'), p('te-ergo', 'mesma')],
   'grupos': [g('A circuncisão', 'O primeiro sangue derramado: o Filho de Deus entra na Aliança e na nossa condição.', 'Lc 2,21'),
              g('A agonia no horto', 'O suor cai como gotas de sangue, e Jesus diz sim ao Pai.', 'Lc 22,39-44'),
              g('A flagelação', 'Ele recebe sobre o corpo o peso da violência humana.', 'Jo 19,1'),
              g('A coroação de espinhos', 'Zombam do Rei, e o Rei não revida.', 'Mt 27,27-31'),
              g('O caminho do Calvário', 'Cada passo deixa marca. Simão ajuda a carregar a cruz.', 'Lc 23,26'),
              g('A crucificação', 'Mãos e pés pregados, e ainda uma palavra de perdão.', 'Lc 23,33-34'),
              g('O lado aberto pela lança', 'Saem sangue e água: a Igreja vê aí os sacramentos.', 'Jo 19,33-34', vezes=3, varia='pequena')],
   'fecho': [p('final-sangue', 'medalha')],
   'textos': {'te-ergo': tx('Súplica', 'Nós vos pedimos, Senhor: socorrei os vossos servos, que remistes com o vosso precioso Sangue.', 'Te ergo quaesumus, tuis famulis subveni, quos pretioso sanguine redemisti.'),
              'final-sangue': tx('Aclamação final', 'Louvado e agradecido seja sempre Jesus, que nos salvou com o seu Sangue.\nAmém.')}}, linguas=('pt', 'la')),
terco('doze-estrelas', 'Coroinha das Doze Estrelas', 'estrela',
  'Três Pai-Nossos e doze Ave-Marias em honra da coroa de Maria no Apocalipse.',
  'Recomendada por São Luís Maria Grignion de Montfort no Tratado da Verdadeira Devoção à Santíssima Virgem (n. 234-235).',
  'Curta, é usada por quem vive a consagração de São Luís de Montfort. A imagem das doze estrelas vem de Apocalipse 12.',
  'Três partes: excelência, poder e bondade de Maria. Em cada uma, um Pai-Nosso, quatro Ave-Marias e um Glória.',
  'Boa para quando há pouco tempo: leva poucos minutos.',
  [{'titulo': 'Tratado da Verdadeira Devoção, n. 234-235', 'local': 'São Luís Maria Grignion de Montfort'}], ['Quem foi São Luís de Montfort?'],
  {'nomeGrupo': 'parte', 'abertura': [p('sinal-da-cruz', 'cruz'), p('digno-louvar', 'cruz')],
   'porGrupo': [p('pai-nosso', 'grande'), p('ave-maria', 'pequena', 4), p('gloria-ao-pai', 'mesma')],
   'grupos': [g('Coroa de excelência', 'Honramos a Mãe de Deus: tudo nela vem do Filho e leva a ele.', 'Lc 1,43'),
              g('Coroa de poder', 'Ela intercede, como em Caná, e manda fazer o que Jesus disser.', 'Jo 2,1-11'),
              g('Coroa de bondade', 'Aos pés da cruz, recebe-nos como filhos.', 'Jo 19,26-27')],
   'fecho': [p('a-vossa-protecao', 'medalha')],
   'textos': {'digno-louvar': tx('Antífona inicial', 'Fazei-me digno de vos louvar, Virgem sagrada;\ndai-me força contra os vossos inimigos.', 'Dignare me laudare te, Virgo sacrata;\nda mihi virtutem contra hostes tuos.')}}, linguas=('pt', 'la')),
terco('sagrado-coracao', 'Terço do Sagrado Coração de Jesus', 'coracao',
  'Cinco dezenas de confiança no Coração de Jesus.',
  'Forma popular, feita de jaculatórias antigas ligadas à devoção ao Sagrado Coração, que se difundiu a partir de Santa Margarida Maria Alacoque.',
  'Muito rezado nas primeiras sextas-feiras e em junho.',
  'Nas contas grandes, “Jesus, manso e humilde de coração”; nas pequenas, o ato de confiança. Há outras formas em uso.',
  'Deixe cada invocação ser um pequeno ato de entrega.',
  [{'titulo': 'Mt 11,28-30', 'local': '“Aprendei de mim, que sou manso e humilde de coração”'}], ['O que são as primeiras sextas-feiras?'],
  {'nomeGrupo': 'dezena', 'abertura': [p('sinal-da-cruz', 'cruz'), p('pai-nosso', 'haste-grande'), p('ave-maria', 'haste-pequena'), p('credo-apostolico', 'haste-pequena')],
   'porGrupo': [p('manso', 'grande'), p('confio', 'pequena', 10), p('gloria-ao-pai', 'mesma')],
   'grupos': [g('O Coração que acolhe', 'Vinde a mim, todos os cansados.', 'Mt 11,28'),
              g('O Coração que se compadece', 'Diante da multidão sem pastor, Jesus se comove.', 'Mc 6,34'),
              g('O Coração que perdoa', 'O pai corre ao encontro do filho que volta.', 'Lc 15,20'),
              g('O Coração que se entrega', 'Amou-os até o fim.', 'Jo 13,1'),
              g('O Coração aberto', 'Da ferida do lado nasce a esperança.', 'Jo 19,34')],
   'fecho': [p('sagrado-coracao', 'medalha')],
   'textos': {'manso': tx('Jaculatória', 'Jesus, manso e humilde de coração,\nfazei o nosso coração semelhante ao vosso.', 'Iesu, mitis et humilis corde, fac cor nostrum secundum cor tuum.'),
              'confio': tx('Ato de confiança', 'Sagrado Coração de Jesus, eu confio em vós.')}}, linguas=('pt', 'la')),
terco('pelas-almas', 'Terço pelas almas do purgatório', 'cruz',
  'Cinco dezenas do “Descanso eterno” pelos fiéis defuntos.',
  'Uso popular que reza, nas contas, a antiga súplica da liturgia pelos mortos.',
  'Rezado especialmente em novembro e às segundas-feiras. Rezar pelos mortos é uma obra de misericórdia.',
  'Pai-Nosso nas contas grandes e “Dai-lhes, Senhor, o descanso eterno” nas pequenas; no fim, o Salmo 129 (130).',
  'Pense em nomes concretos: família, amigos e quem não tem quem reze por eles.',
  [{'titulo': 'Catecismo da Igreja Católica, 1030-1032', 'local': 'a purificação final e a oração pelos defuntos'}], ['O que a Igreja ensina sobre o purgatório?'],
  {'nomeGrupo': 'dezena', 'abertura': [p('sinal-da-cruz', 'cruz'), p('credo-apostolico', 'haste-grande')],
   'porGrupo': [p('pai-nosso', 'grande'), p('descanso', 'pequena', 10)],
   'grupos': [g('Por nossos familiares', 'Apresento ao Senhor os que me deram a vida e o nome.', '2Mc 12,43-46'),
              g('Por nossos amigos e benfeitores', 'Quem me fez bem merece a minha gratidão rezada.', 'Sir 7,33'),
              g('Pelas almas mais esquecidas', 'Ninguém é anônimo diante de Deus.', 'Is 49,15'),
              g('Pelos que morreram sozinhos ou de repente', 'Entrego-os à misericórdia.', 'Lc 23,42-43'),
              g('Pelas vítimas da violência e das guerras', 'Que o Senhor enxugue toda lágrima.', 'Ap 21,4')],
   'fecho': [p('de-profundis', 'medalha')],
   'textos': {'descanso': tx('Descanso eterno', 'Dai-lhes, Senhor, o descanso eterno,\ne a luz perpétua os ilumine.\nDescansem em paz. Amém.', 'Requiem aeternam dona eis, Domine,\net lux perpetua luceat eis.\nRequiescant in pace. Amen.')}}, linguas=('pt', 'la')),
terco('medalha-milagrosa', 'Terço da Medalha Milagrosa', 'estrela',
  'Cinco dezenas da jaculatória da Medalha.',
  'Usa a invocação que, segundo Santa Catarina Labouré, aparecia na visão da Medalha em 1830.',
  'Rezado no dia 27 de cada mês e na festa de 27 de novembro.',
  'Forma popular: um Pai-Nosso nas contas grandes e a jaculatória nas pequenas.',
  'Reze confiando os seus pedidos à intercessão de Maria.',
  [{'titulo': 'Santa Catarina Labouré', 'local': 'aparições da Rue du Bac, Paris, 1830'}], ['Qual é a história da Medalha Milagrosa?'],
  {'nomeGrupo': 'dezena', 'abertura': [p('sinal-da-cruz', 'cruz'), p('pai-nosso', 'haste-grande'), p('ave-maria', 'haste-pequena', 3)],
   'porGrupo': [p('pai-nosso', 'grande'), p('concebida', 'pequena', 10), p('gloria-ao-pai', 'mesma')],
   'grupos': [g('Pela Igreja e pelo Papa', 'Maria estava com os apóstolos em oração.', 'At 1,14'),
              g('Pelas famílias', 'Em Caná, ela percebe o que falta na casa.', 'Jo 2,3'),
              g('Pelos doentes', 'Que a graça chegue a quem sofre.', 'Mt 8,16-17'),
              g('Pela conversão', 'Fazei tudo o que ele vos disser.', 'Jo 2,5'),
              g('Pelas graças que ainda não pedimos', 'Os raios sem brilho lembram os dons que esperam um pedido.', 'Mt 7,7')],
   'fecho': [p('lembrai-vos', 'medalha')],
   'textos': {'concebida': tx('Jaculatória da Medalha', 'Ó Maria concebida sem pecado,\nrogai por nós que recorremos a vós.')}}),
terco('santissimo-sacramento', 'Terço do Santíssimo Sacramento', 'coroa',
  'Cinco dezenas de adoração, boas para a visita ao Santíssimo.',
  'Forma popular de adoração. Nas contas grandes usa a oração que os pastorinhos de Fátima dizem ter aprendido com o Anjo em 1916.',
  'Rezado diante do sacrário ou na Hora Santa.',
  'Nas contas pequenas, a aclamação “Graças e louvores”; no fim, o Tantum ergo.',
  'Se puder, reze diante do sacrário, deixando um instante de silêncio entre as dezenas.',
  [{'titulo': 'Memórias da Irmã Lúcia', 'local': 'orações do Anjo, 1916'}], ['O que é a adoração eucarística?'],
  {'nomeGrupo': 'dezena', 'abertura': [p('sinal-da-cruz', 'cruz'), p('comunhao-espiritual', 'haste-grande')],
   'porGrupo': [p('creio-adoro', 'grande'), p('gracas', 'pequena', 10)],
   'grupos': [g('A instituição da Eucaristia', 'Isto é o meu corpo, entregue por vós.', 'Lc 22,19'),
              g('O pão da vida', 'Quem vem a mim não terá mais fome.', 'Jo 6,35'),
              g('Permanecei em mim', 'O ramo vive da videira.', 'Jo 15,4'),
              g('Os discípulos de Emaús', 'Reconheceram-no ao partir o pão.', 'Lc 24,30-31'),
              g('Estarei convosco', 'Todos os dias, até o fim dos tempos.', 'Mt 28,20')],
   'fecho': [p('tantum-ergo', 'medalha')],
   'textos': {'creio-adoro': tx('Oração do Anjo', 'Meu Deus, eu creio, adoro, espero e amo-vos.\nPeço-vos perdão para os que não creem, não adoram, não esperam e não vos amam.'),
              'gracas': tx('Graças e louvores', 'Graças e louvores se deem a todo momento\nao santíssimo e diviníssimo Sacramento.')}}),
]
ids = {t['id'] for t in NOVOS}
d['tercos'] = [t for t in d['tercos'] if t['id'] not in ids] + NOVOS
json.dump(d, open(ARQ, 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(d['tercos']), [(t['id'], len(t['passos'])) for t in NOVOS])
