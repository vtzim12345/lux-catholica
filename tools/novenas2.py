# Acrescenta novenas a assets/dados/devocoes.json (pode ser rodado de novo). Uso: python3 tools/novenas2.py
import json, pathlib
RAIZ = pathlib.Path(__file__).resolve().parent.parent
P = RAIZ/'assets/dados/devocoes.json'; D = json.loads(P.read_text(encoding='utf-8'))
PI = RAIZ/'assets/dados/imagens.json'; IM = json.loads(PI.read_text(encoding='utf-8'))
novas = []
def N(id, nome, cat, resumo, origem, intencao, start, label, chaves, abre, fecha, img, dias):
    assert len(dias) == 9, id
    novas.append(dict(id=id,name=nome,category=cat,emblem='estrela',summary=resumo,origin=origem,intention=intencao,start=start,
      dateLabel=label,keywords=chaves,opening=abre,closing=fecha,latin='',latinNote='',refs=[],
      days=[dict(title=a,reference=b,reflection=c,prayer=d,practice=e,latin='') for a,b,c,d,e in dias]))
    for k in img:
        if IM['ligas'].get(k):
            IM['ligas']['novena:'+id] = IM['ligas'][k]; break
fixa = lambda m,d: dict(tipo='fixa',mes=m,dia=d)

N('sagrado-coracao','Novena ao Sagrado Coração de Jesus','senhor','Nove dias para aprender do Coração manso e humilde.',
 'A devoção cresceu com as visões de Santa Margarida Maria Alacoque em Paray-le-Monial (1673–1675). Pio IX estendeu a festa a toda a Igreja em 1856. A solenidade é na sexta-feira da segunda semana depois de Pentecostes.',
 'Por um coração semelhante ao de Cristo.',dict(tipo='pascoa',dias=59),'Os nove dias antes da solenidade',['coração','reparação','junho'],
 'Coração de Jesus, fonte de vida e de santidade, tem piedade de nós.','Jesus, manso e humilde de coração, fazei o nosso coração semelhante ao vosso. Amém.',
 ['celebracao:sagrado-coracao','oracao:sagrado-coracao'],[
 ('Manso e humilde','Mt 11,28-30','Jesus convida os cansados.','Senhor, recebei o meu cansaço.','Descanse dez minutos em oração.'),
 ('O lado aberto','Jo 19,31-37','Do lado de Cristo saem sangue e água.','Lavai-me na vossa misericórdia.','Faça um ato de contrição.'),
 ('O bom pastor','Lc 15,3-7','Ele procura a ovelha perdida.','Buscai quem se afastou.','Chame alguém de quem se distanciou.'),
 ('Amor até o fim','Jo 13,1-15','Amar é lavar os pés.','Ensinai-me a servir.','Faça um serviço em casa.'),
 ('A Eucaristia','Lc 22,14-20','Ele se dá em alimento.','Dai-me fome de Vós.','Visite o Santíssimo, se puder.'),
 ('O perdão','Lc 23,33-34','Na cruz, Ele perdoa.','Ajudai-me a perdoar.','Reze por quem o feriu.'),
 ('Permanecei','Jo 15,9-13','Permanecer no amor é guardar a palavra.','Que eu não me afaste.','Leia um capítulo do Evangelho.'),
 ('Nada nos separa','Rm 8,35-39','O amor de Cristo é mais forte.','Confio em Vós.','Escreva um medo e entregue-o.'),
 ('Fogo sobre a terra','Lc 12,49','Cristo quer acender os corações.','Acendei em mim o vosso amor.','Testemunhe a fé com um gesto.')])

