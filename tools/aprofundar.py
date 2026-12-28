"""Acrescenta a cada aula um texto de aprofundamento (escrito com IA) e o vídeo explicativo."""
import json, pathlib
p = pathlib.Path(__file__).resolve().parent.parent / 'assets/dados/formacao.json'
A = {}
def aula(slug, video, texto): A[slug] = (video, texto.strip())

aula('o-que-e-a-igreja','w-uNS0Ugtpc','''
## Para entender melhor
A Igreja não se explica só por números ou por sua organização. O Concílio Vaticano II, na constituição **Lumen Gentium**, a apresenta como um sinal e instrumento da união com Deus e da unidade de todo o gênero humano. Por isso ela existe para fora de si: anuncia, celebra e serve.

## As quatro notas no dia a dia
Ser **una** pede cuidado com a comunhão e recusa do espírito de facção. Ser **santa** não significa que seus membros já não pequem, mas que Cristo a santifica e oferece nela os meios de santificação. Ser **católica** é estar aberta a todos os povos e guardar a fé inteira. Ser **apostólica** é permanecer no ensinamento dos Apóstolos, transmitido pelos seus sucessores, os bispos, em comunhão com o Papa.

## Um passo concreto
Pense na sua paróquia: onde a Palavra é ouvida, onde se celebra a Eucaristia e onde os pobres são atendidos? Ali o mistério da Igreja ganha rosto.
''')
aula('o-credo','HKJEzW77LXY','''
## Para entender melhor
O **Símbolo dos Apóstolos** é a profissão de fé antiga ligada ao Batismo na Igreja de Roma. O **Credo niceno-constantinopolitano** nasceu dos concílios de Niceia (325) e Constantinopla (381) e explica com mais precisão quem são o Filho e o Espírito Santo. Os dois professam a mesma fé.

## Três partes e um só Deus
O Credo se organiza em torno do Pai e da criação, do Filho e da redenção, do Espírito Santo e da santificação. Cada “creio” é uma resposta pessoal dita dentro de um povo: por isso a Missa o reza aos domingos e nas solenidades.

## Um passo concreto
Reze o Credo devagar e pare no artigo que você menos entende. Anote a dúvida e procure a explicação no Catecismo, que comenta o Símbolo artigo por artigo.
''')
aula('a-trindade','BIdR8OiOmFE','''
## Para entender melhor
A fé cristã é monoteísta: há um só Deus. Esse único Deus é Pai, Filho e Espírito Santo, três Pessoas realmente distintas e de uma mesma natureza. Não são três deuses, nem três máscaras de uma só pessoa.

## Como isso foi revelado
Jesus fala com o Pai, chama a si mesmo de Filho e promete o Espírito. No mandato final, manda batizar “em nome do Pai e do Filho e do Espírito Santo” (Mt 28,19): um só nome, três Pessoas.

## Por que importa
Se Deus é comunhão de amor, a pessoa humana, feita à sua imagem, encontra-se amando. O sinal da cruz, rezado com atenção, já é uma profissão de fé na Trindade.
''')
aula('jesus-cristo','Uuyw8uPitWg','''
## Para entender melhor
A Igreja professa que Jesus Cristo é **verdadeiro Deus e verdadeiro homem**: uma só Pessoa, a do Filho, em duas naturezas, sem confusão nem separação, como definiu o Concílio de Calcedônia (451).

## Humanidade de verdade
Ele trabalhou com mãos humanas, teve amigos, sentiu cansaço, chorou e morreu. Foi semelhante a nós em tudo, exceto no pecado (Hb 4,15). Por isso nada do que é humano é indiferente à fé.

## O nome e o título
**Jesus** quer dizer “Deus salva”. **Cristo** é a tradução grega de “Messias”, o Ungido. Dizer “Jesus Cristo” já é confessar que ele é o salvador esperado. Leia um Evangelho inteiro, de preferência Marcos, o mais breve, perguntando a cada cena: quem é este?
''')
aula('os-sacramentos','x77pE2H6p0k','''
## Para entender melhor
Os sete sacramentos são sinais eficazes da graça, instituídos por Cristo e confiados à Igreja. “Eficazes” quer dizer que realizam o que significam, pela ação de Cristo, e não pelos méritos de quem celebra. A pessoa colhe os frutos conforme as suas disposições.

## Três grupos
Os da **iniciação** (Batismo, Confirmação, Eucaristia) lançam os fundamentos; os de **cura** (Penitência e Unção) restauram; os do **serviço da comunhão** (Ordem e Matrimônio) enviam para edificar o povo de Deus.

## Um passo concreto
Procure a data do seu Batismo. Muitos católicos celebram o aniversário e desconhecem o dia em que se tornaram filhos de Deus.
''')
aula('batismo-e-confirmacao','tfFslG-O890','''
## Para entender melhor
O **Batismo** perdoa o pecado original e os pecados pessoais, faz renascer como filho de Deus e incorpora à Igreja. A **Confirmação** aperfeiçoa a graça batismal com o dom do Espírito Santo e fortalece para testemunhar a fé.

## Os sinais
No Batismo, a água e a fórmula trinitária; depois, a veste branca e a vela. Na Confirmação, a unção com o santo crisma e a imposição das mãos. Os dois imprimem um selo espiritual indelével, por isso não se repetem.

## Um passo concreto
Pergunte-se que dom do Espírito você mais precisa pedir hoje: sabedoria, entendimento, conselho, fortaleza, ciência, piedade ou temor de Deus.
''')
aula('eucaristia','AifdBr7UC68','''
## Para entender melhor
Na Missa, o sacrifício único da cruz torna-se presente, não se repete. Pela consagração, o pão e o vinho se tornam o Corpo e o Sangue de Cristo; a Igreja chama essa mudança de **transubstanciação**. A presença é real, verdadeira e substancial, sob as aparências de pão e vinho.

## Mesa e sacrifício
A Eucaristia é ação de graças, memorial e banquete. Para comungar, a Igreja pede estar em estado de graça, guardar o jejum eucarístico de uma hora e saber a quem se recebe.

## Um passo concreto
Antes da próxima Missa, leia as leituras do dia e leve uma intenção concreta para colocar no altar.
''')
aula('vida-de-oracao','sEguHdsOPuk','''
## Para entender melhor
O Catecismo apresenta três grandes expressões da oração: **vocal**, **meditação** e **contemplação**. Todas pedem recolhimento do coração. A oração vocal não é inferior: os maiores santos rezaram o Pai-Nosso até o fim da vida.

## As dificuldades
Distração e secura são comuns. Ao perceber a distração, volte sem se irritar. Na secura, a fidelidade vale mais do que o sentimento. Dez minutos todos os dias costumam formar mais do que uma hora ocasional.

## Um passo concreto
Escolha hora e lugar. Comece com o sinal da cruz, um salmo, um minuto de silêncio, um pedido e um agradecimento.
''')
aula('lectio-divina','874qyB5mXL4','''
## Para entender melhor
A **Lectio Divina** é a leitura orante da Escritura, cultivada de modo especial na tradição monástica. Seus passos clássicos são leitura (o que o texto diz), meditação (o que me diz), oração (o que respondo) e contemplação (permanecer com Deus).

## Cuidados
Leia o trecho inteiro, dentro do contexto, e não force o texto a confirmar o que você já pensava. Ler em comunhão com a Igreja protege de interpretações isoladas.

## Um passo concreto
Use o Evangelho do dia, na página de Leitura diária. Leia duas vezes, guarde uma frase e repita-a ao longo do dia.
''')
aula('como-a-biblia-se-organiza','1lD8y5L4BZc','''
## Para entender melhor
A Bíblia católica tem **73 livros**: 46 no Antigo Testamento e 27 no Novo. É uma biblioteca escrita ao longo de muitos séculos, que a Igreja reconhece como inspirada por Deus e que lê como uma só história centrada em Cristo.

## Como achar uma passagem
Em “Jo 3,16”, “Jo” é o livro, 3 é o capítulo e 16 o versículo. O hífen indica um intervalo e o ponto separa versículos salteados. Nos Salmos há duas numerações: a hebraica e a da Vulgata, que costuma ficar um número abaixo em boa parte do livro.

## Um passo concreto
Abra a Bíblia deste site, procure Jo 3,16 e depois leia o capítulo inteiro.
''')
aula('contexto-historico','ROK2PijidkU','''
## Para entender melhor
Deus falou por meio de pessoas concretas, numa língua, num tempo e numa cultura. O Concílio Vaticano II, na **Dei Verbum**, pede atenção à intenção dos autores e aos modos de dizer da época, junto com a leitura na unidade de toda a Escritura e na Tradição viva da Igreja.

## Algumas balizas
Os patriarcas, o êxodo, a monarquia, o exílio na Babilônia, o retorno, o domínio grego e o romano formam o pano de fundo. Saber em que momento um texto foi dirigido ao povo muda a leitura de um profeta ou de um salmo.

## Um passo concreto
Antes de ler um livro novo, leia a introdução dele numa edição católica anotada.
''')
aula('generos-literarios','kpzGK_4XT4Q','''
## Para entender melhor
A Bíblia traz narrativas, leis, poesia, profecia, provérbios, parábolas, cartas e literatura apocalíptica. Cada gênero tem seu modo de dizer a verdade. Um salmo que chama Deus de rochedo não ensina geologia; uma parábola não precisa ter acontecido para ensinar.

## Sem dois extremos
Nem tudo é literal no sentido de crônica moderna, nem tudo é mero símbolo. A Igreja afirma a historicidade dos Evangelhos, que transmitem fielmente o que Jesus fez e ensinou.

## Um passo concreto
Compare o Salmo 22 (23) com um trecho do livro dos Reis e note como mudam a linguagem e o objetivo.
''')
aula('evangelhos','qj8i0liWXuE','''
## Para entender melhor
São quatro Evangelhos e um só Evangelho: a boa nova de Jesus. **Mateus, Marcos e Lucas** são chamados sinóticos, porque podem ser lidos em paralelo; **João** segue um caminho próprio, mais meditativo.

## Três etapas
A Igreja distingue a vida e o ensinamento de Jesus, a pregação dos Apóstolos e a redação pelos evangelistas, que escolheram e organizaram o material para suas comunidades. As diferenças entre eles mostram ângulos complementares.

## Um passo concreto
Leia o relato da multiplicação dos pães nos quatro Evangelhos e anote o que só um deles conta.
''')
aula('cartas-apostolicas','dksvX4mLwEw','''
## Para entender melhor
As cartas respondem a situações concretas das primeiras comunidades: divisões, dúvidas sobre a ressurreição, perseguições, convivência entre judeus e gentios. Algumas delas são anteriores à redação final dos Evangelhos.

## Paulo e os demais
Além do conjunto ligado a São Paulo e da Carta aos Hebreus, há as cartas chamadas católicas, ou universais: Tiago, Pedro, João e Judas.

## Um passo concreto
Leia de uma vez a Carta aos Filipenses, que é curta. Depois pergunte: que problema havia ali e que resposta o autor dá a partir de Cristo?
''')
aula('introducao-ao-catecismo','bScuF3xeWz8','''
## Para entender melhor
O **Catecismo da Igreja Católica** foi promulgado por São João Paulo II em 1992, com a edição típica latina em 1997. É uma exposição orgânica da fé e da moral, texto de referência para os catecismos locais.

## Como se usa
Os parágrafos são numerados, de 1 a 2865, e cheios de remissões nas margens. Há resumos (“Em resumo”) ao fim das unidades. Nem todas as afirmações têm o mesmo grau de autoridade: elas valem conforme a fonte que reproduzem.

## Um passo concreto
Escolha um tema que o inquieta, localize-o no índice deste site e leia o trecho no site do Vaticano.
''')
aula('profissao-de-fe','QDd_NKQ9gQA','''
## Para entender melhor
A primeira parte do Catecismo começa pelo desejo de Deus inscrito no coração humano e pela revelação, que chega até nós pela **Sagrada Escritura** e pela **Tradição**, interpretadas autenticamente pelo Magistério. Depois comenta o Credo.

## Crer é responder
A fé é dom de Deus e ato humano livre. Envolve a inteligência e a vontade: confia-se em Alguém e se acolhe o que ele revela. Perguntar para entender não é o mesmo que duvidar de Deus.

## Um passo concreto
Leia os parágrafos 26 a 30, sobre o desejo de Deus, e escreva onde você o percebe na sua história.
''')
aula('celebracao-do-misterio-cristao','x77pE2H6p0k','''
## Para entender melhor
A segunda parte trata da **liturgia**: a obra da salvação celebrada hoje. O Pai é a fonte e o fim; Cristo age nos sacramentos; o Espírito Santo prepara a assembleia e torna presente o mistério.

## Perguntas que organizam
Quem celebra? Como? Quando? Onde? O Catecismo responde a essas perguntas antes de tratar de cada um dos sete sacramentos.

## Um passo concreto
Na próxima celebração, observe um sinal (água, óleo, pão, luz, silêncio) e pergunte o que ele comunica.
''')
aula('vida-em-cristo','ZwTacWZBCfY','''
## Para entender melhor
A terceira parte apresenta a moral como vida nova recebida de Cristo. Parte da dignidade da pessoa, das bem-aventuranças, da liberdade, da consciência, das virtudes e da graça, e então percorre os **Dez Mandamentos**.

## Consciência
A consciência é um juízo da razão sobre a bondade de um ato. Deve ser seguida, mas também formada: pela Palavra de Deus, pelo ensinamento da Igreja, pela oração e pelo conselho prudente.

## Um passo concreto
No fim do dia, faça um exame breve: onde amei, onde me fechei, o que farei amanhã.
''')
aula('oracao-crista','874qyB5mXL4','''
## Para entender melhor
A quarta parte mostra a oração como relação viva com Deus, com exemplos bíblicos, as formas de oração (bênção, adoração, súplica, intercessão, ação de graças e louvor) e um comentário ao **Pai-Nosso**.

## A oração do Senhor
O Pai-Nosso ensina a ordem dos desejos: primeiro o nome, o reino e a vontade do Pai; depois o pão, o perdão e a livração do mal.

## Um passo concreto
Reze o Pai-Nosso parando em cada pedido por alguns instantes.
''')
aula('igreja-dos-martires','S3pWF6AP0h0','''
## Para entender melhor
**Mártir** quer dizer testemunha. Nos primeiros séculos, os cristãos sofreram perseguições ora locais, ora gerais, como as de Décio e de Diocleciano. Em 313, o chamado Edito de Milão concedeu liberdade de culto.

## O que ficou
Os relatos de Estêvão (At 7), Inácio de Antioquia e Policarpo mostram uma fé vivida até o fim, sem ódio aos perseguidores. Sobre os túmulos dos mártires cresceu a veneração dos santos.

## Um passo concreto
Reze hoje por cristãos que sofrem perseguição e informe-se sobre uma obra que os ajude.
''')
aula('niceia-a-calcedonia','7waLEPGnedo','''
## Para entender melhor
Quatro concílios antigos marcaram a fé: **Niceia** (325), o Filho é consubstancial ao Pai; **Constantinopla** (381), a divindade do Espírito Santo; **Éfeso** (431), Maria é Mãe de Deus; **Calcedônia** (451), uma Pessoa em duas naturezas.

## Por que tanto cuidado
Os concílios não criaram a fé: escolheram palavras precisas para guardá-la diante de interpretações que a desfiguravam, como a de Ário.

## Um passo concreto
No Credo da Missa, note a expressão “consubstancial ao Pai” e lembre de onde ela vem.
''')
aula('mosteiros-catedrais-e-ordens','b9Nfe5anEI4','''
## Para entender melhor
Os mosteiros, muitos deles seguindo a **Regra de São Bento**, uniam oração e trabalho e ajudaram a conservar a cultura escrita. Das escolas das catedrais nasceram universidades. No século XIII, franciscanos e dominicanos levaram a pregação às cidades.

## Luzes e sombras
O período teve santos e grandes obras, e também conflitos, abusos e a ruptura de 1054 entre Roma e o Oriente. Olhar a história com honestidade faz parte da fé.

## Um passo concreto
Escolha um fundador e leia sua história na página de Ordens e Institutos.
''')
aula('reformas-e-novos-mundos','tNHejH_-vEU','''
## Para entender melhor
No século XVI, a Reforma protestante dividiu a cristandade ocidental. O **Concílio de Trento** (1545–1563) respondeu esclarecendo a doutrina e reformando a formação do clero. Surgiram os jesuítas e a reforma carmelitana.

## Missões
O Evangelho chegou às Américas, à África e à Ásia, com missionários dedicados e também em meio à violência da colonização e da escravidão, que feriram povos inteiros.

## Um passo concreto
Conheça São José de Anchieta, missionário no Brasil, na página dos santos.
''')
aula('do-vaticano-i-ao-vaticano-ii','_2OsnBoMU98','''
## Para entender melhor
O **Vaticano I** (1869–1870) tratou da fé e da razão e definiu o primado e a infalibilidade do Papa em condições precisas. O **Vaticano II** (1962–1965), convocado por São João XXIII e concluído por São Paulo VI, olhou a Igreja, a liturgia, a Palavra de Deus e o mundo de hoje.

## Continuidade
O Concílio promoveu uma renovação na continuidade da mesma fé, e não a fundação de outra Igreja.

## Um passo concreto
Leia o primeiro capítulo da Lumen Gentium no site do Vaticano.
''')
aula('o-que-e-ser-santo','Z8JHAxjeh8U','''
## Para entender melhor
Santidade é a perfeição da caridade: amar a Deus e ao próximo com a graça que ele dá. O Vaticano II recorda o **chamado universal à santidade**: não é só para padres e religiosos.

## Os santos canonizados
Ao canonizar, a Igreja reconhece publicamente que aquela pessoa está junto de Deus e pode ser venerada e imitada. A veneração dos santos é distinta da adoração, devida só a Deus.

## Um passo concreto
Escolha uma tarefa comum de hoje e faça-a com amor e capricho, oferecendo-a a Deus.
''')
aula('quatro-caminhos-de-santidade','4MJaYmkDJYA','''
## Para entender melhor
A santidade é uma só, mas os caminhos variam. **Mártires** testemunham com a vida; **pastores e doutores** servem pela palavra; **consagrados** vivem os conselhos evangélicos; **leigos** santificam a família, o trabalho e a sociedade.

## A pequena via
Santa Teresinha do Menino Jesus ensinou a confiança de criança e o amor nas coisas pequenas. Ela foi declarada Doutora da Igreja em 1997.

## Um passo concreto
Qual desses caminhos se parece mais com a sua vida? Procure um santo que o tenha percorrido.
''')
aula('conversao-e-reconciliacao','38h0XO5xYK0','''
## Para entender melhor
No sacramento da Penitência, Deus perdoa os pecados cometidos depois do Batismo e reconcilia o penitente com a Igreja. Os atos da pessoa são a **contrição**, a **confissão** e a **satisfação**; o sacerdote dá a absolvição.

## Como se preparar
Faça o exame de consciência, arrependa-se com propósito de mudar, confesse com simplicidade os pecados graves de que se lembra, por espécie e número, e cumpra a penitência. A Igreja pede a confissão ao menos uma vez ao ano dos pecados graves.

## Um passo concreto
Use a página de Exame de consciência e verifique o horário de confissões da sua paróquia.
''')
aula('uncao-e-cuidado-dos-doentes','mnnbQn0s2v4','''
## Para entender melhor
A **Unção dos Enfermos** não é só para a última hora. Pode ser recebida por quem está gravemente doente, antes de uma cirurgia séria ou na fragilidade da velhice, e pode ser repetida se o quadro se agravar. É administrada por bispos e padres.

## Os frutos
Força, paz e coragem, união com a Paixão de Cristo, perdão dos pecados quando a pessoa não pode confessar-se, e saúde, se convier à salvação. Ela não substitui o tratamento médico.

## Um passo concreto
Se há um doente na família, pergunte se deseja a visita do padre ou da pastoral dos enfermos.
''')
aula('as-partes-da-missa','jtysVRqs9S4','''
## Para entender melhor
A Missa tem duas grandes partes, a **Liturgia da Palavra** e a **Liturgia Eucarística**, que formam um só ato de culto, abertas pelos ritos iniciais e encerradas pelos ritos finais.

## O coração
A Oração Eucarística inclui ação de graças, invocação do Espírito Santo, narrativa da instituição e consagração, memorial, oblação e intercessões, e termina na doxologia à qual o povo responde “Amém”.

## Um passo concreto
Chegue alguns minutos antes e participe com voz, gestos e silêncio.
''')
aula('adorar-e-viver-a-eucaristia','Yr_aK4z3t24','''
## Para entender melhor
A presença de Cristo permanece enquanto subsistem as espécies consagradas; por isso a Igreja as guarda no **sacrário** e as adora. A adoração prolonga a Missa e prepara para ela.

## Da mesa à vida
Quem comunga é enviado a ser o que recebe: partilha, perdão, atenção aos pobres. A Eucaristia faz a Igreja.

## Um passo concreto
Faça uma visita de quinze minutos ao Santíssimo: agradeça, escute em silêncio e apresente uma pessoa necessitada.
''')
aula('como-ler-um-relato','Pf1cQHCAv-k','''
## Para entender melhor
Os milagres eucarísticos **não acrescentam nada à fé**: a presença real não depende deles. Mesmo quando a autoridade da Igreja permite a veneração, ninguém é obrigado a crer num relato particular.

## Perguntas úteis
Quem contou, e quando? Há documentos da época? O bispo investigou? O que a ciência realmente examinou, quem assinou o laudo e onde foi publicado? Separe o que está documentado do que foi acrescentado pela devoção ou pela internet.

## Um passo concreto
Escolha um caso no mapa de milagres e responda a essas perguntas, anotando o que ficou sem resposta.
''')
aula('casos-para-comparar','a-cQr-GjyQE','''
## Para entender melhor
Comparar relatos ajuda a ver diferenças: antiguidade das fontes, existência de relíquias, exames feitos e posição da Igreja local. Um caso antigo e venerado pode ter pouca documentação contemporânea; um caso recente pode ter laudos e ainda assim pedir prudência.

## Cuidado com afirmações fortes
Frases como “a ciência provou” costumam ir além do que um exame pode dizer. Um laboratório descreve uma amostra; não demonstra um milagre.

## Um passo concreto
Para cada caso, escreva uma linha do que é documentado, uma do que é tradição e uma do que não se sabe.
''')
aula('como-funciona-o-ano-liturgico','XMzZ6WNmiVQ','''
## Para entender melhor
O ano litúrgico começa no primeiro domingo do **Advento** e percorre o mistério de Cristo: Natal, Tempo Comum, Quaresma, Tríduo Pascal e Tempo Pascal. A Páscoa é o centro, e cada domingo é uma pequena Páscoa.

## Os ciclos
Aos domingos, as leituras seguem os anos A (Mateus), B (Marcos) e C (Lucas); João aparece em tempos especiais. Nos dias de semana do Tempo Comum, a primeira leitura se alterna entre anos ímpares e pares.

## Um passo concreto
Abra o calendário do site e veja em que tempo e ano estamos.
''')
aula('cores-graus-e-precedencia','Z_ts00iWPY8','''
## Para entender melhor
As cores ajudam a rezar: **branco** nas festas do Senhor, de Nossa Senhora e de santos não mártires; **vermelho** na Paixão, em Pentecostes e nos mártires; **verde** no Tempo Comum; **roxo** no Advento e na Quaresma. O rosa pode aparecer em dois domingos.

## Os graus
**Solenidade**, **festa** e **memória** (obrigatória ou facultativa) indicam a importância da celebração. Quando coincidem, há uma ordem de precedência: por exemplo, os domingos do Advento, da Quaresma e da Páscoa têm prioridade.

## Um passo concreto
No próximo domingo, note a cor dos paramentos e relacione-a com as leituras.
''')
aula('a-forma-do-rosario','0l4ocWNIUyM','''
## Para entender melhor
O Rosário une oração vocal e meditação da vida de Cristo com Maria. Tradicionalmente tinha três conjuntos de mistérios; São João Paulo II propôs os **luminosos** em 2002. Cada terço reúne cinco mistérios.

## A sequência
Sinal da cruz, Credo, Pai-Nosso, três Ave-Marias e Glória; em cada mistério, um Pai-Nosso, dez Ave-Marias e um Glória; ao final, a Salve-Rainha. Há costumes locais que acrescentam outras orações.

## Um passo concreto
Se cinco mistérios parecem muito, comece com um, rezado com calma.
''')
aula('contemplar-os-misterios','Hn-aFYnvm0w','''
## Para entender melhor
Repetir a Ave-Maria é como um fundo que sustenta o olhar sobre Cristo. Antes de cada dezena, anuncie o mistério, leia um versículo e faça um instante de silêncio.

## Os dias
É costume rezar os gozosos às segundas e sábados, os dolorosos às terças e sextas, os gloriosos às quartas e domingos e os luminosos às quintas. É uma sugestão, não uma obrigação.

## Um passo concreto
Escolha um fruto para pedir em cada mistério, como a humildade na Anunciação.
''')
aula('anunciar-o-essencial','EOxuVlLvAxI','''
## Para entender melhor
**Querigma** é o primeiro anúncio: Deus ama você; o pecado nos afasta; Jesus Cristo morreu e ressuscitou para nos salvar; é possível converter-se, crer e viver no Espírito dentro da Igreja. A catequese aprofunda esse anúncio, sem abandoná-lo.

## Testemunho
O anúncio convence mais quando vem de quem vive o que diz, escuta antes de falar e respeita a liberdade do outro.

## Um passo concreto
Escreva, em cinco frases simples, o que Cristo significa para você.
''')
aula('preparar-um-encontro','sHd0ooK2snQ','''
## Para entender melhor
Um bom encontro tem um só objetivo claro. Uma estrutura útil é: acolhida, experiência de vida, Palavra de Deus, explicação, oração e um compromisso para a semana.

## Cuidados
Adapte a linguagem à idade, prefira perguntas a discursos longos e nunca prometa sigilo que não possa cumprir. No trabalho com crianças e adolescentes, siga as normas de proteção da diocese: ambientes visíveis, presença de outro adulto e contato pelos canais dos responsáveis.

## Um passo concreto
Rascunhe um encontro de 60 minutos com o tempo de cada parte.
''')

d = json.load(open(p, encoding='utf-8'))
faltam = [a['slug'] for c in d['cursos'] for a in c['aulas'] if a['slug'] not in A]
assert not faltam, faltam
for c in d['cursos']:
    for a in c['aulas']:
        a['video'], a['aprofundamento'] = A[a['slug']]
p.write_text(json.dumps(d, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
print(len(A), 'aulas')
