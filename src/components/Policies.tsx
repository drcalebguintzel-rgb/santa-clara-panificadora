import { ArrowLeft, Trash2 } from 'lucide-react';
import { EMPRESA } from '@/data/empresa';
import { ADDRESS } from '@/lib/order';

// Páginas legais, abertas por #privacidade, #termos, #trocas e #cookies (App.tsx troca a tela com view transition).
// Texto escrito a partir do que o site faz de verdade. MODELO: revisar com o dono (e um advogado, se possível) antes de publicar.
export const POLICIES = {
  privacidade: 'Política de privacidade',
  termos: 'Termos de uso',
  trocas: 'Trocas, cancelamentos e reembolso',
  cookies: 'Política de cookies',
  acessibilidade: 'Acessibilidade',
} as const;
export type PolicyKey = keyof typeof POLICIES;
export const isPolicy = (h: string): h is PolicyKey => h in POLICIES;

const UPDATED = '8 de dezembro de 2026';
const STORAGE = ['sc-cart', 'sc-info', 'sc-aviso'];

// LGPD: a pessoa apaga tudo o que o site guardou neste aparelho
export function forgetDevice() {
  if (!confirm('Apagar o carrinho e os dados do pedido salvos neste aparelho? Não dá pra desfazer.')) return;
  try { STORAGE.forEach((k) => localStorage.removeItem(k)); sessionStorage.clear(); } catch { /* sem armazenamento: nada a apagar */ }
  location.hash = 'inicio';
  location.reload();
}

const who = `${EMPRESA.razaoSocial || EMPRESA.nome}${EMPRESA.cnpj ? `, CNPJ ${EMPRESA.cnpj}` : ''}, ${ADDRESS}, ${EMPRESA.cidade}`;

