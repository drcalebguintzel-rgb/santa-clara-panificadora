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
} as const;
export type PolicyKey = keyof typeof POLICIES;
export const isPolicy = (h: string): h is PolicyKey => h in POLICIES;

const UPDATED = '7 de dezembro de 2026';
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
  privacidade: <>
    <p>Esta política explica quais dados o site da {EMPRESA.nome} usa, por quê, e como você controla isso. Ela segue a Lei Geral de Proteção de Dados (Lei 13.709/2018).</p>
    <h2>Quem é responsável</h2>
    <p>{who}. Contato para assuntos de dados: <a href={`mailto:${EMPRESA.email}`}>{EMPRESA.email}</a> ou {EMPRESA.tel}.</p>
    <h2>O que o site guarda</h2>
    <p>O site não tem cadastro, login nem banco de dados. Guardamos só no seu próprio aparelho (no navegador): os itens do carrinho, os dados que você digitou no pedido (nome, forma de entrega, endereço, pagamento e observações) e se você já viu o aviso de privacidade. Isso serve para o carrinho não sumir se você fechar a página. Nada disso chega até nós pelo site.</p>
    <h2>Quando seus dados chegam até nós</h2>
    <p>Só quando você toca em "Enviar pelo WhatsApp". Aí o pedido abre no seu WhatsApp e você decide se envia. A partir do envio, a conversa segue as regras do WhatsApp (Meta). Usamos esses dados apenas para preparar e entregar o seu pedido, com base na execução do pedido que você fez (art. 7º, V, da LGPD).</p>
    <h2>Pedimos só o necessário</h2>
    <p>Nome para chamar você; endereço e bairro só se escolher entrega; data só para encomendas; forma de pagamento e troco para separar o pedido. Não pedimos CPF, e-mail nem dados de cartão.</p>
    <h2>Serviços de terceiros</h2>
    <ul>
      <li><b>Google Fonts</b>: entrega as fontes do site; o Google recebe o endereço IP do seu aparelho.</li>
      <li><b>Google Maps</b>: o mapa só carrega se você tocar em "Mostrar mapa". Daí o Google pode usar cookies próprios.</li>
      <li><b>WhatsApp</b>: recebe o pedido que você decidir enviar.</li>
    </ul>
    <p>Não usamos ferramentas de anúncio, rastreamento ou estatística.</p>
    <h2>Crianças</h2>
    <p>O site não é feito para coletar dados de crianças. Pedidos devem ser feitos por um adulto responsável.</p>
    <h2>Seus direitos</h2>
    <p>Você pode pedir acesso, correção ou exclusão dos dados de um pedido pelo nosso WhatsApp ou e-mail. Para apagar o que está salvo neste aparelho, use o botão abaixo. Não enviamos e-mail de propaganda; se um dia enviarmos, terá link para sair da lista.</p>
  </>,
  termos: <>
    <p>Ao usar este site você concorda com estes termos.</p>
    <h2>O que o site faz</h2>
    <p>Mostra nossos produtos e ajuda você a montar um pedido que é enviado pelo WhatsApp. O pedido só vale depois que confirmarmos a disponibilidade, o valor final e o horário pela conversa.</p>
    <h2>Preços e disponibilidade</h2>
    <p>Os preços do site são estimativas e podem mudar sem aviso. Itens podem acabar no dia. Se faltar algum item, avisamos antes de confirmar. A taxa de entrega, quando houver, é informada no WhatsApp antes da confirmação: não existe cobrança escondida.</p>
    <h2>Fotos</h2>
    <p>Algumas fotos são ilustrativas (créditos no rodapé). O produto pode variar na aparência.</p>
    <h2>Contato</h2>
    <p>{who}. {EMPRESA.tel} · {EMPRESA.email}.</p>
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
