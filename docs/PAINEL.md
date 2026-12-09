# Painel do dono: como funciona e como ligar

O painel fica em **`/admin/`** (hoje: https://santaclarapanificadora.github.io/admin/). Nele o dono entra com e-mail e senha e:

- cria, edita e exclui produtos (nome, descrição, preço, unidade, categoria, etiqueta, foto);
- marca um item como **esgotado hoje** sem apagar (no site aparece "Esgotado hoje" e não entra no carrinho);
- muda a ordem dos produtos;
- vê a prévia de como o item fica no cardápio antes de salvar.

## Quem consegue entrar

| Situação | O que acontece no /admin/ |
|---|---|
| Site publicado, banco **não** ligado (hoje) | "Painel fechado". Não há campo de login: ninguém entra. |
| Site publicado, banco ligado | Tela de login. Só entra conta criada pelo dono no Supabase **e** que esteja na tabela `admins`. |
| No seu computador (`npm run dev`), sem banco | Modo demonstração com perfil fictício (`dono@exemplo.com` / `demo1234`). Mudanças ficam só naquele navegador. Esse login **não existe** no site publicado. |

Esconder o endereço não é proteção. A proteção é do banco: as regras (Row Level Security em [`supabase/schema.sql`](../supabase/schema.sql)) recusam qualquer gravação de quem não é admin, mesmo que alguém abra o `/admin/` ou mexa no código do navegador. O cadastro público fica desligado, então ninguém cria conta sozinho. O próprio Supabase limita tentativas de login.

## Ligar o banco (uns 20 minutos, uma vez, grátis)

1. Crie uma conta em [supabase.com](https://supabase.com) e um projeto (`santa-clara`, região **South America (São Paulo)**).
2. **SQL Editor → New query**: cole todo o [`supabase/schema.sql`](../supabase/schema.sql) e clique em **Run**. Cria a tabela com os 28 produtos atuais, a pasta de fotos e as regras.
3. **Authentication → Sign In / Providers → Email**: deixe ligado, mas **desligue "Allow new users to sign up"**.
4. **Authentication → Users → Add user**: e-mail do dono + senha forte (12+ caracteres), marque **Auto Confirm User**.
5. No SQL Editor, autorize esse e-mail (em minúsculas):
   ```sql
   insert into public.admins (email) values ('email-do-dono@exemplo.com') on conflict do nothing;
   ```
6. **Project Settings → API**: copie **Project URL** e a chave **anon public**.
7. No GitHub do site (**Settings → Secrets and variables → Actions → New repository secret**), crie:
   - `VITE_SUPABASE_URL` = Project URL
   - `VITE_SUPABASE_ANON_KEY` = chave anon public
8. Faça qualquer push (ou rode o workflow de novo). O site passa a ler o cardápio do banco e o `/admin/` mostra o login.

Para testar no computador: copie `.env.example` para `.env`, preencha as duas variáveis e rode `npm run dev`.

## Segurança, uma linha cada

- A chave **anon** pode ficar pública: ela só deixa ler o cardápio.
- **Nunca** coloque a chave `service_role` no site, no `.env` nem nos secrets do GitHub.
- O `.env` está no `.gitignore`.
- Cada alteração fica registrada com data e e-mail de quem fez (`updated_at`, `updated_by`).
- Tirar acesso de alguém: apague a linha do e-mail na tabela `admins` (Table Editor) e, se quiser, o usuário em Authentication → Users.

## Se algo der errado

| Sintoma | Causa provável |
|---|---|
| "Painel fechado" depois de ligar | Faltam os secrets no GitHub, ou o build não rodou de novo |
| "Conta sem acesso" | O e-mail não está na tabela `admins` (ou foi cadastrado com maiúscula) |
| "E-mail ou senha errados" | Confira o usuário em Authentication → Users |
| "Muitas tentativas" | Limite de login do Supabase: espere alguns minutos |
| Site mostra o cardápio antigo | O banco está fora do ar ou o projeto foi pausado (plano grátis pausa após 7 dias sem acesso): o site usa o cardápio do código até voltar |