N('imaculada','Novena da Imaculada Conceição','maria','Com a cheia de graça, de 29 de novembro a 7 de dezembro.',
 'O dogma da Imaculada Conceição foi definido por Pio IX em 8 de dezembro de 1854, na bula Ineffabilis Deus.',
 'Por pureza de coração e docilidade à graça.',fixa(11,29),'29 de novembro a 7 de dezembro',['advento','pureza','maria'],
 'Ó Maria concebida sem pecado, rogai por nós que recorremos a vós.','Mãe Imaculada, guardai-nos na graça e preparai-nos para receber o vosso Filho. Amém.',
 ['celebracao:imaculada-conceicao','evento:imaculada-conceicao'],[
 ('Cheia de graça','Lc 1,28','Tudo em Maria é dom de Deus.','Que eu acolha a graça.','Agradeça três dons.'),
 ('A promessa','Gn 3,9-15','Já no começo Deus anuncia a vitória sobre o mal.','Dai-me esperança.','Resista a uma tentação concreta.'),
 ('Eleitos em Cristo','Ef 1,3-6','Deus nos escolheu para sermos santos.','Fazei-me santo no dia comum.','Cumpra bem um dever.'),
 ('Faça-se','Lc 1,34-38','O sim livre de Maria.','Ensinai-me a dizer sim.','Aceite um pedido com boa vontade.'),
 ('A visita','Lc 1,39-45','Quem tem Cristo sai para servir.','Tornai-me disponível.','Visite ou telefone a alguém.'),
 ('Magnificat','Lc 1,46-55','Maria louva o Deus dos humildes.','Que a minha alma vos engrandeça.','Reze o Magnificat.'),
 ('Guardar no coração','Lc 2,19','Meditar antes de reagir.','Dai-me silêncio interior.','Cinco minutos sem telas.'),
 ('Em Caná','Jo 2,1-5','Ela percebe o que falta.','Intercedei por nós.','Atenda uma necessidade que notar.'),
 ('A mulher vestida de sol','Ap 12,1','Sinal de esperança para a Igreja.','Guardai a Igreja.','Reze o Terço.')])

N('gracas','Novena de Nossa Senhora das Graças','maria','A novena da Medalha Milagrosa.',
 'Em 1830, na Rue du Bac, em Paris, Santa Catarina Labouré relatou as aparições ligadas à Medalha Milagrosa. A festa é em 27 de novembro.',
 'Pelas graças de que mais precisamos, segundo a vontade de Deus.',fixa(11,18),'18 a 26 de novembro',['medalha','graças','maria'],
 'Ó Maria concebida sem pecado, rogai por nós que recorremos a vós.','Senhora das Graças, levai os nossos pedidos a Jesus. Amém.',
 ['celebracao:imaculada-conceicao','oracao:ao-imaculado-coracao'],[
 ('Pedir com fé','Mt 7,7-11','O Pai dá coisas boas a quem pede.','Aumentai a minha fé.','Apresente uma intenção com simplicidade.'),
 ('Junto ao altar','Hb 4,16','Aproximar-se com confiança do trono da graça.','Que eu não tenha medo de voltar.','Visite uma igreja.'),
 ('A graça basta','2Cor 12,9','A força de Deus age na fraqueza.','Sustentai-me.','Peça ajuda a alguém.'),
 ('Sinal','Nm 21,8-9','O sacramental remete a Deus, não é amuleto.','Livrai-me da superstição.','Beije um crucifixo com atenção.'),
 ('Humildade','Lc 1,48','Deus olha a pequenez.','Dai-me um coração simples.','Faça algo sem contar.'),
 ('Pelos doentes','Tg 5,14-15','A oração da fé acompanha os enfermos.','Consolai quem sofre.','Procure um doente.'),
 ('Pelos pecadores','1Tm 2,1-5','Rezar por todos.','Convertei os corações, começando pelo meu.','Reze por quem não crê.'),
 ('Perseverar','At 1,14','Os discípulos rezavam com Maria.','Fazei-me constante.','Reze no mesmo horário de ontem.'),
 ('Gratidão','Cl 3,15-17','Fazer tudo dando graças.','Obrigado, Senhor.','Agradeça a alguém.')])

