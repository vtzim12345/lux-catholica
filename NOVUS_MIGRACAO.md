# Migração Novus AI → Lux Catholica

## Onde ficou cada conteúdo
| Endereço | O que há | Origem |
|---|---|---|
| /oracoes | 248 orações, categorias, busca, latim, cópia, favoritos | 160 do Novus + 88 só da Lux (33 repetidas unificadas) |
| /rosario | bolinhas, "continuar de onde parei", histórico, modos de rezar | Lux + Novus |
| /tercos | 11 terços devocionais, conta a conta | Novus |
| /novenas | 17 novenas, datas, um texto por dia, marcação | Novus |
| /misericordia | terço, história, novena | Novus |
| /horas | guia de cada hora (não é o ofício oficial) | Novus |
| /meudia | versículo, reflexão, rotina e anotações locais | Novus, sem conta |
| /favoritos | itens guardados no aparelho | novo |
| /santos, /calendario | 35 fichas ampliadas, 10 santos novos, santo do dia | unificado com os 625 |
| /tempos | tempos, celebrações, Advento, Quaresma, Semana Santa | Novus |
| /sacramentos, /latim, /cursos, /documentos | 7 sacramentos, 13 lições, cursos, trilhas, videoaulas, biblioteca, perguntas | Novus (demonstrativo) |
| /ordens, /saobento | 34 institutos, 42 fundadores, vocação, Regra, medalha | Novus |
| /historia | 17 períodos e 47 acontecimentos com grau de certeza | substitui a linha do tempo antiga |
| /papa | Papa atual, documentos, pontificados | Novus |
| /eucaristia | fichas detalhadas e o milagre de Siena | unificado |
| /fontes | créditos das 305 imagens | Novus |

A Bíblia, o mapa, as aparições e Lourdes continuam os da Lux.

## Transparência
Os textos vindos do Novus foram escritos com auxílio de IA a partir de fontes e **não passaram por revisão eclesiástica**. As páginas avisam isso. Os cursos são demonstrativos, sem certificado. Os vídeos são de terceiros e abrem no YouTube.

## Design e movimento (`assets/movimento.css`)
| Variável | Valor | Uso |
|---|---|---|
| --t1, --t2, --t3 | .14s, .24s, .42s | toque, hover, entrada |
| --curva | cubic-bezier(.22,.8,.26,1) | todas as transições |
| --desloca, --ergue | 10px, -2px | entrada e elevação |
| --passo | 35ms | intervalo do stagger (até 6 passos) |
| --ouro-fio, --ouro-brilho | | bordas e brilho |
| --vidro, --sombra-alta, --luz | | vidro, profundidade, luz de fundo |

### Como desligar as animações
- O botão ✦ no topo alterna **completa → suave → nenhuma** (`data-movimento` no `<html>`), e a escolha fica salva.
- `prefers-reduced-motion: reduce` desliga tudo, qualquer que seja o botão.

O tema escuro passou a usar azul profundo com ouro. O claro mantém o bege da Lux.

## Manutenção
- Depois de editar `index.html`, qualquer arquivo de `assets/` ou os dados, rode `node tools/montar.mjs`. Ele regenera as páginas, as versões de cache, o `sw.js` e o sitemap. **Não edite as outras páginas .html à mão.**
- Para trazer atualizações do Novus: `tools/migrar-novus.js` (instruções no topo do arquivo), depois `montar.mjs`.

## Pendências
- Revisão eclesiástica dos textos.
- O menu muda para inglês conforme o idioma do navegador, mas o conteúdo novo é só em português.
- A Liturgia das Horas é um guia; o texto oficial não foi incluído.
- Não vieram do Novus: assistente de IA, memória, contas e personalização (exigem servidor).
- As imagens do acervo (21 MB) só ficam disponíveis sem internet depois de vistas uma vez.
- O endereço nas tags de SEO é `lux-catholica-y94o.vercel.app`. Para trocar, edite `velho` em `tools/set-domain.mjs` para o endereço atual, rode `node tools/set-domain.mjs https://seu-endereco` e depois `node tools/montar.mjs`.
- O `sitemap.xml` lista as seções, não cada ficha individual (`?id=`).
- Os conteúdos do Novus não trazem licença própria; a Lux é GPL-3.0. Vale decidir se esses textos entram sob a mesma licença.
