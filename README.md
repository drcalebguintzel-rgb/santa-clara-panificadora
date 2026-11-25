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
| Horário de funcionamento (hoje é **de exemplo**) | `src/lib/hours.ts` (`SCHEDULE`) |
| WhatsApp que recebe os pedidos, endereço | `src/lib/order.ts` (`PHONE`, `ADDRESS`) |
| Telefone fixo, email, textos das seções | `src/App.tsx` |
| Cores e estilos | `src/index.css` |
| Tela de carregamento (só na 1ª visita da sessão) | `index.html` (`#boot`) e `src/lib/boot.ts` |
| Fotos | `public/img/` |

## Dados

Endereço, telefones, email e logo vieram da página do Facebook (`referencia/dados.md`).
Falta confirmar com o dono: horário, produtos e preços, Instagram, e se faz entrega.

Fotos: `cappuccino-croissant.jpg` e `omelete.jpg` enviadas pelo cliente; as demais são do Wikimedia Commons (créditos no rodapé) ou do projeto do café, provisórias até chegarem fotos da loja.
