/**
 * EP Stone: recebe o formulário "Peça seu orçamento" do site e manda por e-mail.
 * Roda no Google Apps Script (script.google.com) da conta que vai receber os pedidos.
 *
 * Implantar > Nova implantação > App da Web
 *   Executar como: Eu
 *   Quem pode acessar: Qualquer pessoa
 * A URL gerada (termina em /exec) vai em js/data.js, no campo "formulario".
 */

// Vazio = envia para a própria conta que implantou o script. Para outros, separe por vírgula.
const DESTINO = '';

const CAMPOS = [
  ['nome', 'Nome', 120],
  ['telefone', 'WhatsApp', 30],
  ['perfil', 'Perfil', 60],
  ['pedra', 'Pedra de interesse', 80],
  ['uso', 'Onde vai usar', 300],
  ['msg', 'Mensagem', 3000]
];

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.site) return resposta({ ok: true }); // campo invisível: só robô preenche

    const p = {};
    CAMPOS.forEach(([id, , max]) => { p[id] = String(d[id] || '').trim().slice(0, max); });
    const fone = p.telefone.replace(/\D/g, '');
    if (!p.nome || fone.length < 10) return resposta({ ok: false, erro: 'dados' });

    const linhas = CAMPOS.filter(([id]) => p[id]).map(([id, rotulo]) => rotulo + ': ' + p[id]);
    const wa = 'https://wa.me/' + (fone.length <= 11 ? '55' + fone : fone);
    MailApp.sendEmail({
      to: DESTINO || Session.getEffectiveUser().getEmail(),
      subject: ('Pedido de orçamento pelo site: ' + p.nome + ' · ' + p.pedra).replace(/[\r\n]+/g, ' '),
      body: linhas.join('\n') + '\n\nChamar o cliente no WhatsApp: ' + wa,
      name: 'Site EP Stone'
    });
    return resposta({ ok: true });
  } catch (err) {
    console.error(err);
    return resposta({ ok: false, erro: 'envio' });
  }
}

function resposta(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Rode esta função uma vez no editor para autorizar o envio e receber um pedido de teste.
function testar() {
  const r = doPost({ postData: { contents: JSON.stringify({
    nome: 'Teste do site', telefone: '(28) 90000-0000', perfil: 'Cliente final',
    pedra: 'Branco Dallas', uso: 'Bancada', msg: 'Pedido de teste, pode ignorar.'
  }) } });
  console.log(r.getContent());
}
