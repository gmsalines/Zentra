const SUPA = 'https://raboikyezplxhxxropvf.supabase.co';
function H() { const k = process.env.SUPABASE_SERVICE_KEY; return { apikey: k, Authorization: 'Bearer ' + k, 'Content-Type': 'application/json' }; }
function reply(res, msg) {
  const safe = String(msg).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  res.setHeader('Content-Type', 'text/xml');
  res.status(200).send('<?xml version="1.0" encoding="UTF-8"?><Response><Message>' + safe + '</Message></Response>');
}
function empty(res) { res.setHeader('Content-Type', 'text/xml'); res.status(200).send('<?xml version="1.0" encoding="UTF-8"?><Response></Response>'); }

// ===== Idiomas (pt / es) =====
const T = {
  pt: {
    notLinked: 'Seu WhatsApp ainda não está conectado a nenhuma conta Zentra.\n\nAbra o app Zentra → ⚙️ (engrenagem) → Conectar WhatsApp, gere um código e me mande aqui.',
    codeInvalid: 'Código inválido ou expirado. Gere um novo código no app Zentra (⚙️ → Conectar WhatsApp).',
    linkFail: 'Não consegui conectar seu WhatsApp agora. Tente de novo em instantes.',
    linked: '✅ WhatsApp conectado à sua conta Zentra! Agora é só mandar áudio ou texto pra registrar tarefas, gastos, compras, treinos...\n\nPara trocar o idioma, escreva "español" ou "português".',
    langSet: '✅ Pronto! Vou responder em português.',
    noUnderstand: 'Não consegui entender. Manda de novo?',
    error: 'Erro ao processar: ',
    task: 'Tarefa', gasto: 'Gasto', treino: 'Treino registrado', peso: 'Peso', sono: 'Sono', compra: 'Lista de compras',
    billNew: 'Conta a pagar', billPaid: 'Conta paga', askBill: 'Qual conta você quer pagar?',
    billNotFound: (x) => 'Não achei uma conta chamada "' + x + '" em Contas. Criei um lembrete em tarefas.',
    taskNotFound: (x) => 'Não encontrei tarefa com "' + x + '"',
    askEdit: (x) => 'Qual é o texto correto para "' + x + '"?',
    hac: { nac: 'Nascimento', compra: 'Compra', venta: 'Venda', muerte: 'Morte', sanidad: 'Vacina/remédio', pesada: 'Pesagem', recuento: 'Contagem', cambio: 'Mudança de categoria' }, kgProm: 'kg em média', proxDose: 'próxima dose',
    ingreso: 'Entrada', persona: { pague_por: 'Você pagou por', pago_por_mi: 'Pagou por você:', me_devolvio: 'Te devolveu:', le_devolvi: 'Você devolveu a' },
    corrected: 'Corrigido', removed: 'Removida', items: 'itens', audio: 'áudio', pay: 'Pagar',
    cats: { brinta: 'trabalho', cliente: 'cliente', pessoal: 'pessoal', estudo: 'estudo' },
    langName: 'portugues'
  },
  es: {
    notLinked: 'Tu WhatsApp todavía no está conectado a ninguna cuenta de Zentra.\n\nAbrí la app Zentra → ⚙️ (engranaje) → Conectar WhatsApp, generá un código y mandámelo acá.',
    codeInvalid: 'Código inválido o vencido. Generá un código nuevo en la app Zentra (⚙️ → Conectar WhatsApp).',
    linkFail: 'No pude conectar tu WhatsApp ahora. Probá de nuevo en un rato.',
    linked: '✅ ¡WhatsApp conectado a tu cuenta de Zentra! Ya podés mandar audios o textos para registrar tareas, gastos, compras, entrenamientos...\n\nPara cambiar el idioma, escribí "español" o "português".',
    langSet: '✅ ¡Listo! Te voy a responder en español.',
    noUnderstand: 'No te entendí. ¿Me lo mandás de nuevo?',
    error: 'Error al procesar: ',
    task: 'Tarea', gasto: 'Gasto', treino: 'Entrenamiento registrado', peso: 'Peso', sono: 'Sueño', compra: 'Lista de compras',
    billNew: 'Cuenta por pagar', billPaid: 'Cuenta pagada', askBill: '¿Qué cuenta querés pagar?',
    billNotFound: (x) => 'No encontré una cuenta llamada "' + x + '" en Cuentas. Te creé un recordatorio en tareas.',
    taskNotFound: (x) => 'No encontré ninguna tarea con "' + x + '"',
    askEdit: (x) => '¿Cuál es el texto correcto para "' + x + '"?',
    hac: { nac: 'Nacimiento', compra: 'Compra', venta: 'Venta', muerte: 'Muerte', sanidad: 'Vacuna/remedio', pesada: 'Pesada', recuento: 'Recuento', cambio: 'Cambio de categoría' }, kgProm: 'kg promedio', proxDose: 'próxima dosis',
    ingreso: 'Ingreso', persona: { pague_por: 'Pagaste por', pago_por_mi: 'Pagó por vos:', me_devolvio: 'Te devolvió:', le_devolvi: 'Le devolviste a' },
    corrected: 'Corregido', removed: 'Eliminada', items: 'ítems', audio: 'audio', pay: 'Pagar',
    cats: { brinta: 'trabajo', cliente: 'cliente', pessoal: 'personal', estudo: 'estudio' },
    langName: 'espanhol (rioplatense, usando "vos")'
  }
};
const NOT_LINKED_BOTH = T.es.notLinked + '\n\n— — —\n\n' + T.pt.notLinked;

