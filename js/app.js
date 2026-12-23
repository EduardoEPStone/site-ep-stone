{
  const { pedras, linhas, whatsapp } = window.EP;
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const img = p => `img/pedras/${p.id}.jpg`;
  const linhaNome = id => linhas.find(l => l.id === id)?.nome || '';

  // Monitoramento: todo evento vai para o dataLayer (GTM → GA4, Clarity, Meta Pixel).
  window.dataLayer = window.dataLayer || [];
  const track = (event, params = {}) => window.dataLayer.push({ event, ...params });
  window.EPtrack = track;

  const waLink = (texto, i = 0) => `https://wa.me/${whatsapp[i].wa}?text=${encodeURIComponent(texto)}`;
  const msgPedra = p => `Olá, EP Stone! Vi a pedra ${p.nome} (${p.tipo}) no site e gostaria de um orçamento.`;

  // Topo
  const topo = $('#topo');
  addEventListener('scroll', () => topo.classList.toggle('rolou', scrollY > 10), { passive: true });
  const burger = $('#burger'), menu = $('#menu');
  burger.addEventListener('click', () => { const a = menu.classList.toggle('aberto'); burger.setAttribute('aria-expanded', a); });
  menu.addEventListener('click', e => { if (e.target.tagName === 'A') { menu.classList.remove('aberto'); burger.setAttribute('aria-expanded', false); } });

  // WhatsApp flutuante e eventos de clique
  $('#zap').href = waLink('Olá, EP Stone! Vim pelo site e gostaria de um orçamento.');
  $('#zap').target = '_blank';
  document.addEventListener('click', e => { const a = e.target.closest('[data-ev]'); if (a) track(a.dataset.ev, { destino: a.getAttribute('href') || '' }); });

  // Linhas
  const capa = { basica: 'branco-dallas', laminas: 'calacatta-statuario', quartzo: 'quartzo-calacatta', exoticos: 'branco-parana' };
  $('#linhas').innerHTML = linhas.map(l => `
    <button class="linha surge" data-linha="${l.id}">
      <div class="moldura"><img src="img/pedras/${capa[l.id]}.jpg" alt="" loading="lazy"></div>
      <h3>${esc(l.nome)}</h3><small>${esc(l.sub)}</small><p>${esc(l.texto)}</p>
    </button>`).join('');
  $('#linhas').addEventListener('click', e => {
    const b = e.target.closest('[data-linha]'); if (!b) return;
    filtro.linha = b.dataset.linha; renderFiltros(); renderGrade();
    track('linha_click', { linha: b.dataset.linha });
    $('#materiais').scrollIntoView();
  });

  // Catálogo
  const filtro = { linha: 'todas', q: '' };
  const renderFiltros = () => {
    $('#filtro-linha').innerHTML = [{ id: 'todas', nome: 'Todas' }, ...linhas].map(l =>
      `<button class="chip" data-f="${l.id}" aria-pressed="${filtro.linha === l.id}">${esc(l.nome)}</button>`).join('');
  };
  const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const renderGrade = () => {
    const q = norm(filtro.q);
    const lista = pedras.filter(p => (filtro.linha === 'todas' || p.linha === filtro.linha) &&
      (!q || norm([p.nome, p.tipo, p.destaque, ...p.tons].join(' ')).includes(q)));
    $('#grade').innerHTML = lista.length ? lista.map(p => `
      <button class="card" data-id="${p.id}">
        <div class="moldura"><img src="${img(p)}" alt="Chapa ${esc(p.nome)}" loading="lazy">${p.foto ? '' : '<span class="selo">Imagem ilustrativa</span>'}</div>
        <h3>${esc(p.nome)}</h3><small>${esc(p.destaque)}</small><span class="tipo">${esc(p.tipo === p.destaque ? 'Linha ' + linhaNome(p.linha) : p.tipo)}</span>
      </button>`).join('') : '<p class="vazio">Nenhuma pedra encontrada. Tente outra cor ou limpe a busca.</p>';
  };
  $('#filtro-linha').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; filtro.linha = b.dataset.f; renderFiltros(); renderGrade(); track('filtro_linha', { linha: filtro.linha }); });
  let tBusca;
  $('#busca').addEventListener('input', e => { filtro.q = e.target.value; renderGrade(); clearTimeout(tBusca); tBusca = setTimeout(() => filtro.q && track('busca', { termo: filtro.q }), 800); });
  $('#grade').addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) abrir(b.dataset.id); });
  renderFiltros(); renderGrade();

  // Modal da pedra
  const modal = $('#modal');
  const abrir = id => {
    const p = pedras.find(x => x.id === id); if (!p) return;
    $('#modal-in').innerHTML = `
      <div class="modal-img"><div class="moldura"><img src="${img(p)}" alt="Chapa inteira ${esc(p.nome)}"></div></div>
      <div class="modal-txt">
        <div><div class="etiqueta">${p.foto ? 'Chapa inteira' : 'Imagem ilustrativa'}</div>
        <h2 class="titulo" id="m-titulo"><span>${esc(p.nome)}</span><span class="destaque">${esc(p.destaque)}</span></h2></div>
        <p>${esc(p.desc)}</p>
        <dl class="ficha"><dt>Material</dt><dd>${esc(p.tipo)}</dd><dt>Linha</dt><dd>${esc(linhaNome(p.linha))}</dd><dt>Acabamento</dt><dd>${esc(p.acab.join(' · '))}</dd><dt>Espessura</dt><dd>${esc(p.esp)}</dd><dt>Chapa</dt><dd>${esc(p.medida)} (média)</dd></dl>
        <div class="modal-acoes">
          <a class="cta" href="${waLink(msgPedra(p))}" target="_blank" rel="noopener" data-ev="whatsapp_pedra">Peça seu orçamento</a>
          <button class="btn-linha" data-sim="${p.id}">Ver no simulador 3D</button>
        </div>
      </div>`;
    modal.showModal();
    track('pedra_abrir', { pedra: p.id, linha: p.linha });
  };
  $('#m-fechar').addEventListener('click', () => modal.close());
  modal.addEventListener('click', e => {
    if (e.target === modal) modal.close();
    const s = e.target.closest('[data-sim]');
    if (s) { modal.close(); sim.set({ pedra: s.dataset.sim }); $('#simulador').scrollIntoView(); }
  });

  // Painel do simulador (a cena 3D fica em js/sim3d.js e escuta o evento "ep:sim")
  const AMB = {
    cozinha: { nome: 'Cozinha', sup: { bancada: 'Bancada', ilha: 'Ilha', painel: 'Painel', tudo: 'Tudo' } },
    banheiro: { nome: 'Banheiro', sup: { bancada: 'Bancada', painel: 'Painel', piso: 'Piso', tudo: 'Tudo' } },
    living: { nome: 'Sala', sup: { painel: 'Painel de TV', mesa: 'Mesa', tudo: 'Tudo' } }
  };
  const ACAB = { Polido: 'Polido', Acetinado: 'Acetinado', Levigado: 'Levigado', Escovado: 'Escovado', Texturizado: 'Texturizado', Flameado: 'Flameado' };
  const st = { amb: 'cozinha', sup: 'tudo', pedra: 'calacatta-statuario', acab: 'Polido', linha: 'laminas' };
  const sim = window.EPsim = {
    st, AMB,
    set(n) {
      Object.assign(st, n);
      const p = pedras.find(x => x.id === st.pedra);
      if (n.pedra) { st.linha = p.linha; if (!p.acab.includes(st.acab)) st.acab = p.acab[0]; }
      if (n.amb && !AMB[st.amb].sup[st.sup]) st.sup = 'tudo';
      render();
      dispatchEvent(new CustomEvent('ep:sim', { detail: { ...st, p } }));
      const k = Object.keys(n)[0]; if (k) track('simulador_' + k, { ambiente: st.amb, superficie: st.sup, pedra: st.pedra, acabamento: st.acab });
      try { localStorage.setItem('ep-sim', JSON.stringify(st)); } catch (e) {}
    }
  };
  try { const s = JSON.parse(localStorage.getItem('ep-sim')); if (s && pedras.some(p => p.id === s.pedra) && AMB[s.amb]) Object.assign(st, s); } catch (e) {}

  const seg = (el, obj, cur, key) => { el.innerHTML = Object.entries(obj).map(([k, v]) => `<button data-${key}="${k}" aria-pressed="${k === cur}">${esc(v)}</button>`).join(''); };
  function render() {
    const p = pedras.find(x => x.id === st.pedra);
    seg($('#amb'), Object.fromEntries(Object.entries(AMB).map(([k, v]) => [k, v.nome])), st.amb, 'amb');
    seg($('#sup'), AMB[st.amb].sup, st.sup, 'sup');
    $('#sim-linhas').innerHTML = linhas.map(l => `<button class="chip" data-sl="${l.id}" aria-pressed="${st.linha === l.id}">${esc(l.nome)}</button>`).join('');
    $('#amostras').innerHTML = pedras.filter(x => x.linha === st.linha).map(x =>
      `<button class="amostra" data-pedra="${x.id}" data-nome="${esc(x.nome)}" aria-label="${esc(x.nome)}" aria-pressed="${x.id === st.pedra}"><img src="${img(x)}" alt="" loading="lazy"></button>`).join('');
    $('#acab').innerHTML = Object.keys(ACAB).filter(a => p.acab.includes(a)).map(a => `<button data-acab="${a}" aria-pressed="${a === st.acab}">${a}</button>`).join('');
    $('#palco-nome').innerHTML = `<div class="titulo"><span>${esc(p.nome)}</span><span class="destaque">${esc(st.acab)}</span></div>`;
    $('#sel').innerHTML = `
      <dl class="ficha"><dt>Material</dt><dd>${esc(p.tipo)}</dd><dt>Espessura</dt><dd>${esc(p.esp)}</dd><dt>Chapa</dt><dd>${esc(p.medida)}</dd></dl>
      <a class="cta" href="${waLink(msgPedra(p) + ` Simulei em ${AMB[st.amb].nome.toLowerCase()} (${AMB[st.amb].sup[st.sup].toLowerCase()}), acabamento ${st.acab.toLowerCase()}.`)}" target="_blank" rel="noopener" data-ev="whatsapp_simulador">Peça orçamento desta pedra</a>`;
  }
  $('.painel').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.amb) sim.set({ amb: d.amb });
    else if (d.sup) sim.set({ sup: d.sup });
    else if (d.pedra) sim.set({ pedra: d.pedra });
    else if (d.acab) sim.set({ acab: d.acab });
    else if (d.sl) { st.linha = d.sl; render(); }
  });
  render();

  // FAQ (o mesmo conteúdo vai como dados estruturados para o Google)
  const faq = [
    ['Qual a diferença entre granito, quartzito, quartzo e lâmina ultracompacta?', 'Granito e quartzito são pedras naturais extraídas em blocos: o granito tem grãos visíveis e é muito resistente; o quartzito tem desenho parecido com mármore e dureza ainda maior. O quartzo é uma superfície industrializada, com cor uniforme e porosidade mínima. A lâmina ultracompacta é fabricada em grande formato e pouca espessura, resistente a calor, riscos e raios UV.'],
    ['Qual a melhor pedra para bancada de cozinha?', 'Depende do uso e do visual que você quer. Granitos e quartzitos aguentam bem calor e uso intenso. Quartzo é o mais prático para limpar e mantém a cor constante. Lâminas ultracompactas são ótimas para bancadas e painéis contínuos. Use o simulador para comparar e fale com a gente para fechar a escolha.'],
    ['Pedra clara mancha?', 'Pedras naturais claras têm alguma porosidade e devem receber impermeabilização na instalação. Com ela e limpeza com detergente neutro, o risco de manchas cai muito. Quartzo e lâminas ultracompactas praticamente não absorvem líquidos.'],
    ['Polido, acetinado ou escovado: qual escolher?', 'O polido tem brilho espelhado e realça cor e veios. O acetinado e o levigado são foscos e disfarçam marcas de uso. O escovado e o texturizado têm toque rústico e são indicados para áreas externas e pisos, por serem menos escorregadios.'],
    ['As cores do simulador são exatas?', 'O simulador ajuda a imaginar o resultado, mas a cor varia conforme a tela e a luz. Cada chapa natural é única: antes de fechar, enviamos fotos e vídeo da chapa disponível ou você vê pessoalmente.'],
    ['Como funciona o orçamento?', 'Mande pelo WhatsApp a pedra de interesse, as medidas aproximadas e a cidade da obra. Respondemos com disponibilidade de chapa, espessuras e valores.']
  ];
  $('#faq').innerHTML = faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');
  $('#faq').addEventListener('toggle', e => { if (e.target.open) track('faq_abrir', { pergunta: e.target.querySelector('summary').textContent }); }, true);
  const ld = document.createElement('script'); ld.type = 'application/ld+json';
  ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
  document.head.appendChild(ld);

  // Contato
  $('#fones').innerHTML = whatsapp.map((w, i) => `<li><a href="${waLink('Olá, EP Stone! Vim pelo site e gostaria de um orçamento.', i)}" target="_blank" rel="noopener" data-ev="whatsapp_contato"><b>${esc(w.fone)}</b><small>${esc(w.label)} · WhatsApp</small></a></li>`).join('');
  const mapa = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Rua Andrelina Pereira Negrelli, 73, Cachoeiro de Itapemirim, ES');
  $('#endereco').innerHTML = `<a href="${mapa}" target="_blank" rel="noopener" data-ev="mapa_click">${esc(window.EP.endereco)}</a><small>CNPJ ${esc(window.EP.cnpj)}</small>`;
  $('#f-pedra').innerHTML = '<option>Ainda não sei</option>' + linhas.map(l => `<optgroup label="${esc(l.nome)}">${pedras.filter(p => p.linha === l.id).map(p => `<option>${esc(p.nome)}</option>`).join('')}</optgroup>`).join('');
  $('#form').addEventListener('submit', e => {
    e.preventDefault();
    const ok = $('#form-ok'), v = id => $('#' + id).value.trim();
    if (!v('f-nome')) { ok.textContent = 'Informe seu nome para continuarmos.'; $('#f-nome').focus(); return; }
    if (v('f-fone').replace(/\D/g, '').length < 10) { ok.textContent = 'Informe seu WhatsApp com DDD para podermos responder.'; $('#f-fone').focus(); return; }
    const txt = `Olá, EP Stone! Sou ${v('f-nome')} (${v('f-perfil')}).\nPedra de interesse: ${v('f-pedra')}.` + (v('f-uso') ? `\nUso: ${v('f-uso')}.` : '') + (v('f-msg') ? `\n${v('f-msg')}` : '');
    const link = waLink(txt, window.EP.formularioWhats);
    const abrir = `<a href="${link}" target="_blank" rel="noopener">Toque aqui para abrir o WhatsApp</a>`;
    track('lead_formulario', { perfil: v('f-perfil'), pedra: v('f-pedra') });

    // O e-mail sai antes de abrir o WhatsApp; keepalive mantém o envio se o cliente sair da página.
    // Corpo em texto simples: o Apps Script não responde à verificação CORS (OPTIONS) que o JSON exigiria.
    const url = window.EP.formulario;
    const envio = url && fetch(url, {
      method: 'POST', keepalive: true,
      body: JSON.stringify({ nome: v('f-nome'), telefone: v('f-fone'), perfil: v('f-perfil'), pedra: v('f-pedra'), uso: v('f-uso'), msg: v('f-msg'), site: v('f-site') })
    }).then(r => r.json()).then(r => { if (!r.ok) throw new Error(r.erro); });

    const aba = window.open(link, '_blank');
    if (aba) aba.opener = null;
    const botao = e.target.querySelector('[type=submit]');
    if (!envio) { ok.innerHTML = `Mensagem pronta. ${abrir} e enviar.`; return; }
    botao.disabled = true;
    ok.textContent = 'Enviando seu pedido…';
    envio.then(() => {
      ok.innerHTML = `Pedido recebido. Para agilizar, envie também a mensagem: ${abrir}.`;
    }, () => {
      track('lead_email_falhou');
      ok.innerHTML = `Seu pedido ainda não chegou até nós. ${abrir} e envie a mensagem.`;
    }).finally(() => { botao.disabled = false; });
  });

  // Entrada suave das seções
  const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('visto'); io.unobserve(x.target); } }), { threshold: .15 });
  document.querySelectorAll('.surge').forEach(el => io.observe(el));
  // Profundidade de rolagem (25/50/75/100%)
  const marcos = new Set();
  addEventListener('scroll', () => {
    const pct = Math.round((scrollY + innerHeight) / document.body.scrollHeight * 100);
    [25, 50, 75, 100].forEach(m => { if (pct >= m && !marcos.has(m)) { marcos.add(m); track('rolagem', { pct: m }); } });
  }, { passive: true });
}
