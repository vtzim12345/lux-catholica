# Lux Catholica

Site católico em português: mapa de milagres, aparições marianas (com atlas de 80 registros), 72 curas reconhecidas de Lourdes, milagres eucarísticos, calendário litúrgico 2026–2030, 625 santos, Leitura do dia, Terço e Rosário com bolinhas, orações, exame de consciência, catequese, **Bíblia Sagrada completa (73 livros, com busca)**, índice do Catecismo, História da Salvação, linha do tempo, estudos, acervo e arte sacra.

É um **site estático** (HTML, CSS e JavaScript puros), com funções serverless para Lux AI e YouTube. Publica sem etapa de build. Para executar localmente, use `npm run dev`; para executar os testes automatizados disponíveis, use `npm test`.

## Publicar na Vercel

**Opção A: pelo site (mais fácil)**
1. Crie um repositório no GitHub e envie o conteúdo desta pasta (a pasta `lux-catholica-vercel`, não ela própria).
2. Em vercel.com, clique em **Add New → Project** e importe o repositório.
3. Em *Framework Preset* escolha **Other**. Deixe *Build Command* e *Output Directory* **vazios**. Clique em **Deploy**.

**Opção B: pela linha de comando**
```bash
npm i -g vercel
cd lux-catholica-vercel
vercel --prod
```

## Depois de publicar
1. **Domínio**: as tags de SEO, o `sitemap.xml` e o `robots.txt` usam `https://lux-catholica-y94o.vercel.app`. Se o endereço oficial mudar, atualize `velho` em `tools/set-domain.mjs`, rode `node tools/set-domain.mjs https://seu-endereco.vercel.app` e publique de novo.
2. **Contato**: abra `config.js` e preencha `email:"voce@exemplo.com"`. O e-mail aparece em *Fontes e créditos*.
3. **Google**: no Search Console, cadastre o site e envie `/sitemap.xml`.
4. **Aplicativo**: o site é um PWA. No celular, o navegador oferece "Adicionar à tela inicial", e depois da primeira visita ele funciona sem internet.


## Estrutura
```
index.html, milagres.html, biblia.html, ...   uma página por seção (URLs limpas: /milagres, /biblia)
assets/app.js, data.js, map.js, style.css     código, dados e estilos (com versão no endereço, cache de 1 ano)
assets/biblia.json                            Bíblia (carregada só ao abrir /biblia)
assets/img/                                   ícones e imagem de compartilhamento
sw.js, manifest.webmanifest                   uso sem internet e instalação (PWA)
vercel.json                                   URLs limpas, cache e cabeçalhos de segurança
```

## Testes realizados
Após a migração do Novus: 912 páginas e fichas percorridas sem erros de script; links e referências bíblicas conferidos; busca, favoritos, progresso, celular (390 px) e uso offline; axe-core (WCAG A/AA) sem violações em 41 páginas nos dois temas. Os itens abaixo são dos testes anteriores.

Execução em navegador real (Chromium), com um servidor local que imita a Vercel (URLs limpas, cabeçalhos e CSP): 20 páginas abrem direto pela URL; navegação com o botão voltar; **73 livros e 1.334 capítulos da Bíblia abrem**; busca na Bíblia; Leitura do dia → Bíblia; Catecismo; Terço; PWA e uso offline; página 404; ausência de erros de console e de violações de CSP; telas de 390 px sem rolagem lateral; auditoria de acessibilidade axe-core sem violações nos temas claro e escuro.

## Limitações conhecidas
- A **Leitura do dia** é um conjunto de 31 passagens do Evangelho (uma por dia do mês) com reflexões próprias. Não é a liturgia oficial por data.
- Do **Catecismo** há o índice e um localizador de parágrafos; o texto está no site do Vaticano.
- As fichas dos santos trazem a introdução do Wikipédia e os dados principais. Só 81 dos 625 têm imagem real; os demais mostram uma ilustração simbólica.
- Conferidos em fontes (novembro de 2026): Laus, Champion, La Salette, Akita, Kibeho, Knock, Rue du Bac, Pontmain, Lourdes, Guadalupe, Sokółka e Legnica. Ainda por conferir: Fátima, Beauraing, Banneux, Lanciano, Meerssen, Santarém, Bolsena, Puerto Eten, Buenos Aires, Tixtla, Aparecida, Sangue de São Januário e Santo Sudário.
- A área "Contribuições da comunidade" (envio de PDFs) só funciona na versão hospedada no Claude e fica oculta na Vercel.

## Licenças e créditos
Veja `THIRD_PARTY_NOTICES.md`. Partes deste projeto derivam do Meu Canto Católico (GPL-3.0), por isso o projeto é distribuído sob **GPL-3.0** (arquivo `LICENSE`). Publique o código-fonte (este repositório) junto com o site.

## Lux AI

A página `/luxai` chama a função serverless `/api/lux`. Crie `.env.local` a partir de `.env.local.example` no desenvolvimento local, e configure os mesmos nomes como variáveis de ambiente protegidas na Vercel. As chaves de Gemini e Groq ficam no servidor. Gemini é tentado primeiro por padrão; se falhar, a rota tenta Groq. A seleção de modelo na interface define a ordem de tentativa.

A pesquisa tenta primeiro domínios católicos (Vaticano, Vatican News, CNBB, Canção Nova, Shalom e A12), depois busca geral e, como último recurso, Wikipédia. A resposta retorna links recebidos da pesquisa/grounding e instrui os modelos a separar doutrina oficial, tradição e opinião. Sem chaves válidas e sem acesso aos serviços de pesquisa, a resposta não é gerada. O histórico da conversa permanece apenas na aba aberta.

`npm run dev` inicia o servidor Node incluído, que serve páginas e funções `/api` localmente. `npm test` verifica métodos/perguntas inválidos e testa o fallback Gemini → Groq com respostas simuladas, sem usar chaves reais.

## Conta e Firebase

`assets/conta.js` já contém conta opcional por e-mail/senha, recuperação, sincronização REST do Firestore e exclusão da conta. Esses fluxos ficam ocultos enquanto `assets/firebase-config.js` mantiver `window.LUX_FIREBASE=null`. Preencha `apiKey` e `projectId` com o app Web do projeto Firebase. Esses valores do app Web são públicos; as chaves Gemini, Groq e YouTube são segredos do servidor.

As regras `firestore.rules` isolam os documentos por UID em `/usuarios/{uid}`. Elas e os fluxos de conta ainda precisam ser publicados e testados num projeto Firebase real. Esta implementação não oferece autenticação Google ou Apple. Para esses provedores, habilite-os no Firebase e implemente a troca de credenciais OAuth antes de anunciar suporte.

O texto de consentimento e privacidade existente descreve o armazenamento de dados no Firebase. A sincronização abrange somente as entradas `lux-*` do armazenamento local (exceto a chave da leitura diária), não todos os dados listados no pedido original. Revise essa lista e a política de privacidade para refletir o uso real antes da ativação pública.