N('desatadora','Novena a Nossa Senhora Desatadora dos Nós','maria','Entregar a Maria os nós que não sabemos desfazer.',
 'A devoção nasceu de uma pintura de Johann Georg Melchior Schmidtner, feita por volta de 1700 e venerada em Augsburgo. A imagem retoma a ideia de Santo Irineu: a obediência de Maria desatou o nó da desobediência de Eva.',
 'Pelos problemas que parecem sem saída.',dict(tipo='livre'),'Em qualquer época',['nós','problemas','família'],
 'Maria, Mãe que desata os nós, ponho em vossas mãos a fita da minha vida.','Levai a minha causa a Jesus e ensinai-me a fazer a minha parte. Amém.',[],[
 ('Nomear o nó','Sl 142,2-4','Dizer a Deus o problema com verdade.','Mostro-vos o que me aflige.','Escreva o nó em uma frase.'),
 ('A obediência','Rm 5,19','Por um só obediente muitos são justificados.','Quero ouvir a Deus.','Cumpra um mandamento que tem adiado.'),
 ('Confiar','Pr 3,5-6','Não se apoiar só na própria prudência.','Guiai os meus passos.','Pare de remoer por uma hora.'),
 ('Perdoar','Mt 18,21-22','Muitos nós são mágoas antigas.','Dai-me perdoar.','Reze por uma pessoa difícil.'),
 ('Pedir perdão','Mt 5,23-24','Reconciliar-se antes da oferta.','Dai-me humildade.','Dê o primeiro passo com alguém.'),
 ('Buscar conselho','Eclo 6,6','Um bom conselheiro é graça.','Mostrai-me quem pode ajudar.','Converse com um padre ou profissional.'),
 ('Agir','Tg 2,17','A fé sem obras é morta.','Dai-me coragem.','Faça a providência que depende de você.'),
 ('Esperar','Sl 40,2','Há nós que se desfazem devagar.','Ensinai-me a paciência.','Espere sem reclamar.'),
 ('Entregar','1Pd 5,7','Lançar em Deus as preocupações.','Seja feita a vossa vontade.','Agradeça o que já mudou.')])

N('sao-francisco','Novena de São Francisco de Assis','santos','Pobreza de coração, paz e cuidado com a criação.',
 'São Francisco morreu em 3 de outubro de 1226 e foi canonizado em 1228. A memória é em 4 de outubro.',
 'Pela paz e por uma vida simples.',fixa(9,25),'25 de setembro a 3 de outubro',['paz','pobreza','criação'],
 'São Francisco, ensina-nos a seguir Cristo pobre e crucificado.','São Francisco, faze de nós instrumentos da paz de Cristo. Amém.',
 ['santo:sao-francisco-de-assis','oracao:a-sao-francisco'],[
 ('Conversão','Mc 1,14-15','Tudo começa mudando de rumo.','Convertei-me.','Deixe uma vaidade.'),
 ('Pobreza','Mt 10,7-10','Ir sem bagagem, confiando.','Libertai-me do apego.','Doe algo que usa pouco.'),
 ('Os pobres','Mt 25,40','Cristo está no pequeno.','Que eu vos reconheça.','Ajude quem pede.'),
 ('A Igreja','Mt 16,18','Francisco reformou amando a Igreja.','Fazei-me fiel.','Reze pela sua paróquia.'),
 ('A criação','Sl 104,24','As obras de Deus pedem louvor.','Louvado sejais, meu Senhor.','Evite um desperdício.'),
 ('A paz','Mt 5,9','Bem-aventurados os que promovem a paz.','Fazei-me pacífico.','Encerre uma discussão.'),
 ('A alegria','Fl 4,4','A alegria nasce de Deus.','Dai-me alegria.','Sorria para alguém difícil.'),
 ('A cruz','Gl 6,14','Gloriar-se só na cruz.','Que eu carregue a minha.','Aceite um incômodo sem queixa.'),
 ('O trânsito','Jo 12,24','Ele acolheu a morte como irmã.','Dai-me morrer na vossa graça.','Reze pelos agonizantes.')])