// Detecta idioma pelo texto quando a pessoa ainda não escolheu (heurística simples).
function detectLang(text) {
  const t = ' ' + String(text || '').toLowerCase() + ' ';
  let es = 0, pt = 0;
  if (/[ñ¿¡]/.test(t)) es += 3;
  if (/[ãõç]/.test(t)) pt += 3;
  ['gasté', 'compré', 'pagué', 'entrené', ' hoy ', 'mañana', ' el ', ' los ', ' las ', ' una ', ' y ', ' pesos ', ' súper', ' para el ', ' qué ', 'cuánto', ' tengo ', ' necesito ', ' reunión', 'viernes', 'sábado', 'miércoles', 'jueves'].forEach(w => { if (t.includes(w)) es++; });
  ['gastei', 'comprei', 'paguei', 'treinei', ' hoje ', 'amanhã', ' o ', ' os ', ' uma ', ' e ', ' reais ', ' com ', ' pra ', ' você', ' quanto ', ' tenho ', ' preciso ', ' reunião', 'sexta', 'sábado', 'quarta', 'quinta', ' não '].forEach(w => { if (t.includes(w)) pt++; });
  return es > pt ? 'es' : 'pt';
}
// Comando explícito de idioma: "español", "idioma español", "português", "portugues"...
function langCommand(text) {
  const t = String(text || '').toLowerCase().trim().replace(/[.!]/g, '');
  if (/^(idioma |língua |lingua |language )?(español|espanol|espanhol|spanish|castellano)$/.test(t)) return 'es';
  if (/^(idioma |língua |lingua |language )?(português|portugues|portuguese|portugués)$/.test(t)) return 'pt';
  return null;
}

async function insert(table, row, uid) {
  row.user_id = uid;
  const r = await fetch(SUPA + '/rest/v1/' + table, { method: 'POST', headers: Object.assign(H(), { Prefer: 'return=minimal' }), body: JSON.stringify(row) });
  if (!r.ok) { const t = await r.text(); throw new Error('DB ' + r.status + ': ' + t.slice(0, 120)); }
}
async function alreadyProcessed(sid) {
  if (!sid) return false;
  try { const r = await fetch(SUPA + '/rest/v1/wa_processed', { method: 'POST', headers: Object.assign(H(), { Prefer: 'return=minimal' }), body: JSON.stringify({ message_sid: sid }) }); return r.status === 409; } catch (e) { return false; }
}
function normCat(raw) {
  const v = ['brinta', 'cliente', 'pessoal', 'estudo'];
  let c = String(raw || 'pessoal').toLowerCase().trim();
  if (v.includes(c)) return c;
  const m = { trabalho: 'brinta', trabajo: 'brinta', work: 'brinta', empresa: 'brinta', produto: 'brinta', clientes: 'cliente', compras: 'pessoal', mercado: 'pessoal', casa: 'pessoal', familia: 'pessoal', saude: 'pessoal', salud: 'pessoal', personal: 'pessoal', vida: 'pessoal', estudos: 'estudo', estudio: 'estudo', estudar: 'estudo', estudiar: 'estudo', faculdade: 'estudo', facultad: 'estudo', curso: 'estudo' };
  return m[c] || 'pessoal';
}

