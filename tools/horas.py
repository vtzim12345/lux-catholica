"""Gera assets/dados/horas.json: roteiro para rezar cada hora em casa (não é o ofício oficial do dia)."""
import json, pathlib
P = lambda n, de=1, ate=999: {'n': n, 'de': de, 'ate': ate}
def L(livro, cap, de, ate, ref): return {'livro': livro, 'cap': cap, 'de': de, 'ate': ate, 'ref': ref}
def par(pt, la): return {'pt': pt, 'la': la}
abertura = par('V. Vinde, ó Deus, em meu auxílio.\nR. Socorrei-me sem demora.\nGlória ao Pai, e ao Filho, e ao Espírito Santo.\nComo era no princípio, agora e sempre. Amém.',
               'V. Deus, in adiutorium meum intende.\nR. Domine, ad adiuvandum me festina.\nGloria Patri, et Filio, et Spiritui Sancto.\nSicut erat in principio, et nunc et semper, et in saecula saeculorum. Amen.')
labios = par('V. Abri os meus lábios, ó Senhor.\nR. E minha boca anunciará o vosso louvor.', 'V. Domine, labia mea aperies.\nR. Et os meum annuntiabit laudem tuam.')
horas = {
 'oficio': dict(abertura=labios, salmos=[P(94), P(1)], leitura=L(57, 3, 1, 4, 'Cl 3,1-4'),
   responsorio=par('V. Vossa palavra é lâmpada para os meus passos.\nR. E luz para o meu caminho.', 'V. Lucerna pedibus meis verbum tuum.\nR. Et lumen semitis meis.'),
   meditacao='São Paulo pede que se busquem as coisas do alto. Isso não afasta das tarefas da terra: muda o modo de fazê-las. Fique um momento em silêncio e pergunte: o que hoje ocupa o centro do meu coração? Que decisão concreta mostraria que minha vida está escondida com Cristo em Deus?',
   oracao=par('Inspirai, Senhor, as nossas ações e ajudai-nos a realizá-las, para que toda a nossa oração e todo o nosso trabalho comecem sempre em vós e em vós terminem. Por Cristo, nosso Senhor. Amém.',
              'Actiones nostras, quaesumus, Domine, aspirando praeveni et adiuvando prosequere: ut cuncta nostra oratio et operatio a te semper incipiat, et per te coepta finiatur. Per Christum Dominum nostrum. Amen.')),
 'laudes': dict(salmos=[P(62, 2), P(99, 2)], leitura=L(51, 13, 11, 12, 'Rm 13,11-12'),
   responsorio=par('V. Saciai-nos pela manhã com a vossa misericórdia.\nR. E exultaremos de alegria todos os dias.', 'V. Repleti sumus mane misericordia tua.\nR. Et exsultavimus et delectati sumus omnibus diebus nostris.'),
   meditacao='A manhã recorda a Ressurreição: a noite passou. Antes das notícias e das tarefas, o dia é recebido como dom. Pense nas pessoas que você vai encontrar hoje e peça a graça de tratar uma delas, em especial a mais difícil, como alguém amado por Deus.',
   preces=par('Senhor, dai à vossa Igreja anunciar com alegria o Evangelho.\nIluminai os que governam, para que busquem a justiça e a paz.\nAmparai os pobres, os doentes e os que estão sós.\nSantificai o nosso trabalho deste dia.\nR. Senhor, escutai a nossa prece.',
              'Da, Domine, Ecclesiae tuae Evangelium cum gaudio annuntiare.\nIllumina rectores populorum, ut iustitiam et pacem quaerant.\nSustenta pauperes, infirmos et solitarios.\nSanctifica opera nostra huius diei.\nR. Te rogamus, audi nos.'),
   oracao=par('Senhor Deus todo-poderoso, que nos fizestes chegar ao começo deste dia, salvai-nos hoje com o vosso poder, para que não nos desviemos para pecado algum, mas nossas palavras, pensamentos e obras se dirijam sempre a cumprir a vossa justiça. Por Cristo, nosso Senhor. Amém.',
              'Domine Deus omnipotens, qui ad principium huius diei nos pervenire fecisti: tua nos hodie salva virtute; ut in hac die ad nullum declinemus peccatum, sed semper ad tuam iustitiam faciendam nostra procedant eloquia, dirigantur cogitationes et opera. Per Christum Dominum nostrum. Amen.')),
 'media': dict(salmos=[P(118, 105, 112), P(122)], leitura=L(52, 13, 4, 7, '1Cor 13,4-7'),
   responsorio=par('V. O Senhor é o meu pastor.\nR. Nada me faltará.', 'V. Dominus regit me.\nR. Et nihil mihi deerit.'),
   meditacao='No meio do trabalho, a caridade é posta à prova: paciência, bondade, nada de inveja ou de orgulho. Releia o texto colocando o seu nome no lugar da palavra “caridade” e veja onde a frase ainda não é verdadeira. Peça ali a ajuda do Espírito Santo.',
   oracao=par('Deus eterno e todo-poderoso, dirigi as nossas ações segundo a vossa vontade, para que, em nome do vosso dileto Filho, mereçamos frutificar em boas obras. Por Cristo, nosso Senhor. Amém.',
              'Omnipotens sempiterne Deus, dirige actus nostros in beneplacito tuo: ut in nomine dilecti Filii tui mereamur bonis operibus abundare. Per Christum Dominum nostrum. Amen.')),
 'vesperas': dict(salmos=[P(109), P(140)], leitura=L(56, 4, 4, 7, 'Fl 4,4-7'),
   responsorio=par('V. Suba a minha oração, Senhor.\nR. Como incenso à vossa presença.', 'V. Dirigatur, Domine, oratio mea.\nR. Sicut incensum in conspectu tuo.'),
   meditacao='A tarde é hora de agradecer. Lembre três coisas boas do dia, mesmo pequenas, e diga a Deus o nome delas. Depois entregue a ele o que ficou preocupando: o Apóstolo promete uma paz que supera todo entendimento, não a ausência de problemas.',
   preces=par('Guardai na unidade, Senhor, o Papa, os bispos e todo o vosso povo.\nDai paz ao mundo e consolo às famílias que sofrem.\nRecompensai os que nos fizeram o bem.\nConcedei aos falecidos o descanso eterno.\nR. Senhor, escutai a nossa prece.',
              'Serva in unitate, Domine, Papam, episcopos et omnem populum tuum.\nDa mundo pacem et familiis laborantibus consolationem.\nRetribue benefactoribus nostris.\nDefunctis requiem aeternam concede.\nR. Te rogamus, audi nos.'),
   oracao=par('Ó Deus, de quem procedem os santos desejos, os retos conselhos e as obras justas, dai aos vossos servos aquela paz que o mundo não pode dar, para que, com o coração entregue aos vossos mandamentos e livres do temor dos inimigos, vivamos tranquilos sob a vossa proteção. Por Cristo, nosso Senhor. Amém.',
              'Deus, a quo sancta desideria, recta consilia et iusta sunt opera: da servis tuis illam, quam mundus dare non potest, pacem; ut et corda nostra mandatis tuis dedita, et hostium sublata formidine, tempora sint tua protectione tranquilla. Per Christum Dominum nostrum. Amen.')),
 'completas': dict(leitura=L(66, 5, 8, 9, '1Pd 5,8-9'),
   exame=par('Faça um breve exame de consciência. Depois reze o Confesso a Deus.', 'Brevis fit conscientiae examinatio. Deinde dicitur Confiteor.'),
   salmosPorDia=[[P(90)], [P(85)], [P(142, 1, 11)], [P(30, 2, 6), P(129)], [P(15)], [P(87, 2)], [P(4, 2), P(133)]],
   responsorio=par('V. Em vossas mãos, Senhor, entrego o meu espírito.\nR. Vós nos remistes, Senhor, Deus da verdade.', 'V. In manus tuas, Domine, commendo spiritum meum.\nR. Redemisti me, Domine, Deus veritatis.'),
   meditacao='Dormir é um ato de confiança: deixamos o mundo nas mãos de Deus. Reveja o dia sem se esmagar: agradeça o bem, peça perdão pelo mal e, se houver alguém a quem procurar amanhã para se reconciliar, decida isso agora. Depois descanse.',
   oracao=par('Visitai, Senhor, esta casa e afastai dela todas as ciladas do inimigo. Nela habitem os vossos santos anjos, que nos guardem em paz; e a vossa bênção esteja sempre sobre nós. Por Cristo, nosso Senhor. Amém.',
              'Visita, quaesumus, Domine, habitationem istam, et omnes insidias inimici ab ea longe repelle: Angeli tui sancti habitent in ea, qui nos in pace custodiant; et benedictio tua sit super nos semper. Per Christum Dominum nostrum. Amen.'),
   bencao=par('O Senhor todo-poderoso nos conceda uma noite tranquila e um fim perfeito. Amém.', 'Noctem quietam et finem perfectum concedat nobis Dominus omnipotens. Amen.'),
   antifona='salve-rainha'),
}
raiz = pathlib.Path(__file__).resolve().parent.parent
(raiz / 'assets/dados/horas.json').write_text(json.dumps({'abertura': abertura, 'horas': horas}, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