N('sao-sebastiao','Novena de São Sebastião','santos','Firmeza na fé, com o mártir de Roma.',
 'Mártir venerado em Roma desde o século IV. A festa é em 20 de janeiro; é padroeiro da cidade do Rio de Janeiro.',
 'Pela coragem de testemunhar a fé e pela proteção contra as epidemias.',fixa(1,11),'11 a 19 de janeiro',['mártir','coragem','epidemias'],
 'São Sebastião, testemunha fiel, rogai por nós.','São Sebastião, alcançai-nos firmeza na fé e socorro nas enfermidades. Amém.',
 ['santo:sao-sebastiao','oracao:a-sao-sebastiao'],[
 ('Sem vergonha do Evangelho','Rm 1,16','A fé se confessa.','Dai-me coragem.','Não esconda que é cristão.'),
 ('Soldado de Cristo','2Tm 2,3-5','Suportar o combate com disciplina.','Fortalecei-me.','Levante sem adiar.'),
 ('Visitar os presos','Hb 13,3','A tradição o mostra animando os cristãos presos.','Olhai os encarcerados.','Reze pelos presos.'),
 ('Não temer','Mt 10,28-31','Deus cuida até dos pardais.','Tirai-me o medo.','Entregue uma preocupação.'),
 ('Perseguidos','Mt 5,10-12','Há quem sofra pela fé hoje.','Sustentai os perseguidos.','Informe-se e reze por eles.'),
 ('Feridas','1Pd 2,24','Pelas chagas de Cristo fomos curados.','Curai as minhas feridas.','Cuide de si com paciência.'),
 ('Levantar-se','2Cor 4,8-10','Abatidos, mas não destruídos.','Levantai-me.','Recomece algo abandonado.'),
 ('Nas epidemias','Sl 91,1-7','O povo recorre a ele em tempos de peste.','Protegei os doentes.','Mantenha os cuidados com a saúde.'),
 ('A coroa','Tg 1,12','Quem persevera recebe a vida.','Dai-me perseverar.','Renove um propósito.')])

N('santa-luzia','Novena de Santa Luzia','santos','Luz para os olhos e para a fé.',
 'Mártir de Siracusa, morta por volta do ano 304. O nome lembra a luz. A festa é em 13 de dezembro.',
 'Pela saúde dos olhos e pela clareza da fé.',fixa(12,4),'4 a 12 de dezembro',['olhos','visão','luz'],
 'Santa Luzia, virgem e mártir, rogai por nós.','Santa Luzia, alcançai-nos olhos que vejam o bem e um coração fiel. Amém.',[],[
 ('A luz do mundo','Jo 8,12','Cristo é a luz.','Iluminai-me.','Acenda uma vela e reze.'),
 ('O cego de Jericó','Mc 10,46-52','Senhor, que eu veja.','Que eu veja.','Peça uma graça com clareza.'),
 ('Olho simples','Mt 6,22-23','A intenção ilumina a vida.','Purificai o meu olhar.','Evite um conteúdo que escurece.'),
 ('Filhos da luz','Ef 5,8-10','Viver como quem foi iluminado.','Que as minhas obras sejam luz.','Diga a verdade.'),
 ('Lâmpada','Sl 119,105','A Palavra guia os passos.','Ensinai-me.','Leia o Evangelho do dia.'),
 ('Pureza','Mt 5,8','Os puros verão a Deus.','Dai-me um coração puro.','Faça um exame sincero.'),
 ('Fidelidade','Ap 2,10','Fiel até a morte.','Fazei-me fiel.','Cumpra o que prometeu.'),
 ('Os que não veem','Jo 9,1-7','Cristo se aproxima de quem sofre.','Amparai os cegos.','Apoie uma pessoa com deficiência.'),
 ('Ver a face','1Cor 13,12','Um dia veremos face a face.','Guiai-me até Vós.','Marque o exame de vista, se preciso.')])