// ===== Multiusuário: resolve o numero de WhatsApp remetente para um usuário do Zentra =====
async function resolveLink(fromPhone) {
  if (!fromPhone) return null;
  const r = await fetch(SUPA + '/rest/v1/whatsapp_links?phone=eq.' + encodeURIComponent(fromPhone) + '&select=user_id,lang', { headers: H() });
  if (!r.ok) return null;
  const rows = await r.json();
  return (Array.isArray(rows) && rows[0] && rows[0].user_id) ? rows[0] : null;
}
async function setLinkLang(fromPhone, lang) {
  await fetch(SUPA + '/rest/v1/whatsapp_links?phone=eq.' + encodeURIComponent(fromPhone), { method: 'PATCH', headers: Object.assign(H(), { Prefer: 'return=minimal' }), body: JSON.stringify({ lang: lang }) });
}

// Tenta tratar a mensagem como um código de vínculo (6 dígitos gerado no app).
// Retorna true se a mensagem era um código (vinculado ou não) e já respondeu.
async function tryLinkCode(res, fromPhone, text) {
  const code = String(text || '').trim();
  if (!/^\d{6}$/.test(code)) return false;
  const r = await fetch(SUPA + '/rest/v1/whatsapp_link_codes?code=eq.' + code + '&expires_at=gt.' + new Date().toISOString() + '&select=user_id,code,lang', { headers: H() });
  const rows = await r.json().catch(() => []);
  if (!Array.isArray(rows) || !rows[0]) {
    reply(res, T.es.codeInvalid + '\n\n' + T.pt.codeInvalid);
    return true;
  }
  const uid = rows[0].user_id;
  const lang = rows[0].lang === 'es' || rows[0].lang === 'pt' ? rows[0].lang : null;
  const L = T[lang || 'pt'];
  const link = await fetch(SUPA + '/rest/v1/whatsapp_links?on_conflict=phone', { method: 'POST', headers: Object.assign(H(), { Prefer: 'return=minimal,resolution=merge-duplicates' }), body: JSON.stringify({ user_id: uid, phone: fromPhone, lang: lang }) });
  if (!link.ok) { reply(res, L.linkFail); return true; }
  await fetch(SUPA + '/rest/v1/whatsapp_link_codes?code=eq.' + code, { method: 'DELETE', headers: H() });
  reply(res, L.linked);
  return true;
}

