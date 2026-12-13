// Nzila: grava inscrições numa Google Sheet e envia o email de confirmação.
// Cola este ficheiro em Extensões > Apps Script, dentro de uma Google Sheet.

const FOLHA = 'Inscricoes';
const CONSENTIMENTO = 'Autorizo a Nzila a guardar o meu email para o aviso de lançamento.';

function doPost(e) {
  try {
    const dados = JSON.parse(e.postData.contents);
    const email = String(dados.email || '').replace(/\s+/g, '').toLowerCase();
    const valido = /^[a-z0-9][a-z0-9._%+-]*@[a-z0-9.-]+\.[a-z]{2,}$/.test(email);

    // Validação no servidor. "website" é o campo anti-robô: tem de vir vazio.
    if (dados.website || dados.consent !== true || email.length > 254 || !valido) {
      return responder({ ok: false });
    }

    const folha = obterFolha();
    let linha;
    const tranca = LockService.getScriptLock();
    tranca.waitLock(10000); // evita linhas duplicadas em pedidos simultâneos
    try {
      const existente = folha.getRange('A:A').createTextFinder(email).matchEntireCell(true).findNext();
      if (existente) {
        linha = existente.getRow();
      } else {
        folha.appendRow([email, new Date(), CONSENTIMENTO, 'pendente']);
        linha = folha.getLastRow();
      }
      SpreadsheetApp.flush();
    } finally {
      tranca.releaseLock();
    }

    const haQuota = MailApp.getRemainingDailyQuota() > 0;
    const estado = folha.getRange(linha, 4);
    if (haQuota && estado.getValue() !== 'enviado') {
      try {
        enviarEmail(email);
        estado.setValue('enviado');
      } catch (erro) {
        estado.setValue('falhou');
        console.error(erro);
      }
    }

    // A resposta não revela se o email já estava inscrito.
    return responder({ ok: true, emailSent: haQuota });
  } catch (erro) {
    console.error(erro);
    return responder({ ok: false });
  }
}

function enviarEmail(para) {
  MailApp.sendEmail({
    to: para,
    name: 'Nzila',
    subject: 'Estás na lista da Nzila ⛽',
    body:
      'Depósito atestado!\n\n' +
      'Guardámos o teu email. Vamos avisar-te quando a Nzila for lançada: ' +
      'todos os postos de Angola, preços e rotas num só mapa.\n\n' +
      'Se não foste tu, ou queres sair da lista, responde a este email.',
    htmlBody:
      '<div style="background:#07190f;padding:32px 16px;font-family:Arial,sans-serif;text-align:center">' +
      '<div style="max-width:480px;margin:0 auto;color:#f3f1e6">' +
      '<h2 style="letter-spacing:4px;margin:0 0 24px">NZILA</h2>' +
      '<div style="background:#c1bf7d;color:#143d2e;border-radius:8px;padding:24px">' +
      '<div style="font-size:40px">⛽</div>' +
      '<h1 style="font-family:Georgia,serif;margin:8px 0">Depósito atestado!</h1>' +
      '<p style="margin:0">Guardámos o teu email. Vamos avisar-te quando a Nzila for lançada.</p></div>' +
      '<p style="color:#b5c4ba">Todos os postos de Angola, preços e rotas num só mapa.</p>' +
      '<p style="color:#b5c4ba;font-size:12px">Se não foste tu, ou queres sair da lista, responde a este email.</p>' +
      '</div></div>',
  });
}

function obterFolha() {
  const livro = SpreadsheetApp.getActiveSpreadsheet();
  let folha = livro.getSheetByName(FOLHA);
  if (!folha) {
    folha = livro.insertSheet(FOLHA);
    folha.appendRow(['email', 'data', 'consentimento', 'estado do email']);
  }
  return folha;
}

function responder(objeto) {
  return ContentService.createTextOutput(JSON.stringify(objeto)).setMimeType(ContentService.MimeType.JSON);
}

// Executa isto uma vez no editor: pede as autorizações e envia-te um email de teste.
function testar() {
  obterFolha();
  enviarEmail(Session.getEffectiveUser().getEmail());
}