const BODY: Record<PolicyKey, React.ReactNode> = {
  acessibilidade: <>
    <p>Queremos que todo mundo consiga ver o cardápio e fazer o pedido, como prevê a Lei Brasileira de Inclusão (Lei 13.146/2015, art. 63).</p>
    <h2>O que o site já faz</h2>
    <ul>
      <li>Cores com contraste mínimo AA das diretrizes WCAG 2.1.</li>
      <li>Dá para usar tudo pelo teclado: Tab para andar, Enter para escolher, setas nos botões de opção, Esc para fechar o carrinho. O link "Pular para o cardápio" aparece no primeiro Tab.</li>
      <li>Fotos com conteúdo têm descrição em texto; as decorativas são ignoradas por leitores de tela.</li>
      <li>Botões com nome claro, inclusive os de ícone (como o carrinho e o + de cada item).</li>
      <li>Se o seu aparelho estiver com "reduzir movimento", as animações ficam só no esmaecimento.</li>
      <li>O texto pode ser ampliado pelo navegador sem quebrar a página.</li>
    </ul>
    <h2>Limites conhecidos</h2>
    <p>Ainda não testamos o site com todos os leitores de tela. O mapa do Google é de terceiros e pode ter barreiras próprias; o endereço está escrito na seção de contato.</p>
    <h2>Encontrou uma barreira?</h2>
    <p>Fale com a gente pelo WhatsApp {EMPRESA.whatsapp} ou pelo e-mail <a href={`mailto:${EMPRESA.email}`}>{EMPRESA.email}</a>. Também anotamos o seu pedido por telefone: {EMPRESA.tel}.</p>
  </>,
  privacidade: <>
    <p>Esta política explica quais dados o site da {EMPRESA.nome} usa, por quê, e como você controla isso. Ela segue a Lei Geral de Proteção de Dados (Lei 13.709/2018).</p>
    <h2>Quem é responsável</h2>
    <p>{who}. Contato para assuntos de dados: <a href={`mailto:${EMPRESA.email}`}>{EMPRESA.email}</a> ou {EMPRESA.tel}.</p>
    <h2>O que o site guarda</h2>
    <p>O site não tem cadastro, login nem banco de dados. Guardamos só no seu próprio aparelho (no navegador): os itens do carrinho, os dados que você digitou no pedido (nome, forma de entrega, endereço, pagamento e observações) e se você já viu o aviso de privacidade. Isso serve para o carrinho não sumir se você fechar a página. Nada disso chega até nós pelo site.</p>
    <h2>Quando seus dados chegam até nós</h2>
    <p>Só quando você toca em "Enviar pelo WhatsApp". Aí o pedido abre no seu WhatsApp e você decide se envia. A partir do envio, a conversa segue as regras do WhatsApp (Meta). Usamos esses dados apenas para preparar e entregar o seu pedido, com base na execução do pedido que você fez (art. 7º, V, da LGPD).</p>
    <h2>Pedimos só o necessário: para quê e com que base</h2>
    <p>Não pedimos CPF, e-mail nem dados de cartão. Cada dado do pedido tem uma finalidade só, e a base legal de todos é a execução do pedido que você fez (art. 7º, V, da LGPD):</p>
    <table className="policy-table">
      <thead><tr><th>Dado</th><th>Para quê</th></tr></thead>
      <tbody>
        <tr><td>Nome</td><td>Saber de quem é o pedido</td></tr>
        <tr><td>Endereço, bairro e referência</td><td>Entregar (só se você escolher entrega)</td></tr>
        <tr><td>Data e horário</td><td>Preparar a encomenda para o dia certo</td></tr>
        <tr><td>Forma de pagamento e troco</td><td>Separar o troco e combinar o pagamento</td></tr>
        <tr><td>Observações</td><td>Preparar do jeito que você pediu</td></tr>
      </tbody>
    </table>
    <h2>Por quanto tempo</h2>
    <p>No seu aparelho: até você apagar (botão abaixo) ou limpar os dados do navegador. No nosso WhatsApp, depois que você envia: pelo tempo necessário para atender o pedido e cumprir obrigações legais, como as fiscais. Depois disso, apagamos.</p>
    <h2>Serviços de terceiros</h2>
    <ul>
      <li><b>Google Fonts</b>: entrega as fontes do site; o Google recebe o endereço IP do seu aparelho.</li>
      <li><b>Google Maps</b>: o mapa só carrega se você tocar em "Mostrar mapa". Daí o Google pode usar cookies próprios.</li>
      <li><b>WhatsApp</b>: recebe o pedido que você decidir enviar.</li>
    </ul>
    <p>Não usamos ferramentas de anúncio, rastreamento ou estatística (analytics). Esses serviços tratam dados de acordo com as próprias políticas. O provedor que hospeda o site pode registrar acessos (endereço IP e horário) por segurança e para cumprir o Marco Civil da Internet (Lei 12.965/2014).</p>
    <h2>Inteligência artificial</h2>
    <p>O site não usa inteligência artificial para tomar decisões sobre você, e o atendimento pelo WhatsApp é feito por pessoas.</p>
    <h2>Segurança e incidentes</h2>
    <p>O site é servido por conexão segura (HTTPS) e não guarda dados em servidor. Se acontecer um incidente de segurança que possa trazer risco ou dano relevante a você, avisaremos você e a Autoridade Nacional de Proteção de Dados (ANPD), como manda o art. 48 da LGPD.</p>
    <h2>Crianças</h2>
    <p>O site não é feito para coletar dados de crianças. Pedidos devem ser feitos por um adulto responsável.</p>
    <h2>Seus direitos (art. 18 da LGPD)</h2>
    <ul>
      <li>Saber se tratamos dados seus e ter acesso a eles.</li>
      <li>Corrigir dados incompletos ou errados.</li>
      <li>Pedir a eliminação, o bloqueio ou a anonimização.</li>
      <li>Receber seus dados em formato que possa levar a outro fornecedor (portabilidade).</li>
      <li>Saber com quem compartilhamos dados e revogar consentimentos (como o do mapa).</li>
    </ul>
    <p>Peça pelo WhatsApp {EMPRESA.whatsapp} ou pelo e-mail <a href={`mailto:${EMPRESA.email}`}>{EMPRESA.email}</a>; respondemos em até 15 dias. Se não ficar satisfeito, você pode reclamar à ANPD (gov.br/anpd). Para apagar o que está salvo neste aparelho, use o botão abaixo. Não enviamos e-mail de propaganda; se um dia enviarmos, terá link para sair da lista.</p>
  </>,
  termos: <>
    <p>Ao usar este site você concorda com estes termos.</p>
    <h2>O que o site faz</h2>
    <p>Mostra nossos produtos e ajuda você a montar um pedido que é enviado pelo WhatsApp. O pedido só vale depois que confirmarmos a disponibilidade, o valor final e o horário pela conversa.</p>
    <h2>Preços e disponibilidade</h2>
    <p>Os preços do site são estimativas e podem mudar sem aviso. Itens podem acabar no dia. Se faltar algum item, avisamos antes de confirmar. A taxa de entrega, quando houver, é informada no WhatsApp antes da confirmação: não existe cobrança escondida.</p>
    <h2>Fotos, marca e licenças</h2>
    <p>Algumas fotos são ilustrativas e de terceiros, usadas sob licenças Creative Commons (autores e licenças nos créditos do rodapé). O produto pode variar na aparência. As fontes do site são do Google Fonts (licença SIL Open Font License). O nome e a marca Santa Clara pertencem à padaria.</p>
    <h2>Desistência</h2>
    <p>Para compras feitas fora da loja, o Código de Defesa do Consumidor (art. 49) prevê o direito de arrependimento. Como trabalhamos com alimentos frescos e feitos sob encomenda, se você desistir fale com a gente pelo WhatsApp o quanto antes: combinamos o cancelamento antes de começar a preparar.</p>
    <h2>Quem vende (Decreto 7.962/2013)</h2>
    <p>{who}. Telefone {EMPRESA.tel} · WhatsApp {EMPRESA.whatsapp} · <a href={`mailto:${EMPRESA.email}`}>{EMPRESA.email}</a>.</p>
    <h2>Leis que valem aqui</h2>
    <p>Código de Defesa do Consumidor (Lei 8.078/1990), Lei Geral de Proteção de Dados (Lei 13.709/2018), Marco Civil da Internet (Lei 12.965/2014), Decreto 7.962/2013 (comércio eletrônico) e Lei Brasileira de Inclusão (Lei 13.146/2015). Em caso de conflito, vale o foro do seu domicílio. Você também pode procurar o Procon ou o consumidor.gov.br.</p>
  </>,
  trocas: <>
    <p>Queremos que você saia satisfeito. Se algo não estiver certo, fale com a gente.</p>
    <h2>Problema com o produto</h2>
    <p>Se o produto chegar errado, danificado ou com problema de qualidade, avise pelo WhatsApp no mesmo dia, de preferência com foto. Trocamos o produto ou devolvemos o valor pago, como você preferir.</p>
    <h2>Encomendas</h2>
    <p>Encomendas (bolos, kits, salgados, docinhos e itens de Natal) são feitas especialmente para você. O prazo para cancelar ou mudar sem custo e a necessidade de sinal são combinados no WhatsApp no momento da confirmação, por escrito, antes de começarmos a produção.</p>
    <h2>Reembolso</h2>
    <p>Quando houver reembolso, ele é feito pela mesma forma de pagamento usada (Pix de volta, estorno no cartão ou dinheiro na loja).</p>
    <h2>Seus direitos</h2>
    <p>Nada aqui retira os direitos garantidos pelo Código de Defesa do Consumidor.</p>
  </>,
  cookies: <>
    <p>Cookies e armazenamento local são pequenos arquivos que o navegador guarda.</p>
    <h2>O que este site usa</h2>
    <ul>
      <li><b>Armazenamento local (localStorage)</b>: carrinho, dados digitados no pedido e se você já viu o aviso. Necessário para o carrinho funcionar. Fica só no seu aparelho.</li>
      <li><b>sessionStorage</b>: lembra que a tela de carregamento já apareceu nesta visita.</li>
    </ul>
    <p>O site não usa cookies de anúncio, rastreamento nem estatística.</p>
    <h2>Cookies de terceiros</h2>
    <p>O mapa do Google só é carregado se você tocar em "Mostrar mapa". Ao carregar, o Google pode gravar cookies próprios, conforme a política dele.</p>
    <h2>Como apagar</h2>
    <p>Use o botão abaixo, ou limpe os dados do site nas configurações do seu navegador.</p>
  </>,
};

export function Policy({ page }: { page: PolicyKey }) {
  return (
    <article className="policy wrap">
      <a className="link-btn" href="#inicio"><ArrowLeft size={18} aria-hidden /> Voltar para o site</a>
      <h1>{POLICIES[page]}</h1>
      <p className="policy-date">Atualizada em {UPDATED}</p>
      {BODY[page]}
      {(page === 'privacidade' || page === 'cookies') && (
        <button type="button" className="btn ghost" onClick={forgetDevice}><Trash2 size={18} aria-hidden /> Apagar meus dados deste aparelho</button>
      )}
      <nav className="policy-nav" aria-label="Outras políticas">
        {(Object.keys(POLICIES) as PolicyKey[]).filter((k) => k !== page).map((k) => <a key={k} href={`#${k}`}>{POLICIES[k]}</a>)}
      </nav>
    </article>
  );
}
