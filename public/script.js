/* O catálogo vem do painel /admin (servidor). Se o servidor não responder,
   o site usa o config.js como reserva. */
(function () {
  const base = window.VC_CONFIG;
  const esc = v => typeof v === "string"
    ? v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
    : Array.isArray(v) ? v.map(esc) : (v && typeof v === "object") ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, esc(x)])) : v;

  function juntar(cat) {
    if (!cat || !Array.isArray(cat.motos) || !cat.motos.length) return { ...base, motos: base.motos.filter(m => m.ativo !== false) };
    cat = { ...cat, motos: esc(cat.motos) };
    const cfg = { ...base };
    const loja = cat.loja || {};
    ["whatsapp", "instagram", "endereco", "horario"].forEach(k => { if (loja[k] != null && loja[k] !== "") cfg[k] = loja[k]; });
    cfg.horario = loja.horario || "";
    cfg.motos = cat.motos.filter(m => m.ativo !== false);
    const vit = cfg.motos.filter(m => m.vitrine).map(m => [m.nome, m.modelo].filter(Boolean).join(" "));
    cfg.vitrine = vit;
    return cfg;
  }

  const ctrl = "AbortController" in window ? new AbortController() : null;
  const t = setTimeout(() => ctrl && ctrl.abort(), 3000);
  fetch("/api/catalogo", ctrl ? { signal: ctrl.signal } : {})
    .then(r => r.ok ? r.json() : null)
    .then(d => juntar(d && d.catalogo))
    .catch(() => base)
    .then(cfg => { clearTimeout(t); iniciar(cfg); });
})();