N('santa-dulce','Novena de Santa Dulce dos Pobres','santos','Amar e servir, com o Anjo bom da Bahia.',
 'Santa Dulce dedicou a vida aos pobres e doentes de Salvador e foi canonizada em 13 de outubro de 2019. A memória é em 13 de agosto.',
 'Pelos doentes e pobres, e por um coração que sirva.',fixa(8,4),'4 a 12 de agosto',['pobres','doentes','Bahia'],
 'Santa Dulce dos Pobres, ensinai-nos a ver Cristo em quem sofre.','Santa Dulce, rogai por nós e pelos que não têm quem os socorra. Amém.',
 ['santo:santa-dulce'],[
 ('Vocação','Is 6,8','Eis-me aqui.','Enviai-me.','Ofereça uma hora da semana.'),
 ('O samaritano','Lc 10,30-37','Parar diante do ferido.','Que eu não passe ao largo.','Ajude alguém na rua ou uma instituição.'),
 ('Os doentes','Mt 25,36','Estive enfermo e me visitastes.','Consolai os doentes.','Visite um enfermo.'),
 ('Os famintos','Mt 14,15-21','Dai-lhes vós mesmos de comer.','Multiplicai o pouco.','Doe alimento.'),
 ('Oração e trabalho','Lc 10,38-42','Servir a partir da escuta.','Uni o meu trabalho a Vós.','Reze antes de começar o dia.'),
 ('Confiança','Mt 6,31-34','Buscar primeiro o Reino.','Confio na Providência.','Não desanime com o que falta.'),
 ('Humildade','Mc 10,43-45','O maior é o que serve.','Fazei-me servo.','Faça a tarefa que ninguém quer.'),
 ('Penitência','Is 58,7','Repartir o pão.','Que a minha renúncia alimente alguém.','Troque um gasto por uma doação.'),
 ('O amor permanece','1Cor 13,1-7','Sem caridade nada vale.','Ensinai-me a amar.','Trate com paciência quem cansa.')])

N('pedro-paulo','Novena de São Pedro e São Paulo','santos','Pela Igreja, com as duas colunas.',
 'Os dois apóstolos foram martirizados em Roma e são celebrados juntos em 29 de junho. No Brasil, a solenidade passa para o domingo seguinte quando cai durante a semana.',
 'Pela Igreja, pelo Papa e pela missão.',fixa(6,20),'20 a 28 de junho',['papa','Igreja','missão','junho'],
 'Santos apóstolos Pedro e Paulo, rogai por nós.','Senhor, guardai a vossa Igreja na fé dos apóstolos. Amém.',
 ['santo:sao-pedro','oracao:a-sao-pedro','evento:martirio-de-pedro-e-paulo'],[
 ('O chamado','Lc 5,8-11','Pedro reconhece-se pecador e é chamado.','Chamai-me apesar de mim.','Aceite uma missão pequena.'),
 ('A confissão','Mt 16,15-19','Tu és o Cristo.','Firmai a minha fé.','Reze o Credo.'),
 ('A queda','Lc 22,61-62','O olhar de Jesus faz chorar e voltar.','Levantai-me quando cair.','Faça um ato de contrição.'),
 ('Apascenta','Jo 21,15-17','O amor é a condição do pastoreio.','Guardai o Papa e os bispos.','Reze pelo Papa.'),
 ('Damasco','At 9,3-6','Cristo converte o perseguidor.','Convertei os que vos combatem.','Reze por quem ataca a fé.'),
 ('Unidade','1Cor 1,10-13','Cristo não está dividido.','Reuni os cristãos.','Evite uma discussão que divide.'),
 ('Ai de mim','1Cor 9,16','Anunciar é necessidade do amor.','Fazei-me missionário.','Partilhe o Evangelho com alguém.'),
 ('O bom combate','2Tm 4,6-8','Guardar a fé até o fim.','Dai-me perseverança.','Retome um compromisso.'),
 ('Pedras vivas','1Pd 2,4-5','Somos a casa de Deus.','Edificai-nos.','Ofereça um serviço à paróquia.')])

ids = {n['id'] for n in novas}
D['novenas'] = [n for n in D['novenas'] if n['id'] not in ids] + novas
P.write_text(json.dumps(D,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
PI.write_text(json.dumps(IM,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
print(len(novas),'novas,',len(D['novenas']),'no total')
