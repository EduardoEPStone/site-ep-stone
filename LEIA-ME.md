# Site EP Stone · protótipo v1

Site estático (HTML, CSS e JavaScript puro). Não precisa de servidor nem de build.

## Estrutura
- `index.html` – página única: início, linhas, simulador 3D, materiais, profissionais, Instagram, dúvidas, contato.
- `js/data.js` – **catálogo de pedras e telefones**. Para incluir ou trocar uma pedra, edite aqui.
- `img/pedras/<id>.jpg` – foto da chapa (proporção ~2:1). Troque pelo arquivo real com o mesmo nome e mude `foto: true`.
- Fotos atuais (21/12/2026): vêm da pasta Fotos-Materiais do Eduardo, otimizadas para web. **Não rode `gerar-texturas.py` sem passar nomes**: ele sobrescreve as fotos com texturas procedurais.
- `js/sim3d.js` – simulador 3D (three.js, incluído em `vendor/`, sem CDN).
- `js/app.js` – catálogo, filtros, WhatsApp, formulário e eventos de monitoramento (`window.dataLayer`).

## Colocar no ar (grátis)
1. Crie conta no Cloudflare Pages (ou Netlify) e arraste esta pasta.
2. Aponte o domínio (ex.: epstone.com.br) nas configurações de DNS.
3. Cole o snippet do Google Tag Manager no `<head>` do `index.html` (há um comentário marcando o lugar).

## Testar no computador
`python3 -m http.server` dentro desta pasta e abra http://localhost:8000 (o 3D não abre direto pelo arquivo).

## Formulário de orçamento
Ao enviar, abre o WhatsApp do Comercial 2 e manda os dados por e-mail pelo Google Apps Script. Código e passo a passo em `integracoes/formulario-email.gs`; a URL do script fica em `js/data.js` (`formulario`). Se ela estiver vazia, só o WhatsApp abre.

Ao mudar `site.css`, `data.js` ou `app.js`, troque o `?v=` deles no `index.html`: o navegador guarda esses arquivos por 4 horas.