function iniciar(cfg) {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduzMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Textos da config ----------
  $$("[data-cfg]").forEach(el => { if (cfg[el.dataset.cfg]) el.textContent = cfg[el.dataset.cfg]; });

  if (cfg.logo) {
    $("#logo").innerHTML = `<img src="${cfg.logo}" alt=""><span class="logo-txt">${cfg.nomeLoja}</span>`;
  }

  // ---------- Utilidades ----------
  const titulo = m => [m.nome, m.modelo].filter(Boolean).join(" ");
  const temPreco = m => m.preco && /\d/.test(m.preco);
  const valor = m => temPreco(m) ? parseFloat(m.preco.replace(/[^\d,]/g, "").replace(",", ".")) : Infinity;
  const maxKm = m => Math.max(0, ...((m.autonomia || "").match(/\d+/g) || []).map(Number));

  function placeholder(m) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#1b2028"/>
      <g fill="none" stroke="#f07b34" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="110" cy="190" r="42"/><circle cx="290" cy="190" r="42"/>
      <path d="M110 190 L165 130 L245 130 L290 190 M165 130 L150 105 L130 105 M245 130 L265 95 L290 95 M190 130 L210 190 L250 190"/></g>
      <text x="200" y="270" text-anchor="middle" fill="#f3f4f6" font-family="Arial" font-size="20" font-weight="bold">${titulo(m)}</text></svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }
  const ehVideo = u => /\.mp4$/i.test(u);
  const capaVideo = u => u.replace(/\.mp4$/i, ".jpg");
  const midias = m => (m.imagens && m.imagens.length) ? m.imagens : [m.imagem || placeholder(m)];
  const fotos = m => { const f = midias(m).filter(u => !ehVideo(u)); return f.length ? f : [placeholder(m)]; };
  const temVideo = m => midias(m).some(ehVideo);

  const ICO = {
    motor: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M9 1 3 9h4l-1 6 6-8H8z" fill="currentColor"/></svg>',
    autonomia: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="1.5" y="4.5" width="11" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="3.5" y="6.5" width="5" height="3" fill="currentColor"/><path d="M13 7v2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    velocidade: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 12a6 6 0 1 1 12 0" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M8 12l3-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'
  };

  // ---------- Números ----------
  const comPreco = cfg.motos.filter(temPreco);
  $("#n-modelos").textContent = cfg.motos.length;
  const kmMax = Math.max(...cfg.motos.map(maxKm));
  if (kmMax > 0) $("#n-autonomia").textContent = `${kmMax} km`;
  if (comPreco.length) {
    const menor = Math.min(...comPreco.map(valor));
    $("#n-preco").textContent = "R$ " + menor.toLocaleString("pt-BR", { maximumFractionDigits: 0 });
  }

  // ---------- Catálogo ----------
  const grade = $("#grade");
  const filtros = $("#filtros");
  const ordem = $("#ordem");
  const categorias = ["Todas", ...new Set(cfg.motos.map(m => m.categoria).filter(Boolean))];
  let filtroAtual = "Todas";
  categorias.forEach(c => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = c;
    b.onclick = () => { filtroAtual = c; render(); };
    filtros.appendChild(b);
  });
  ordem.onchange = render;

  function render() {
    $$("button", filtros).forEach(b => {
      const ativo = b.textContent === filtroAtual;
      b.classList.toggle("ativo", ativo);
      b.setAttribute("aria-pressed", ativo);
    });
    let lista = cfg.motos.map((m, i) => ({ m, i }));
    if (filtroAtual !== "Todas") lista = lista.filter(x => x.m.categoria === filtroAtual);
    if (ordem.value === "menor") lista.sort((a, b) => valor(a.m) - valor(b.m));
    if (ordem.value === "maior") lista.sort((a, b) => (valor(b.m) === Infinity ? -1 : valor(b.m)) - (valor(a.m) === Infinity ? -1 : valor(a.m)));

    grade.innerHTML = "";
    lista.forEach(({ m, i }) => {
      const chips = [
        m.motor && `<li>${ICO.motor}${m.motor}</li>`,
        m.autonomia && `<li>${ICO.autonomia}${m.autonomia}</li>`,
        m.velocidade && `<li>${ICO.velocidade}${m.velocidade}</li>`
      ].filter(Boolean).join("");
      const n = midias(m).filter(u => !ehVideo(u)).length;
      const card = document.createElement("article");
      card.className = "card";
      card.innerHTML = `
        <button class="card-foto" type="button" aria-label="Ver fotos e detalhes de ${titulo(m)}">
          <img loading="lazy" src="${fotos(m)[0]}" alt="${titulo(m)}">
          ${m.categoria ? `<span class="card-tag">${m.categoria}</span>` : ""}
          ${n > 1 || temVideo(m) ? `<span class="card-fotos">${n > 1 ? n + " fotos" : ""}${n > 1 && temVideo(m) ? " + " : ""}${temVideo(m) ? "vídeo" : ""}</span>` : ""}
        </button>
        <div class="card-corpo">
          <h3>${titulo(m)}</h3>
          ${chips ? `<ul class="chips">${chips}</ul>` : ""}
          <div class="card-rodape">
            <div class="preco-bloco">
              <span class="preco-label">${temPreco(m) ? "Preço" : "Valor"}</span>
              <span class="preco">${temPreco(m) ? m.preco.replace(",00", "") : "Consulte"}</span>
              <span class="preco-obs">Parcela ou financia</span>
            </div>
            <button class="btn" type="button">Quero essa</button>
          </div>
        </div>`;
      $(".card-foto", card).onclick = () => abrirLightbox(i);
      $(".card-rodape .btn", card).onclick = () => abrirLightbox(i);
      grade.appendChild(card);
    });
  }
  render();

  // ---------- Vitrine do topo ----------
  const vitrine = (cfg.vitrine || []).map(t => cfg.motos.findIndex(m => titulo(m) === t)).filter(i => i >= 0);
  if (!vitrine.length) vitrine.push(...cfg.motos.slice(0, 4).map((_, i) => i));
  const vEl = $("#vitrine"), vDots = $("#vitrine-dots");
  let vAtual = 0, vTimer = null;
  vitrine.forEach((idx, k) => {
    const m = cfg.motos[idx];
    const img = document.createElement("img");
    img.src = fotos(m)[0]; img.alt = titulo(m);
    if (k > 0) img.loading = "lazy";
    vEl.appendChild(img);
    const d = document.createElement("button");
    d.type = "button"; d.setAttribute("aria-label", titulo(m));
    d.onclick = () => { mostrarVitrine(k); reiniciarVitrine(); };
    vDots.appendChild(d);
  });
  function mostrarVitrine(k) {
    vAtual = k;
    const m = cfg.motos[vitrine[k]];
    $$("img", vEl).forEach((img, i) => img.classList.toggle("ativa", i === k));
    $$("button", vDots).forEach((b, i) => b.classList.toggle("ativo", i === k));
    $("#vitrine-nome").textContent = titulo(m);
    $("#vitrine-preco").textContent = temPreco(m) ? m.preco.replace(",00", "") : "Consulte o valor";
  }
  function reiniciarVitrine() {
    clearInterval(vTimer);
    if (!reduzMovimento && vitrine.length > 1) vTimer = setInterval(() => mostrarVitrine((vAtual + 1) % vitrine.length), 5000);
  }
  $("#vitrine-card").onclick = () => abrirLightbox(vitrine[vAtual]);
  vEl.style.cursor = "pointer";
  vEl.onclick = () => abrirLightbox(vitrine[vAtual]);
  mostrarVitrine(0);
  reiniciarVitrine();

  // ---------- Loja: endereço, mapa, Instagram ----------
  const insta = (cfg.instagram || "").replace(/^@/, "").trim();
  if (insta) { $("#btn-insta").href = `https://instagram.com/${insta}`; $("#btn-insta").textContent = `@${insta}`; }
  else $("#btn-insta").remove();
  if (cfg.endereco) {
    const q = encodeURIComponent(cfg.endereco);
    $("#endereco-txt").textContent = cfg.endereco;
    $("#btn-rota").href = `https://www.google.com/maps/dir/?api=1&destination=${q}`;
    $("#mapa").innerHTML = `<iframe loading="lazy" title="Mapa da loja" src="https://www.google.com/maps?q=${q}&output=embed"></iframe>`;
  } else {
    $("#btn-rota").remove();
    $("#mapa").textContent = "Mapa aparece aqui quando o endereço for informado";
  }

  // ---------- Entrada suave ao rolar ----------
  const blocos = $$(".sec-head, .ben, .financia-inner, .passos-lista li, .loja-inner, .final-inner, .numeros-inner");
  blocos.forEach(el => el.classList.add("revelar"));
  if (!reduzMovimento && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(ents => ents.forEach(e => {
      if (e.isIntersecting) { e.target.classList.remove("pre"); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -8% 0px" });
    blocos.forEach(el => {
      if (el.getBoundingClientRect().top > window.innerHeight) { el.classList.add("pre"); io.observe(el); }
    });
  }

  // ---------- Modais ----------
  let motoAtual = null;
  function abrir(id) { const el = $(id); el.classList.add("aberto"); el.setAttribute("aria-hidden", "false"); document.body.style.overflow = "hidden"; }
  function fechar(el) { const v = $("#lb-video"); if (v && !v.paused) v.pause(); el.classList.remove("aberto"); el.setAttribute("aria-hidden", "true"); if (!$(".modal.aberto")) document.body.style.overflow = ""; }
  $$(".modal").forEach(mod => mod.addEventListener("click", e => {
    if (e.target === mod || e.target.hasAttribute("data-fechar")) fechar(mod);
  }));
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") { const ab = $$(".modal.aberto"); if (ab.length) fechar(ab[ab.length - 1]); }
  });

  function abrirLightbox(i) {
    motoAtual = cfg.motos[i];
    const m = motoAtual;
    $("#lb-img").alt = titulo(m);
    $("#lb-titulo").textContent = titulo(m);
    $("#lb-cat").textContent = m.categoria || "";
    $("#lb-preco").textContent = temPreco(m) ? m.preco : "Consulte o valor";
    const specs = [m.motor && "Motor: " + m.motor, m.autonomia && "Autonomia: " + m.autonomia, m.velocidade && "Velocidade: " + m.velocidade].filter(Boolean);
    $("#lb-specs").innerHTML = specs.map(s => `<li>${s}</li>`).join("");
    $("#lb-destaques").innerHTML = (m.destaques || []).map(d => `<li>${d}</li>`).join("");
    const lista = [...fotos(m), ...midias(m).filter(ehVideo)];
    $("#lb-thumbs").innerHTML = lista.length > 1 ? lista.map((f, k) => ehVideo(f)
      ? `<button type="button" data-k="${k}" aria-label="Vídeo"><img src="${capaVideo(f)}" alt=""><span class="play" aria-hidden="true">▶</span></button>`
      : `<button type="button" data-k="${k}" aria-label="Foto ${k + 1}"><img src="${f}" alt=""></button>`).join("") : "";
    $$("#lb-thumbs button").forEach(b => b.onclick = () => mostrarFoto(+b.dataset.k));
    $("#lb-prev").hidden = $("#lb-next").hidden = lista.length < 2;
    mostrarFoto(0);
    $(".lightbox-box").scrollTop = 0;
    abrir("#lightbox");
  }

  let fotoAtual = 0;
  function mostrarFoto(k) {
    const lista = [...fotos(motoAtual), ...midias(motoAtual).filter(ehVideo)];
    fotoAtual = (k + lista.length) % lista.length;
    const atual = lista[fotoAtual], vid = $("#lb-video");
    if (!vid.paused) vid.pause();
    if (ehVideo(atual)) {
      vid.poster = capaVideo(atual);
      if (vid.getAttribute("src") !== atual) vid.src = atual;
      vid.hidden = false; $("#lb-img").hidden = true;
    } else {
      vid.hidden = true; $("#lb-img").hidden = false;
      $("#lb-img").src = atual;
    }
    $$("#lb-thumbs button").forEach((b, i) => b.classList.toggle("ativo", i === fotoAtual));
  }
  $("#lb-prev").onclick = () => mostrarFoto(fotoAtual - 1);
  $("#lb-next").onclick = () => mostrarFoto(fotoAtual + 1);
  document.addEventListener("keydown", e => {
    if (!$("#lightbox").classList.contains("aberto")) return;
    if (e.key === "ArrowLeft") mostrarFoto(fotoAtual - 1);
    if (e.key === "ArrowRight") mostrarFoto(fotoAtual + 1);
  });
  let toqueX = null;
  $(".lb-galeria").addEventListener("touchstart", e => toqueX = e.touches[0].clientX, { passive: true });
  $(".lb-galeria").addEventListener("touchend", e => {
    if (toqueX === null) return;
    const dx = e.changedTouches[0].clientX - toqueX;
    if (Math.abs(dx) > 40) mostrarFoto(fotoAtual + (dx < 0 ? 1 : -1));
    toqueX = null;
  });

  // ---------- Formulário ----------
  const form = $("#lead-form");
  function abrirForm(moto) {
    motoAtual = moto;
    $("#form-sub").innerHTML = moto
      ? `Preencha seus dados para um consultor te atender sobre a <strong>${titulo(moto)}</strong>.`
      : "Preencha seus dados e um consultor te chama no WhatsApp.";
    abrir("#form-modal");
    setTimeout(() => form.nome.focus(), 50);
  }
  $("#btn-saber-mais").onclick = () => { fechar($("#lightbox")); abrirForm(motoAtual); };
  $$("[data-abrir-lead]").forEach(b => b.addEventListener("click", () => abrirForm(null)));

  form.cpf.addEventListener("input", e => {
    let v = e.target.value.replace(/\D/g, "").slice(0, 11);
    v = v.replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d{1,2})$/, "$1-$2");
    e.target.value = v;
  });

  function cpfValido(cpf) {
    cpf = cpf.replace(/\D/g, "");
    if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;
    for (let t = 9; t < 11; t++) {
      let soma = 0;
      for (let i = 0; i < t; i++) soma += cpf[i] * (t + 1 - i);
      const dig = ((soma * 10) % 11) % 10;
      if (dig != cpf[t]) return false;
    }
    return true;
  }
  function idade(dataISO) {
    const n = new Date(dataISO + "T00:00:00"), h = new Date();
    let a = h.getFullYear() - n.getFullYear();
    if (h < new Date(h.getFullYear(), n.getMonth(), n.getDate())) a--;
    return a;
  }
  function erro(campo, msg) {
    const span = campo.parentElement.querySelector(".erro");
    campo.classList.toggle("invalido", !!msg);
    if (span) span.textContent = msg || "";
    return !msg;
  }
  function validar() {
    let ok = true;
    const nome = form.nome.value.trim();
    ok &= erro(form.nome, nome.split(/\s+/).length < 2 ? "Informe nome e sobrenome." : "");
    const nasc = form.nascimento.value;
    const id = nasc ? idade(nasc) : NaN;
    ok &= erro(form.nascimento, !nasc ? "Informe sua data de nascimento." : (id < 16 || id > 110) ? "Data de nascimento inválida." : "");
    ok &= erro(form.cpf, !cpfValido(form.cpf.value) ? "CPF inválido. Confira os números." : "");
    ok &= erro(form.email, !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.value.trim()) ? "E-mail inválido." : "");
    $("#erro-lgpd").textContent = form.lgpd.checked ? "" : "Marque a autorização para continuar.";
    ok &= form.lgpd.checked;
    return !!ok;
  }

  form.addEventListener("submit", e => {
    e.preventDefault();
    if (!validar()) { const inv = form.querySelector(".invalido"); if (inv) inv.focus(); return; }

    const lead = {
      moto: motoAtual ? titulo(motoAtual) : "",
      nome: form.nome.value.trim(),
      nascimento: form.nascimento.value.split("-").reverse().join("/"),
      cpf: form.cpf.value,
      email: form.email.value.trim(),
      consentimentoLGPD: true,
      data: new Date().toISOString(),
      origem: location.href
    };

    if (cfg.webhookLeads) {
      try { fetch(cfg.webhookLeads, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(lead) }); } catch (_) {}
    }

    const abertura = lead.moto
      ? `Olá, gostaria de saber mais sobre a moto ${lead.moto}.`
      : `Olá, gostaria de saber mais sobre as motos elétricas da ${cfg.nomeLoja}.`;
    const msg =
`${abertura}

*Meus dados:*
Nome: ${lead.nome}
Data de nascimento: ${lead.nascimento}
CPF: ${lead.cpf}
E-mail: ${lead.email}`;

    const url = `https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(msg)}`;
    const janela = window.open(url, "_blank");
    if (!janela) location.href = url;

    form.reset();
    fechar($("#form-modal"));
  });
}
