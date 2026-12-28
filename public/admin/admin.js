(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const base = window.VC_CONFIG;
  const titulo = m => [m.nome, m.modelo].filter(Boolean).join(" ");
  const src = u => /^(https?:|data:|\/)/.test(u) ? u : "/" + u;
  const esc = v => String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  let cat = null;          // catálogo em edição
  let editando = -1;       // índice da moto aberta no editor (-1 = nova)
  let fotosEd = [];        // fotos da moto no editor

  // ---------- comunicação com o servidor ----------
  async function api(caminho, opcoes = {}) {
    const r = await fetch(caminho, {
      credentials: "same-origin",
      ...opcoes,
      headers: { "X-VC-Admin": "1", ...(opcoes.headers || {}) }
    });
    let d = {};
    try { d = await r.json(); } catch (_) {}
    if (r.status === 401 && caminho !== "/api/login") { mostrarLogin(); throw new Error(d.erro || "Faça login de novo."); }
    if (!r.ok) throw new Error(d.erro || "Não foi possível salvar. Confira a internet e tente de novo.");
    return d;
  }

  let avisoT;
  function aviso(txt, tipo = "ok") {
    const el = $("#aviso");
    el.textContent = txt;
    el.className = "aviso visivel " + tipo;
    clearTimeout(avisoT);
    avisoT = setTimeout(() => el.classList.remove("visivel"), tipo === "erro" ? 6000 : 3500);
  }

  // ---------- login ----------
  function mostrarLogin() {
    $("#tela-painel").hidden = true;
    $("#tela-login").hidden = false;
    setTimeout(() => $("#form-login").senha.focus(), 30);
  }
  $("#form-login").addEventListener("submit", async e => {
    e.preventDefault();
    const btn = $("button", e.target);
    btn.disabled = true;
    $("#erro-login").textContent = "";
    try {
      await api("/api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ senha: e.target.senha.value }) });
      e.target.reset();
      await entrar();
    } catch (err) {
      $("#erro-login").textContent = err.message;
    } finally { btn.disabled = false; }
  });

  async function entrar() {
    const d = await api("/api/admin/catalogo");
    cat = d.catalogo || catalogoInicial();
    $("#tela-login").hidden = true;
    $("#tela-painel").hidden = false;
    renderLista();
    preencherLoja();
  }

  // Primeira vez: parte das motos que já estão no site (config.js).
  function catalogoInicial() {
    const vit = new Set(base.vitrine || []);
    return {
      loja: { whatsapp: base.whatsapp, instagram: base.instagram, endereco: base.endereco, horario: base.horario || "" },
      motos: base.motos.map(m => ({
        nome: m.nome || "", modelo: m.modelo || "", categoria: m.categoria || "",
        motor: m.motor || "", autonomia: m.autonomia || "", velocidade: m.velocidade || "",
        preco: m.preco || "", imagens: [...(m.imagens || [])], destaques: [...(m.destaques || [])],
        vitrine: vit.has(titulo(m)), ativo: m.ativo !== false
      })),
      novo: true
    };
  }

  async function salvar(msg = "Salvo! O site atualiza em até 1 minuto.") {
    const d = await api("/api/admin/catalogo", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(cat)
    });
    cat = d.catalogo;
    renderLista();
    aviso(msg);
  }

  // ---------- abas ----------
  $$(".aba").forEach(b => b.onclick = () => {
    $$(".aba").forEach(x => x.classList.toggle("ativa", x === b));
    ["motos", "loja", "conta"].forEach(n => $("#aba-" + n).hidden = n !== b.dataset.aba);
  });

  // ---------- lista de motos ----------
  function renderLista() {
    const lista = $("#lista");
    const ativas = cat.motos.filter(m => m.ativo !== false).length;
    $("#resumo").textContent = `${cat.motos.length} motos cadastradas, ${ativas} aparecendo no site.` +
      (cat.novo ? " Ainda não houve nenhuma alteração pelo painel." : "");
    lista.innerHTML = "";
    cat.motos.forEach((m, i) => {
      const li = document.createElement("li");
      li.className = "item" + (m.ativo === false ? " oculta" : "");
      const foto = (m.imagens || [])[0];
      li.innerHTML = `
        <button type="button" class="item-foto" data-acao="editar" aria-label="Editar ${esc(titulo(m))}">
          ${foto ? `<img src="${esc(src(foto))}" alt="" loading="lazy">` : `<span>Sem foto</span>`}
        </button>
        <div class="item-info">
          <strong>${esc(titulo(m))}</strong>
          <span class="item-preco">${esc(m.preco || "Consulte")}</span>
          <span class="item-tags">
            ${m.categoria ? `<em>${esc(m.categoria)}</em>` : ""}
            ${m.vitrine ? `<em class="tag-destaque">Destaque</em>` : ""}
            ${m.ativo === false ? `<em class="tag-oculta">Escondida</em>` : ""}
          </span>
        </div>
        <div class="item-acoes">
          <button type="button" class="ico" data-acao="subir" aria-label="Subir" ${i === 0 ? "disabled" : ""}>↑</button>
          <button type="button" class="ico" data-acao="descer" aria-label="Descer" ${i === cat.motos.length - 1 ? "disabled" : ""}>↓</button>
          <button type="button" class="btn btn-ghost btn-peq" data-acao="ocultar">${m.ativo === false ? "Mostrar" : "Esconder"}</button>
          <button type="button" class="btn btn-peq" data-acao="editar">Editar</button>
        </div>`;
      $$("[data-acao]", li).forEach(b => b.onclick = () => acao(b.dataset.acao, i, b));
      lista.appendChild(li);
    });
  }

  async function acao(tipo, i, botao) {
    if (tipo === "editar") return abrirEditor(i);
    const copia = JSON.parse(JSON.stringify(cat));
    if (tipo === "subir" || tipo === "descer") {
      const j = tipo === "subir" ? i - 1 : i + 1;
      [cat.motos[i], cat.motos[j]] = [cat.motos[j], cat.motos[i]];
    }
    if (tipo === "ocultar") cat.motos[i].ativo = cat.motos[i].ativo === false;
    renderLista();
    try {
      await salvar(tipo === "ocultar" ? (cat.motos[i].ativo === false ? "Moto escondida do site." : "Moto voltou para o site.") : "Ordem salva.");
    } catch (err) { cat = copia; renderLista(); aviso(err.message, "erro"); }
  }

  // ---------- editor ----------
  const fm = $("#form-moto");
  function abrirModal(id) { $(id).classList.add("aberto"); $(id).setAttribute("aria-hidden", "false"); document.body.style.overflow = "hidden"; }
  function fecharModal(id) { $(id).classList.remove("aberto"); $(id).setAttribute("aria-hidden", "true"); if (!$(".modal.aberto")) document.body.style.overflow = ""; }
  $$("#editor [data-fechar]").forEach(b => b.onclick = () => fecharModal("#editor"));
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    if ($("#confirma").classList.contains("aberto")) fecharModal("#confirma");
    else if ($("#editor").classList.contains("aberto")) fecharModal("#editor");
  });

  $("#btn-nova").onclick = () => abrirEditor(-1);

  function abrirEditor(i) {
    editando = i;
    const m = i >= 0 ? cat.motos[i] : { ativo: true, imagens: [], destaques: [] };
    $("#ed-titulo").textContent = i >= 0 ? "Editar " + titulo(m) : "Incluir moto";
    ["nome", "modelo", "categoria", "motor", "autonomia", "velocidade", "preco"].forEach(k => fm[k].value = m[k] || "");
    fm.destaques.value = (m.destaques || []).join("\n");
    fm.ativo.checked = m.ativo !== false;
    fm.vitrine.checked = !!m.vitrine;
    fotosEd = [...(m.imagens || [])];
    $("#categorias").innerHTML = [...new Set(cat.motos.map(x => x.categoria).filter(Boolean))].map(c => `<option value="${esc(c)}">`).join("");
    $("#ed-excluir").hidden = i < 0;
    $("#ed-envio").textContent = "";
    renderFotos();
    abrirModal("#editor");
    $(".modal-corpo", fm).scrollTop = 0;
    setTimeout(() => fm.nome.focus(), 50);
  }

  function renderFotos() {
    const ul = $("#ed-fotos");
    ul.innerHTML = fotosEd.length ? "" : `<li class="vazio">Nenhuma foto ainda.</li>`;
    fotosEd.forEach((f, k) => {
      const li = document.createElement("li");
      const video = /\.mp4$/i.test(f);
      li.innerHTML = `<img src="${esc(src(video ? f.replace(/\.mp4$/i, ".jpg") : f))}" alt="${video ? "Vídeo" : "Foto " + (k + 1)}">
        ${video ? `<span class="capa">Vídeo</span>` : k === 0 ? `<span class="capa">Capa</span>` : ""}
        <div class="foto-acoes">
          <button type="button" data-f="esq" aria-label="Mover para a esquerda" ${k === 0 ? "disabled" : ""}>‹</button>
          <button type="button" data-f="tirar" aria-label="Remover foto">×</button>
          <button type="button" data-f="dir" aria-label="Mover para a direita" ${k === fotosEd.length - 1 ? "disabled" : ""}>›</button>
        </div>`;
      $$("[data-f]", li).forEach(b => b.onclick = () => {
        if (b.dataset.f === "tirar") fotosEd.splice(k, 1);
        else { const j = b.dataset.f === "esq" ? k - 1 : k + 1; [fotosEd[k], fotosEd[j]] = [fotosEd[j], fotosEd[k]]; }
        renderFotos();
      });
      ul.appendChild(li);
    });
  }

  // Reduz a foto no próprio aparelho antes de enviar (máx. 1400 px, JPG).
  function reduzir(arquivo) {
    return new Promise((ok, falha) => {
      const img = new Image();
      const url = URL.createObjectURL(arquivo);
      img.onload = () => {
        const max = 1400;
        const esc = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
        const c = document.createElement("canvas");
        c.width = Math.round(img.naturalWidth * esc);
        c.height = Math.round(img.naturalHeight * esc);
        const g = c.getContext("2d");
        g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
        g.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob(b => b ? ok(b) : falha(new Error("Não deu para ler a foto.")), "image/jpeg", 0.85);
      };
      img.onerror = () => { URL.revokeObjectURL(url); falha(new Error(`"${arquivo.name}" não é uma foto que o navegador consegue abrir.`)); };
      img.src = url;
    });
  }

  let enviando = 0;
  $("#ed-arquivo").addEventListener("change", async e => {
    const arquivos = [...e.target.files];
    e.target.value = "";
    if (!arquivos.length) return;
    enviando += arquivos.length;
    $("#ed-salvar").disabled = true;
    let feitas = 0;
    for (const arq of arquivos) {
      $("#ed-envio").textContent = `Enviando foto ${feitas + 1} de ${arquivos.length}...`;
      try {
        const blob = await reduzir(arq);
        const d = await api("/api/admin/foto", { method: "POST", headers: { "Content-Type": "image/jpeg" }, body: blob });
        fotosEd.push(d.url);
        renderFotos();
      } catch (err) { aviso(err.message, "erro"); }
      feitas++; enviando--;
    }
    $("#ed-envio").textContent = "Fotos enviadas. Clique em Salvar para publicar.";
    if (!enviando) $("#ed-salvar").disabled = false;
  });

  function formatarPreco(v) {
    v = v.trim();
    if (!v) return "";
    let n = v.replace(/[^\d,.]/g, "");
    if (/,\d{1,2}$/.test(n)) n = n.replace(/\./g, "").replace(",", ".");
    else if (/\.\d{1,2}$/.test(n) && (n.match(/\./g) || []).length === 1) { /* 10999.90 */ }
    else n = n.replace(/[.,]/g, "");
    const num = parseFloat(n);
    if (!isFinite(num)) return v;
    return "R$ " + num.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  fm.preco.addEventListener("blur", () => { fm.preco.value = formatarPreco(fm.preco.value); });

  fm.addEventListener("submit", async e => {
    e.preventDefault();
    if (enviando) return;
    const m = {
      nome: fm.nome.value.trim(), modelo: fm.modelo.value.trim(), categoria: fm.categoria.value.trim(),
      motor: fm.motor.value.trim(), autonomia: fm.autonomia.value.trim(), velocidade: fm.velocidade.value.trim(),
      preco: formatarPreco(fm.preco.value),
      destaques: fm.destaques.value.split("\n").map(x => x.trim()).filter(Boolean),
      imagens: [...fotosEd], vitrine: fm.vitrine.checked, ativo: fm.ativo.checked
    };
    if (!m.nome) { aviso("Informe o nome da moto.", "erro"); fm.nome.focus(); return; }
    const copia = JSON.parse(JSON.stringify(cat));
    if (editando >= 0) cat.motos[editando] = m; else cat.motos.unshift(m);
    const btn = $("#ed-salvar");
    btn.disabled = true;
    try {
      await salvar(editando >= 0 ? "Moto atualizada! O site muda em até 1 minuto." : "Moto incluída! Ela aparece no site em até 1 minuto.");
      fecharModal("#editor");
    } catch (err) { cat = copia; aviso(err.message, "erro"); }
    finally { btn.disabled = false; }
  });

  // ---------- excluir ----------
  $("#ed-excluir").onclick = () => {
    $("#cf-texto").textContent = `Excluir a ${titulo(cat.motos[editando])} do site? As fotos enviadas pelo painel também são apagadas.`;
    abrirModal("#confirma");
  };
  $("#cf-nao").onclick = () => fecharModal("#confirma");
  $("#confirma").addEventListener("click", e => { if (e.target.id === "confirma") fecharModal("#confirma"); });
  $("#cf-sim").onclick = async () => {
    const copia = JSON.parse(JSON.stringify(cat));
    const nome = titulo(cat.motos[editando]);
    cat.motos.splice(editando, 1);
    try {
      await salvar(`${nome} foi excluída.`);
      fecharModal("#confirma"); fecharModal("#editor");
    } catch (err) { cat = copia; fecharModal("#confirma"); aviso(err.message, "erro"); }
  };

  // ---------- loja ----------
  const fl = $("#form-loja");
  function preencherLoja() {
    const l = cat.loja || {};
    const w = (l.whatsapp || "").replace(/^55/, "");
    fl.whatsapp.value = w.length >= 10 ? `${w.slice(0, 2)} ${w.slice(2, -4)}-${w.slice(-4)}` : w;
    fl.instagram.value = l.instagram ? "@" + l.instagram : "";
    fl.endereco.value = l.endereco || "";
    fl.horario.value = l.horario || "";
  }
  fl.addEventListener("submit", async e => {
    e.preventDefault();
    const dig = fl.whatsapp.value.replace(/\D/g, "");
    if (dig.length < 10 || dig.length > 13) { aviso("Confira o WhatsApp: DDD + número.", "erro"); fl.whatsapp.focus(); return; }
    const copia = JSON.parse(JSON.stringify(cat));
    cat.loja = {
      whatsapp: dig.startsWith("55") && dig.length > 11 ? dig : "55" + dig,
      instagram: fl.instagram.value.trim().replace(/^@/, ""),
      endereco: fl.endereco.value.trim(),
      horario: fl.horario.value.trim()
    };
    try { await salvar("Dados da loja salvos."); preencherLoja(); }
    catch (err) { cat = copia; aviso(err.message, "erro"); }
  });

  // ---------- senha ----------
  $("#form-senha").addEventListener("submit", async e => {
    e.preventDefault();
    $("#erro-senha").textContent = "";
    try {
      await api("/api/admin/senha", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ atual: e.target.atual.value, nova: e.target.nova.value }) });
      e.target.reset();
      aviso("Senha trocada. Nos outros aparelhos será preciso entrar de novo.");
    } catch (err) { $("#erro-senha").textContent = err.message; }
  });
  $("#btn-sair").onclick = async () => {
    try { await api("/api/logout", { method: "POST" }); } catch (_) {}
    mostrarLogin();
  };

  // ---------- início ----------
  window.addEventListener("beforeunload", e => { if (enviando) { e.preventDefault(); e.returnValue = ""; } });
  fetch("/api/sessao", { credentials: "same-origin" })
    .then(r => r.ok ? entrar() : mostrarLogin())
    .catch(mostrarLogin);
})();
