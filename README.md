# Santa Clara Panificadora & Confeitaria · Guaíra-PR

Site da padaria: cardápio com carrinho que monta o pedido e manda pelo WhatsApp, encomendas com data e "aberto agora".
Mesma base do site do Pão De Queijo Café (Vite + React + motion), sem painel nem banco por enquanto.

```bash
npm install          # só na primeira vez
npm run dev          # abre em http://localhost:5173
npm test             # confere a mensagem do pedido e o horário
npm run build        # gera a versão para publicar em dist/
npm run dev:celular  # abre para celulares no mesmo Wi-Fi
```

## O que editar

| Quero mudar | Arquivo |
|---|---|
| Itens, preços e descrições (hoje são **de exemplo**) | `src/data/menu.ts` |
| Natal: itens, datas e quando a seção some (`NATAL`) | `src/data/menu.ts` |
| Horário de funcionamento (hoje é **de exemplo**) | `src/lib/hours.ts` (`SCHEDULE`) |
| WhatsApp que recebe os pedidos, endereço | `src/lib/order.ts` (`PHONE`, `ADDRESS`) |
| Telefone fixo, email, textos das seções | `src/App.tsx` |
| Cores e estilos (paleta: madeira `--wood`, madeira escura `--wood-d`, carvalho `--oak`, preto `--ink`, bege `--paper`) | `src/index.css` |
| Nome, CNPJ, razão social, telefones, e-mail | `src/data/empresa.ts` |
| Políticas (privacidade, termos, trocas, cookies) | `src/components/Policies.tsx` |
| Abertura da home: "SANTA CLARA" com um bolo de camadas no meio que se abre conforme se rola (7 camadas em `public/img/bolo/`, posições em `src/data/bolo-layers.json`, textos de cada camada em `CH`; roda também com "reduzir movimento", porque só se move com a rolagem). **Imagem de referência**: trocar por fotos reais de um bolo da casa e conferir os textos | `src/components/CakeStory.tsx` |
| Como pedir (scrollytelling) | `src/components/HowTo.tsx` |
| Rolagem suave (Lenis) | `src/lib/smooth.ts` |
| Painel do dono `/admin/` (login, preços, esgotado, fotos) | `src/admin/`, `src/lib/repo.ts`, `supabase/schema.sql`. Como ligar: [`docs/PAINEL.md`](docs/PAINEL.md) |
| Endereço do site (GitHub Pages `santaclarapanificadora.github.io`), prévia do WhatsApp `public/og.jpg` | `index.html` (canonical, og:, JSON-LD), `public/robots.txt`, `public/sitemap.xml` |
| Cabeçalhos de segurança (CSP etc.; Netlify/Cloudflare Pages) | `public/_headers` (mudou um `<script>` do `index.html`? `npm test` mostra o hash novo) |
| Tela de carregamento (só na 1ª visita da sessão) | `index.html` (`#boot`) e `src/lib/boot.ts` |
| Fotos | `public/img/` |

## Dados

Endereço, telefones, email e logo vieram da página do Facebook (`referencia/dados.md`).
Falta confirmar com o dono: horário, produtos e preços, Instagram, e se faz entrega.
Também: **CNPJ e razão social** (`src/data/empresa.ts`) e **revisão das políticas** em `src/components/Policies.tsx` (são modelo, escritas pelo que o site faz; o prazo de cancelamento de encomenda ficou "combinado no WhatsApp").

Fotos: `cappuccino-croissant.jpg` e `omelete.jpg` enviadas pelo cliente; as demais são do Wikimedia Commons (créditos no rodapé) ou do projeto do café, provisórias até chegarem fotos da loja.