async function findBest(rows, textField, findText) {
  if (!Array.isArray(rows) || !rows.length) return null;
  const fl = String(findText || '').toLowerCase().trim();
  const words = fl.split(/\s+/).filter(w => w.length > 2);
  let best = null, bestScore = -1;
  for (const row of rows) {
    const tl = String(row[textField] || '').toLowerCase();
    let score = 0;
    for (const w of words) { if (tl.includes(w)) score++; }
    if (fl && tl.includes(fl)) score += 5;
    if (score > bestScore) { bestScore = score; best = row; }
  }
  return bestScore > 0 ? best : null;
}
async function findTask(uid, findText) {
  const r = await fetch(SUPA + '/rest/v1/tasks?user_id=eq.' + uid + '&done=eq.false&select=id,text,cat', { headers: H() });
  return findBest(await r.json(), 'text', findText);
}
async function findBill(uid, findText) {
  const r = await fetch(SUPA + '/rest/v1/bills?user_id=eq.' + uid + '&paid=eq.false&select=id,name,val,cur', { headers: H() });
  return findBest(await r.json(), 'name', findText);
}
// Tarjetas y cuentas que cada persona cargó en Finanzas (en su perfil).
async function getPerfil(uid) {
  try {
    const r = await fetch(SUPA + '/auth/v1/admin/users/' + uid, { headers: H() });
    const u = r.ok ? await r.json() : {};
    const a = (u && u.user_metadata && u.user_metadata.aldia) || {};
    return {
      medios: Array.isArray(a.medios) ? a.medios.map(x => String(x.nome || '')).filter(Boolean) : [],
      anim: Array.isArray(a.anim) && a.anim.length ? a.anim.map(String) : null
    };
  } catch (e) { return { medios: [], anim: null }; }
}
const ANIM_BASE = { es: ['Vacas', 'Vaquillonas', 'Terneros', 'Terneras', 'Novillos', 'Toros'], pt: ['Vacas', 'Novilhas', 'Bezerros', 'Bezerras', 'Novilhos', 'Touros'] };
const TIPOS_HAC = ['nac', 'compra', 'venta', 'muerte', 'sanidad', 'pesada', 'recuento', 'cambio'];
async function insertRet(table, row, uid) {
  row.user_id = uid;
  const r = await fetch(SUPA + '/rest/v1/' + table, { method: 'POST', headers: Object.assign(H(), { Prefer: 'return=representation' }), body: JSON.stringify(row) });
  if (!r.ok) { const t = await r.text(); throw new Error('DB ' + r.status + ': ' + t.slice(0, 120)); }
  const j = await r.json(); return Array.isArray(j) ? j[0] : j;
}
// Ganado: elige la categoría de la persona que más se parece a lo que dijo.
function catAnimal(raw, anim) {
  const v = String(raw || '').toLowerCase().trim();
  if (!v) return null;
  const exact = anim.find(c => c.toLowerCase() === v);
  if (exact) return exact;
  const part = anim.find(c => c.toLowerCase().startsWith(v.slice(0, 5)) || v.startsWith(c.toLowerCase().slice(0, 5)));
  return part || String(raw).trim().slice(0, 40);
}
async function getGrupos(uid) {
  try {
    const r = await fetch(SUPA + '/rest/v1/grupos?user_id=eq.' + uid + '&select=clave,nome,cor', { headers: H() });
    const rows = r.ok ? await r.json() : [];
    const base = { pessoal: 'Personal', brinta: 'Trabajo', cliente: 'Clientes', estudo: 'Estudio' };
    const m = new Map(Object.entries(base).map(([clave, nome]) => [clave, { clave, nome }]));
    (Array.isArray(rows) ? rows : []).forEach(g => m.set(g.clave, g));
    return [...m.values()].filter(g => g.cor !== '__oculto');
  } catch (e) { return []; }
}
// Acepta el nombre de un grupo propio de la persona (Al día) o una categoría de las de siempre.
function catDeGrupo(raw, grupos) {
  const v = String(raw || '').toLowerCase().trim();
  const g = (grupos || []).find(x => x.clave.toLowerCase() === v || String(x.nome).toLowerCase() === v);
  return g ? g.clave : normCat(raw);
}
const TIPOS_PERSONA = ['pague_por', 'pago_por_mi', 'me_devolvio', 'le_devolvi'];
async function execAction(p, uid, L, grupos, anim) {
  const today = new Date().toISOString().slice(0, 10);
  if (p.action === 'add_task') {
    const cat = catDeGrupo(p.cat, grupos);
    const row = { text: p.text, cat: cat, prio: p.prio || 'media', due: p.due || null, done: false, imp: p.prio === 'alta' };
    if (/^\d{2}:\d{2}$/.test(p.hora || '')) row.hora = p.hora;
    if (['dia', 'semana', 'mes'].includes(p.repite)) row.repite = p.repite;
    await insert('tasks', row, uid);
    const gn = (grupos || []).find(g => g.clave === cat);
    return L.task + ' (' + (gn ? gn.nome : (L.cats[cat] || cat)) + '): ' + p.text + (row.hora ? ' ' + row.hora : '');
  }
  if (p.action === 'add_gasto') {
    await insert('gastos', { descricao: p.descricao, val: p.val, cur: p.cur || 'BRL', cat: p.cat || 'Outro', banco: p.banco || null, data: p.data || today }, uid);
    return L.gasto + ': ' + p.descricao + ' ' + p.val + ' ' + (p.cur || 'BRL');
  }
  if (p.action === 'add_ingreso') {
    if (!(Number(p.val) > 0)) return null;
    await insert('ingresos', { desc: p.desc || 'Ingreso', val: Number(p.val), cur: p.cur || 'BRL', cat: p.cat || 'Otros', data: p.data || today }, uid);
    return L.ingreso + ': ' + (p.desc || '') + ' ' + p.val + ' ' + (p.cur || 'BRL');
  }
  if (p.action === 'add_persona') {
    if (!p.persona || !(Number(p.val) > 0) || !TIPOS_PERSONA.includes(p.tipo)) return null;
    await insert('cuentas_personas', { persona: String(p.persona).slice(0, 60), tipo: p.tipo, val: Number(p.val), cur: p.cur || 'BRL', nota: p.nota || null, data: p.data || today }, uid);
    return L.persona[p.tipo] + ' ' + p.persona + ': ' + p.val + ' ' + (p.cur || 'BRL') + (p.nota ? ' (' + p.nota + ')' : '');
  }
  if (p.action === 'add_hacienda') {
    const tipo = String(p.tipo || '');
    const cant = Math.round(Number(p.cant));
    if (!TIPOS_HAC.includes(tipo) || !(cant >= 0) || (tipo !== 'recuento' && !(cant > 0))) return null;
    const cat = catAnimal(p.cat, anim || ANIM_BASE.es);
    if (!cat) return null;
    const data = /^\d{4}-\d{2}-\d{2}$/.test(p.data || '') ? p.data : today;
    const row = { tipo, cat, cant, fecha: data, nota: p.nota ? String(p.nota).slice(0, 200) : null };
    if (tipo === 'cambio') { const c2 = catAnimal(p.cat2, anim || ANIM_BASE.es); if (!c2 || c2 === cat) return null; row.cat2 = c2; }
    if (tipo === 'muerte' && p.causa) row.causa = String(p.causa).slice(0, 40);
    if (tipo === 'sanidad') { row.prod = String(p.prod || '').slice(0, 80) || null; if (/^\d{4}-\d{2}-\d{2}$/.test(p.prox || '')) row.prox = p.prox; }
    if (tipo === 'pesada') { const kp = Number(p.kg_prom); if (!(kp > 0)) return null; row.kg_prom = kp; }
    if (tipo === 'venta' || tipo === 'compra') { if (p.persona) row.persona = String(p.persona).slice(0, 60); if (Number(p.kg) > 0) row.kg = Number(p.kg); }
    const total = Number(p.total);
    if (total > 0 && ['venta', 'compra', 'sanidad'].includes(tipo)) {
      row.total = total; row.cur = p.cur || 'USD';
      const desc = tipo === 'sanidad' ? (row.prod || L.hac.sanidad) + ' (' + cat + ')' : L.hac[tipo] + ' ' + cant + ' ' + cat + (row.persona ? ', ' + row.persona : '');
      if (tipo === 'venta') { const g = await insertRet('ingresos', { desc, val: total, cur: row.cur, cat: L === T.pt ? 'Venda de gado' : 'Venta de ganado', data }, uid); row.ingreso_id = g && g.id || null; }
      else { const g = await insertRet('gastos', { descricao: desc, val: total, cur: row.cur, cat: tipo === 'compra' ? (L === T.pt ? 'Gado' : 'Hacienda') : (L === T.pt ? 'Veterinária' : 'Veterinaria'), data }, uid); row.gasto_id = g && g.id || null; }
    }
    await insert('hacienda', row, uid);
    let msg = L.hac[tipo] + ': ' + (tipo === 'cambio' ? cant + ' ' + cat + ' → ' + row.cat2 : tipo === 'pesada' ? cant + ' ' + cat + ', ' + row.kg_prom + ' ' + L.kgProm : cant + ' ' + cat);
    if (row.prod) msg += ' (' + row.prod + ')';
    if (row.total) msg += ' ' + row.total + ' ' + row.cur;
    if (row.prox) msg += ', ' + L.proxDose + ' ' + row.prox;
    return msg;
  }
  if (p.action === 'add_treino') {
    const notasParts = [];
    if (p.min) notasParts.push(p.min + 'min');
    if (p.cal) notasParts.push(p.cal + 'cal');
    await insert('registros', { tipo: 'academia', valor: p.tipo || 'musculacao', notas: notasParts.join(', '), data: p.data || today }, uid);
    return L.treino + (p.data && p.data !== today ? ' (' + p.data + ')' : '');
  }
  if (p.action === 'add_peso') {
    await insert('registros', { tipo: 'peso', valor: String(p.valor), data: p.data || today }, uid);
    return L.peso + ': ' + p.valor + ' kg';
  }
  if (p.action === 'add_sono') {
    const h = Number(String(p.horas).replace(',', '.'));
    if (!(h > 0 && h < 24)) return null;
    await insert('registros', { tipo: 'sono', valor: String(h), data: p.data || today }, uid);
    return L.sono + ': ' + h + ' h';
  }
  if (p.action === 'add_compra') {
    if (!p.nome) return null;
    await insert('compras', { nome: p.nome, qtd: p.qtd || 1, preco: p.preco || null, done: false }, uid);
    return L.compra + ': ' + p.nome + (p.qtd && p.qtd > 1 ? ' (x' + p.qtd + ')' : '');
  }
  if (p.action === 'add_conta') {
    if (!p.name) return null;
    await insert('bills', { name: p.name, val: Number(p.val) || 0, cur: p.cur || 'BRL', due: p.due || null, paid: false }, uid);
    return L.billNew + ': ' + p.name + ' ' + (p.cur || 'BRL') + ' ' + (p.val || '');
  }
  if (p.action === 'pay_bill') {
    if (!p.find) return L.askBill;
    const bill = await findBill(uid, p.find);
    if (!bill) {
      await insert('tasks', { text: L.pay + ': ' + p.find, cat: 'pessoal', prio: 'media', due: null, done: false }, uid);
      return L.billNotFound(p.find);
    }
    await fetch(SUPA + '/rest/v1/bills?id=eq.' + bill.id + '&user_id=eq.' + uid, { method: 'PATCH', headers: Object.assign(H(), { Prefer: 'return=minimal' }), body: JSON.stringify({ paid: true, paid_at: new Date().toISOString() }) });
    return L.billPaid + ': ' + bill.name + ' ' + (bill.cur || 'BRL') + ' ' + bill.val;
  }
  if (p.action === 'edit_task') {
    const task = await findTask(uid, p.find);
    if (!task) return L.taskNotFound(p.find);
    const updates = {};
    if (p.new_text) updates.text = p.new_text;
    if (p.new_cat) updates.cat = normCat(p.new_cat);
    if (!Object.keys(updates).length) return L.askEdit(task.text);
    await fetch(SUPA + '/rest/v1/tasks?id=eq.' + task.id + '&user_id=eq.' + uid, { method: 'PATCH', headers: Object.assign(H(), { Prefer: 'return=minimal' }), body: JSON.stringify(updates) });
    return L.corrected + ': "' + task.text + '" → "' + (p.new_text || task.text) + '"';
  }
  if (p.action === 'delete_task') {
    const task = await findTask(uid, p.find);
    if (!task) return L.taskNotFound(p.find);
    await fetch(SUPA + '/rest/v1/tasks?id=eq.' + task.id + '&user_id=eq.' + uid, { method: 'DELETE', headers: H() });
    return L.removed + ': "' + task.text + '"';
  }
  return null;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') { res.status(200).send('Zentra WhatsApp webhook ok'); return; }
  const b = req.body || {};
  const sid = b.MessageSid || b.SmsSid || b.SmsMessageSid || '';
  const fromPhone = b.From || '';
  let text = (b.Body || '').trim();
  let L = T.pt;
  try {
    if (await alreadyProcessed(sid)) { return empty(res); }

    // Multiusuário: identifica de quem é esse número de WhatsApp.
    const link = await resolveLink(fromPhone);
    if (!link) {
      const handled = await tryLinkCode(res, fromPhone, text);
      if (handled) return;
      return reply(res, NOT_LINKED_BOTH);
    }
    const uid = link.user_id;

    // A pessoa escolheu o idioma explicitamente?
    const cmd = langCommand(text);
    if (cmd) { await setLinkLang(fromPhone, cmd); return reply(res, T[cmd].langSet); }

    const numMedia = parseInt(b.NumMedia || '0', 10);
    if (numMedia > 0 && (b.MediaContentType0 || '').indexOf('audio') === 0) {
      const auth = 'Basic ' + Buffer.from(process.env.TWILIO_ACCOUNT_SID + ':' + process.env.TWILIO_AUTH_TOKEN).toString('base64');
      const mr = await fetch(b.MediaUrl0, { headers: { Authorization: auth } });
      const buf = Buffer.from(await mr.arrayBuffer());
      const fd = new FormData();
      fd.append('file', new Blob([buf], { type: b.MediaContentType0 || 'audio/ogg' }), 'audio.ogg');
      fd.append('model', 'whisper-large-v3');
      const tr = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', { method: 'POST', headers: { Authorization: 'Bearer ' + process.env.GROQ_API_KEY }, body: fd });
      const trd = await tr.json();
      text = (trd.text || '').trim();
      const cmd2 = langCommand(text);
      if (cmd2) { await setLinkLang(fromPhone, cmd2); return reply(res, T[cmd2].langSet); }
    }

    // Idioma: o escolhido pela pessoa; se ainda não escolheu, detecta pela mensagem.
    const lang = (link.lang === 'es' || link.lang === 'pt') ? link.lang : detectLang(text);
    L = T[lang];

    if (!text) return reply(res, L.noUnderstand);
    const today = new Date().toISOString().slice(0, 10);
    const [grupos, perfil] = await Promise.all([getGrupos(uid), getPerfil(uid)]);
    const medios = perfil.medios, anim = perfil.anim || ANIM_BASE[lang];
    const prompt = `Voce e o assistente do app Zentra, usado por varias pessoas diferentes, cada uma com seu proprio jeito de escrever (em portugues ou espanhol). Hoje: ${today}. Quando o usuario pedir ACOES, responda APENAS com JSON, sem texto extra. Seja flexivel: as pessoas nao vao usar sempre as mesmas palavras dos exemplos abaixo — use bom senso pra entender a intencao, mesmo com erros de digitacao, abreviacoes, portunhol ou frases bem informais. Na duvida entre registrar algo ou nao fazer nada, prefira registrar (como tarefa, se nada mais especifico se encaixar). Mantenha os textos registrados (nome da tarefa, descricao do gasto, item de compra) no idioma original do usuario.

Acoes possiveis:
- Adicionar tarefa / lembrete: {"action":"add_task","text":"...","cat":"nome de um dos grupos do usuario","prio":"alta|media|baixa","due":"YYYY-MM-DD ou null","hora":"HH:MM ou null","repite":"no|dia|semana|mes"}
- Entrada de dinheiro (salario, cobro, aluguel recebido, "me pagaron", "recebi", "cobré"): {"action":"add_ingreso","desc":"...","val":1000,"cur":"UYU","cat":"Sueldo|Trabajo extra|Alquiler|Reintegro|Regalo|Otros","data":"YYYY-MM-DD opcional"}
- Contas com outra pessoa: paguei algo POR outra pessoa e ela me deve ("le pagué el cine a Tere", "paguei a farmacia da minha mae") -> tipo "pague_por"; outra pessoa pagou algo por mim e eu devo ("Juan me pagó el taxi") -> "pago_por_mi"; outra pessoa me devolveu dinheiro ("mamá me devolvió 500") -> "me_devolvio"; eu devolvi dinheiro a outra pessoa -> "le_devolvi": {"action":"add_persona","tipo":"pague_por|pago_por_mi|me_devolvio|le_devolvi","persona":"nome","val":200,"cur":"UYU","nota":"descricao curta opcional","data":"YYYY-MM-DD opcional"}
- Adicionar gasto/despesa (qualquer moeda: BRL, UYU, USD, ARS, EUR, PYG...; "$" ou "pesos" sem pais = UYU; "R$"/"reais" = BRL; "US$"/"dolares" = USD) — SO para gasto ja feito ("gastei", "gasté", "paguei", "pagué", "compré"): {"action":"add_gasto","descricao":"...","val":50,"cur":"BRL","cat":"Alimentacao","banco":"cartao ou conta usada, so se a pessoa disser (use um destes nomes: ${medios.join(', ') || 'nenhum cadastrado'}), senao null","data":"YYYY-MM-DD opcional"}
- Item de lista de compras (quando a pessoa fala "comprar X", "preciso de X", "falta X", "necesito X" sem ser uma tarefa de trabalho): {"action":"add_compra","nome":"...","qtd":1}
- Conta A PAGAR, ainda nao paga ("me falta pagar X 2143", "tengo que pagar", "tenho que pagar", "vence dia 10"), COM valor: {"action":"add_conta","name":"...","val":2143,"cur":"UYU","due":"YYYY-MM-DD ou null"}
- Marcar como paga uma conta ja cadastrada em Contas (quando a pessoa diz que JA pagou uma conta existente: "paguei a luz", "pagué UTE", ou "pagar X" sem valor): {"action":"pay_bill","find":"nome da conta"}
- Treino/exercicio (aceita data e calorias se a pessoa mencionar; se nao disser a data, hoje): {"action":"add_treino","tipo":"musculacao|cardio|corrida|...","min":60,"cal":300,"data":"YYYY-MM-DD"}
- Peso: {"action":"add_peso","valor":"65.0","data":"YYYY-MM-DD opcional"}
- Horas de sono ("dormi 7 horas", "dormí 6h"): {"action":"add_sono","horas":7,"data":"YYYY-MM-DD opcional"}
- GADO / GANADO (campo, animais): nascimento ("nacieron 3 terneros", "nasceram 2 bezerras") -> tipo "nac"; compra de animais -> "compra"; venda de animais ("vendí 12 novillos a 2,05 el kilo, 4680 kg") -> "venta"; morte ("se murió una vaca") -> "muerte"; vacina ou remedio dado aos animais ("vacuné 85 vacas contra aftosa") -> "sanidad"; pesagem ("pesé los novillos, 350 kilos promedio") -> "pesada"; contagem do rebanho ("conté 85 vacas") -> "recuento"; mudanca de categoria ("10 terneras pasan a vaquillonas") -> "cambio". Categorias de animais do usuario: ${anim.join(', ')}. Use uma delas em "cat" (e "cat2" no cambio): {"action":"add_hacienda","tipo":"nac|compra|venta|muerte|sanidad|pesada|recuento|cambio","cat":"categoria","cat2":"so em cambio","cant":12,"kg":4680,"kg_prom":350,"total":9594,"cur":"USD","persona":"comprador ou vendedor","prod":"vacina ou remedio","prox":"YYYY-MM-DD da proxima dose ou null","causa":"so em muerte","nota":"opcional","data":"YYYY-MM-DD opcional"}. Em venda/compra, "total" = valor total da operacao: se a pessoa der preco por kilo e kilos, multiplique; preco por cabeca vezes quantidade. Gado em Uruguai costuma ser em USD. Venda/compra/vacina de animais vai SEMPRE em add_hacienda, nunca em add_gasto ou add_ingreso (o app ja anota em Financas).
- Editar tarefa existente: {"action":"edit_task","find":"palavras-chave da tarefa a corrigir","new_text":"texto correto","new_cat":"nova categoria opcional"}
- Deletar tarefa: {"action":"delete_task","find":"palavras-chave da tarefa"}

REGRAS DE GRUPO para tarefa: use exatamente um destes grupos do usuario: ${(grupos.map(g => g.nome).join(', ')) || 'Personal, Trabajo, Clientes, Estudio'}. Trabalho/empresa -> o grupo de trabalho; na duvida o primeiro grupo.

QUANDO USAR edit_task: quando o usuario disser algo como "corrigir", "corregir", "errei", "me equivoqué", "o certo e", "mudar", "cambiar", "editar", "na verdade e", "queria dizer", "era", ou qualquer variacao com o mesmo sentido — significa editar uma tarefa ja existente, NAO criar uma nova.

QUANDO USAR delete_task: "deletar", "apagar", "borrar", "remover", "eliminar", "nao precisa mais", "ya no hace falta", "cancela", ou equivalente.

MULTIPLOS ITENS: Se o usuario listar varias coisas numa so mensagem (uma por linha ou separadas por virgula/e/y), responda um ARRAY JSON com uma entrada por item: [{...},{...}].

Ignore cabecalhos como "Trabalho-" ou "add". Para conversa/pergunta sem nenhuma acao clara, responda em texto normal, curto e amigavel, SEMPRE em ${L.langName}.

Usuario: ${text}`;

    const lr = await fetch('https://api.groq.com/openai/v1/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + process.env.GROQ_API_KEY }, body: JSON.stringify({ model: process.env.GROQ_MODEL || 'openai/gpt-oss-120b', messages: [{ role: 'user', content: prompt }], max_completion_tokens: 2000, temperature: 0.2, reasoning_effort: 'low', include_reasoning: false }) });
    const ld = await lr.json();
    const content = (ld && ld.choices && ld.choices[0] && ld.choices[0].message && ld.choices[0].message.content || '').trim();
    const cleaned = content.replace(/```json|```/g, '').trim();
    let actions = [];
    try { const j = JSON.parse(cleaned); if (Array.isArray(j)) actions = j.filter(function (x) { return x && x.action; }); else if (j && j.action) actions = [j]; } catch (e) {}
    if (!actions.length) { const ms = cleaned.match(/\{[\s\S]*?\}/g); if (ms) { ms.forEach(function (m) { try { const o = JSON.parse(m); if (o && o.action) actions.push(o); } catch (e) {} }); } }
    if (actions.length) {
      const results = [];
      for (const a of actions) { try { const r = await execAction(a, uid, L, grupos, anim); if (r) results.push(r); } catch (e) { results.push(L.error + String(e).slice(0, 50)); } }
      const msg = results.length > 1 ? (results.length + ' ' + L.items + ':\n- ' + results.join('\n- ')) : (results[0] || 'Ok');
      return reply(res, msg + (numMedia > 0 ? '\n(' + L.audio + ': ' + text + ')' : ''));
    }
    return reply(res, content || L.noUnderstand);
  } catch (e) {
    return reply(res, L.error + String(e).slice(0, 100));
  }
}
