/* =====================================================================
   Gerador de Documentos PGR / PGTR / PCMSO
   App estático — estado guardado em localStorage
   ===================================================================== */
(function () {
"use strict";

/* ---------------- Configuração dos documentos ---------------- */
const DOCS = {
  pgr_nr01: {
    nome: "PGR (NR-01)",
    template: "pgr_nr01",
    vigenciaMeses: 24,
    labelVig: "2 anos",
    temCargos: true,  podeAnexo: true, rodape3: true,
    acoesPadrao: [
      "Elaboração do PGR (NR-1)",
      "Divulgação do inventário de riscos ocupacionais e as medidas de prevenção do plano de ação do PGR",
      "Avaliação ambiental quantitativa (Medições)",
      "Realizar capacitação de todos os colaboradores conforme item 1.7.1.2 da NR-1",
      "Implantação da CIPA (Comissão Interna de Prevenção de Acidentes)",
      "Programar realização da Análise Ergonômica do Trabalho (AET)",
      "Análise Global/Anual (Renovação) do PGR",
    ],
  },
  pgr_nr18: {
    nome: "PGR (NR-18)",
    template: "pgr_nr18",
    vigenciaMeses: 24,
    labelVig: "2 anos",
    temCargos: true,  podeAnexo: true, rodape3: true,
    acoesPadrao: [
      "Elaboração do PGR (NR-18)",
      "Divulgação do inventário de riscos ocupacionais e as medidas de prevenção do plano de ação do PGR",
      "Avaliação ambiental quantitativa (Medições)",
      "Realizar capacitação de todos os colaboradores conforme item 1.7.1.2 da NR-1",
      "Implantação da CIPA (Comissão Interna de Prevenção de Acidentes)",
      "Programar realização da Análise Ergonômica do Trabalho (AET)",
      "Análise Global/Anual (Renovação) do PGR",
    ],
  },
  pgtr_nr31: {
    nome: "PGTR (NR-31)",
    template: "pgtr_nr31",
    vigenciaMeses: 36,
    labelVig: "3 anos",
    temCargos: false, podeAnexo: false, rodape3: true,
    acoesPadrao: [
      "Implementação e divulgação do PGRTR",
      "Divulgação de ordem de serviço",
      "Fornecimento de EPI's adequado ao risco conforme NR-6",
      "Análise Global anual do PGRTR",
    ],
  },
  pcmso: {
    nome: "PCMSO",
    template: "pcmso",
    vigenciaMeses: 12,
    labelVig: "1 ano",
    temCargos: true,  podeAnexo: false, rodape3: true,
    acoesPadrao: [
      "Elaboração do PCMSO",
      "Divulgação do PCMSO",
      "Monitoramento de Saúde Ocupacional",
      "Avaliação periódica do PCMSO",
      "Relatório Analítico do PCMSO",
      "Avaliação Global/Anual do PCMSO",
    ],
  },
};

// ---------------- Profissionais responsáveis técnicos ----------------
// Opções pré-preenchidas por modelo. "manual" abre campos para preenchimento livre.
const RESP_TECS = {
  geraldo: {
    nome: "Dr. Geraldo da Cruz Lopes",
    titulo: "Especialista em Medicina do Trabalho",
    registro: "CRM/MG: 3.821 / RQE Nº: 17.172/MG",
    contato: "(031) 3572-1818",
    extra: "",
  },
  peterson: {
    nome: "Peterson da Silva Cassemiro",
    titulo: "Técnico em Segurança do Trabalho",
    registro: "Registro no MTE 45.342/SP",
    contato: "(31) 3572-1818 / 3572-1221",
    extra: "",
  },
  robson: {
    nome: "Engº Robson Luciano Siqueira Sica",
    titulo: "Engenheiro de Segurança do Trabalho",
    registro: "CREA/MG: 473.137/D",
    contato: "(31) 3572-1221 / 3572-1818 · segurança.ita@performanceocupacional.med.br",
    extra: "Téc. em Seg. do Trabalho Reg.: MTE 16.106 · CPF 051.721.676-09",
  },
};

// Opções do seletor por tipo de documento
const RESP_TEC_OPTIONS = {
  pcmso: [
    { key: "geraldo", label: "Dr. Geraldo da Cruz Lopes — Médico do Trabalho" },
    { key: "manual", label: "Preencher manualmente" },
  ],
  pgr_nr01: [
    { key: "peterson", label: "Peterson da Silva Cassemiro — Técnico de Segurança do Trabalho" },
    { key: "robson", label: "Robson Luciano Siqueira Sica — Engenheiro de Segurança do Trabalho" },
    { key: "manual", label: "Preencher manualmente" },
  ],
  pgr_nr18: [
    { key: "peterson", label: "Peterson da Silva Cassemiro — Técnico de Segurança do Trabalho" },
    { key: "robson", label: "Robson Luciano Siqueira Sica — Engenheiro de Segurança do Trabalho" },
    { key: "manual", label: "Preencher manualmente" },
  ],
  pgtr_nr31: [
    { key: "peterson", label: "Peterson da Silva Cassemiro — Técnico de Segurança do Trabalho" },
    { key: "robson", label: "Robson Luciano Siqueira Sica — Engenheiro de Segurança do Trabalho" },
    { key: "manual", label: "Preencher manualmente" },
  ],
};

const STORE_KEY = "pcmso_pgr_app_v1";
const MESES = ["JAN","FEV","MAR","ABR","MAI","JUN","JUL","AGO","SET","OUT","NOV","DEZ"];

/* Dados do responsável técnico selecionado: usa o preset se a opção for um dos
   profissionais fixos, ou os campos manuais quando a opção for "manual". */
function respTecDados() {
  const key = state.docInfo.respTec;
  const p = RESP_TECS[key];
  if (p) {
    return { nome: p.nome, titulo: p.titulo, registro: p.registro, contato: p.contato, extra: p.extra };
  }
  return {
    nome: state.docInfo.respNome || "",
    titulo: state.docInfo.respTitulo || "",
    registro: state.docInfo.respRegistro || "",
    contato: state.docInfo.respContato || "",
    extra: state.docInfo.respExtra || "",
  };
}

// Empresa elaboradora — dados FIXOS dos documentos originais (não editáveis)
const ELABORADORA_FIXA = {
  razaoSocial: "PERFORMANCE SAÚDE E SEGURANÇA OCUPACIONAL LTDA",
  nomeFantasia: "Grupo Performance",
  cnaeTexto: "Outras atividades de atenção à saúde humana não especificadas anteriormente",
  cnpj: "13.583.116/0001-42",
  inscEstadual: "Isento",
  endereco: "Praça Antônio Quirino da Silva, 28",
  bairro: "Centro",
  cidade: "Itatiaiuçu",
  uf: "Minas Gerais",
  cep: "35.685-000",
  responsavel: "Robson Luciano Siqueira Sica",
  telefone: "(31) 3572-1221 / 3572-1818",
  email: "comercial.ita@performanceocupacional.med.br seguranca.ita@performanceocupacional.med.br",
  cnaeCodigo: "86.90-9-99",
  grauRisco: "01 (um)",
  site: "www.performanceocupacional.com.br",
  qr: "https://free.qrplanet.com/performanceocupacional",
};

// Unidades para o rodapé "completo" (rodape3: true) — propostas do Gerador de Propostas
const UNIDADES_RODAPE = [
  { nome: "ITATIAIUÇU / MG", tel: "(31) 3572-1818 / (31) 3572-1221", end: "Praça Antônio Quirino da Silva, 28 – Centro" },
  { nome: "ITABIRA / MG", tel: "(31) 3840-1883 / (31) 99757-1883", end: "Av. Daniel Jardim de Grisolia, 85, 1° Andar – Centro" },
  { nome: "SÃO JOSÉ DO RIO PRETO / SP", tel: "(17) 3218-8036 / (17) 3212-8149", end: "Rua Ondina, 156 e 182 – Redentora" },
];

/* ---------------- Estado ---------------- */
const DESCRICAO_AMBIENTE_PADRAO = "Ediﬁcação com paredes de alvenaria, cobertura em telhado cerâmico, iluminação natural e artiﬁcial, ventilação natural e artiﬁcial com uso de ventiladores.";
let state = {
  doc: null,
  empresa: {
    razaoSocial:"", nomeFantasia:"", cnpj:"", inscEstadual:"",
    endereco:"", numero:"", complemento:"", bairro:"", cidade:"", uf:"", cep:"",
    responsavel:"", telefone:"", email:"", numMasc:0, numFem:0,
    horario:"", cnaeCodigo:"", cnaeTexto:"", grauRisco:"", unidade:"", logo:"",
  },
  docInfo: {
    dataElaboracao:"", cidadeAssinatura:"",
    respTec:"", respNome:"", respTitulo:"", respRegistro:"", respContato:"", respExtra:"",
    respDocs: [], // documentos do responsável (opção manual): [{id, nome, dataUrl}]
  },
  elaboradora: {
    razaoSocial:"", cnpj:"", endereco:"", cidade:"", responsavel:"", telefone:"", email:"",
  },
  cargos: [],
  // epis: colunas do quadro de distribuição de EPI: [{id, nome}] — preenchido por garantirEpis()
  planoAcao: null, // null: ainda não inicializado; []: usuário removeu todas as linhas
  acoes: [],
  anexos: [], // Anexo X: até 10 data URLs
  anexosArt: [], // Anexo XI: até 2 data URLs
  revisoes: [], // histórico de revisões da capa: [{rev, data, historico, elaborado}]
};

/* ---------------- Util ---------------- */
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

function aplicarDescricaoAmbientePadrao() {
  (state.cargos || []).forEach(c => {
    if (typeof c.descAmbiente !== "string" || !c.descAmbiente.trim()) {
      c.descAmbiente = DESCRICAO_AMBIENTE_PADRAO;
    }
  });
}

function toast(msg, type) {
  const t = $("#toast");
  t.textContent = msg;
  t.className = "toast" + (type ? " " + type : "");
  t.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { t.hidden = true; }, 3200);
}

function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {
    toast("Falha ao salvar: armazenamento cheio?", "err");
  }
}

function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      state = Object.assign(state, s);
      aplicarDescricaoAmbientePadrao();
      garantirRespDocs();
      // Migração: Unidade/Obra/Contrato passou para a empresa cliente
      if (!state.empresa.unidade && state.docInfo && state.docInfo.unidade) {
        state.empresa.unidade = state.docInfo.unidade;
      }
      // Migração: campos antigos do responsável técnico -> campos novos
      if (state.docInfo) {
        if (!state.docInfo.respNome) {
          state.docInfo.respNome = state.docInfo.elaborador || state.docInfo.medico || "";
        }
        if (!state.docInfo.respRegistro) {
          const partes = [state.docInfo.medicoCrm, state.docInfo.medicoRqe].filter(Boolean);
          if (partes.length) state.docInfo.respRegistro = partes.join(" / ");
        }
        if (!state.docInfo.respContato) {
          state.docInfo.respContato = state.docInfo.medicoContato || "";
        }
      }
    }
  } catch (e) { /* ignore */ }
}

/* ---------------- Tabs ---------------- */
$$("#tabs .tab").forEach(btn => {
  btn.addEventListener("click", () => {
    $$("#tabs .tab").forEach(b => b.classList.remove("active"));
    $$(".panel").forEach(p => p.classList.remove("active"));
    btn.classList.add("active");
    $("#panel-" + btn.dataset.tab).classList.add("active");
    if (btn.dataset.tab === "cargos") ajustarAlturasCargo();
    if (btn.dataset.tab === "plano") renderPlanoAcao();
    if (btn.dataset.tab === "cronograma") renderCronograma();
    if (btn.dataset.tab === "anexo") renderAnexo();
    if (btn.dataset.tab === "gerar") { renderResumo(); renderRevisoes(); }
  });
});
let timerAjusteAlturas = 0;
window.addEventListener("resize", () => {
  clearTimeout(timerAjusteAlturas);
  timerAjusteAlturas = setTimeout(ajustarAlturasCargo, 150);
});

/* ---------------- Tab 1: modelo ---------------- */
$$(".doc-card").forEach(card => {
  card.addEventListener("click", () => {
    const key = card.dataset.doc;
    selectDoc(key);
  });
});

function selectDoc(key) {
  const docAnterior = state.doc;
  state.doc = key;
  const d = DOCS[key];
  $$(".doc-card").forEach(c => c.classList.toggle("selected", c.dataset.doc === key));
  // preenche vigência e data padrão
  $("#vigenciaMeses").value = d.vigenciaMeses;
  if (!state.docInfo.dataElaboracao) {
    const hoje = new Date();
    state.docInfo.dataElaboracao = hoje.toISOString().slice(0, 10);
  }
  $("#dataElaboracao").value = state.docInfo.dataElaboracao;
  $("#cronoDataElab").value = state.docInfo.dataElaboracao;
  // Ações padrão na primeira seleção ou ao trocar de modelo. Ao reabrir o mesmo
  // projeto, preserva inclusões, exclusões e demais edições do cronograma.
  if (docAnterior !== key || !state.acoes.length) {
    state.acoes = d.acoesPadrao.map((nome, i) => makeAcao(i + 1, nome));
  }
  inicializarPlanoAcao();
  save();
  const info = $("#modeloInfo");
  info.hidden = false;
  info.innerHTML = `<b>Modelo selecionado:</b> ${esc(d.nome)} — vigência ${esc(d.labelVig)} (${d.vigenciaMeses} meses no cronograma). ` +
    (d.temCargos ? "Cargos, riscos e exames: sim." : "Cargos, riscos e exames: não aplicado (matriz de riscos fixa do modelo).") +
    (d.podeAnexo ? " <b>Anexos X e XI com imagens: disponíveis.</b>" : "");
  renderResponsavelTecnico();
  renderPlanoAcao();
  renderCronograma();
  toast("Modelo " + d.nome + " selecionado", "ok");
}

/* ---------------- Tab 2: empresa ---------------- */
const EMPRESA_FIELDS = ["razaoSocial","nomeFantasia","cnpj","inscEstadual","endereco","numero","complemento","bairro","cidade","uf","cep","responsavel","telefone","email","horario","cnaeCodigo","cnaeTexto","grauRisco","unidade"];
const DOCINFO_FIELDS = ["dataElaboracao","cidadeAssinatura"];
const RESP_FIELDS = ["respNome","respTitulo","respRegistro","respContato","respExtra"];

/* ---------------- Documentos do responsável técnico (opção manual) ---------------- */
const RESP_DOCS_MAX = 6;               // imagens por responsável
// setas em SVG: não dependem da fonte do sistema
const ICONE_SETA_CIMA = `<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M6 2l4.5 6h-9z" fill="currentColor"/></svg>`;
const ICONE_SETA_BAIXO = `<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M6 10L1.5 4h9z" fill="currentColor"/></svg>`;
const RESP_DOCS_MAX_CHARS = 4500000;   // limite seguro do localStorage (em caracteres)

function garantirRespDocs() {
  if (!state.docInfo || typeof state.docInfo !== "object") state.docInfo = {};
  if (!Array.isArray(state.docInfo.respDocs)) state.docInfo.respDocs = [];
  return state.docInfo.respDocs;
}

function onRespDocsUpload(e) {
  const files = Array.from(e.target.files || []);
  e.target.value = "";
  if (!files.length) return;
  const msg = $("#respDocsMsg");
  const docs = garantirRespDocs();
  const vagas = RESP_DOCS_MAX - docs.length;
  if (vagas <= 0) {
    msg.textContent = `Limite de ${RESP_DOCS_MAX} imagens atingido.`;
    msg.className = "lookup-msg err";
    return;
  }
  const selecionados = files.slice(0, vagas);
  msg.textContent = "Processando imagens…";
  msg.className = "lookup-msg";
  let pendentes = selecionados.length;
  selecionados.forEach(file => {
    const reader = new FileReader();
    reader.onload = () => {
      // comprime para manter o localStorage sob controle
      compressImage(reader.result, 1800, 0.82).then(dataUrl => {
        docs.push({ id: uid(), nome: file.name, dataUrl });
        if (--pendentes === 0) {
          // não deixa o armazenamento estourar: desfaz o lote se não couber
          if (JSON.stringify(state).length > RESP_DOCS_MAX_CHARS) {
            docs.splice(docs.length - selecionados.length, selecionados.length);
            msg.textContent = "Armazenamento cheio: use imagens menores ou remova outras.";
            msg.className = "lookup-msg err";
          } else {
            msg.textContent = `✓ ${selecionados.length} imagem(ns) adicionada(s).`;
            msg.className = "lookup-msg ok";
          }
          save(); renderRespDocs();
        }
      });
    };
    reader.readAsDataURL(file);
  });
}

function renderRespDocs() {
  const lista = $("#respDocsLista");
  if (!lista) return;
  const docs = garantirRespDocs();
  if (!docs.length) {
    lista.innerHTML = `<p class="muted">Nenhuma imagem enviada.</p>`;
    return;
  }
  lista.innerHTML = docs.map((d, i) => `
    <div class="resp-doc">
      <img src="${d.dataUrl}" alt="">
      <div class="resp-doc-info"><b>${i + 1}.</b> ${esc(d.nome || "imagem")}</div>
      <div class="resp-doc-acoes">
        <button type="button" class="btn" data-resp-move="${i}" data-dir="-1" ${i === 0 ? "disabled" : ""} title="Subir" aria-label="Subir">${ICONE_SETA_CIMA}</button>
        <button type="button" class="btn" data-resp-move="${i}" data-dir="1" ${i === docs.length - 1 ? "disabled" : ""} title="Descer" aria-label="Descer">${ICONE_SETA_BAIXO}</button>
        <button type="button" class="btn danger" data-resp-del="${i}" title="Remover">×</button>
      </div>
    </div>`).join("");
  lista.querySelectorAll("[data-resp-move]").forEach(b => b.addEventListener("click", () => {
    const i = +b.dataset.respMove, j = i + (+b.dataset.dir);
    if (j < 0 || j >= docs.length) return;
    const [item] = docs.splice(i, 1);
    docs.splice(j, 0, item);
    save(); renderRespDocs();
  }));
  lista.querySelectorAll("[data-resp-del]").forEach(b => b.addEventListener("click", () => {
    docs.splice(+b.dataset.respDel, 1);
    save(); renderRespDocs();
  }));
}

// ---------------- Responsável técnico (por modelo) ----------------
function renderResponsavelTecnico() {
  const wrap = $("#respTecWrap");
  if (!wrap) return;
  const opts = (RESP_TEC_OPTIONS[state.doc] || []).slice();
  // garante um valor válido para o modelo atual
  if (!opts.some(o => o.key === state.docInfo.respTec)) {
    state.docInfo.respTec = opts.length ? opts[0].key : "";
    save();
  }
  let html = `<div class="resp-options">`;
  opts.forEach(o => {
    const checked = state.docInfo.respTec === o.key ? "checked" : "";
    html += `<label class="radio"><input type="radio" name="respTec" value="${o.key}" ${checked}> ${esc(o.label)}</label>`;
  });
  html += `</div>`;

  if (state.docInfo.respTec === "manual") {
    html += `<div class="form-grid resp-fields">`;
    const labs = {
      respNome: "Nome",
      respTitulo: "Título / Profissão",
      respRegistro: "Registro (CRM/RQE/CREA/MTE)",
      respContato: "Contato",
      respExtra: "Registros adicionais",
    };
    RESP_FIELDS.forEach(f => {
      html += `<div class="fg"><label>${labs[f]}</label><input id="${f}" type="text"></div>`;
    });
    html += `</div>`;
    // documentos do responsável: só o PGR NR-01 tem o ANEXO V com as imagens
    if (state.doc === "pgr_nr01") {
      html += `<div class="resp-docs">
        <label class="btn primary file-label">📎 Enviar documento(s) do responsável
          <input type="file" id="respDocsInput" accept="image/*" multiple hidden>
        </label>
        <span id="respDocsMsg" class="lookup-msg"></span>
        <div id="respDocsLista" class="resp-docs-lista"></div>
        <p class="muted">As imagens entram no ANEXO V – IDENTIFICAÇÃO DO PROFISSIONAL ELABORADOR DO PGR, abaixo dos dados do responsável. A primeira fica na mesma página; as demais, uma por página.</p>
      </div>`;
    }
  } else {
    const p = RESP_TECS[state.docInfo.respTec];
    if (p) {
      html += `<div class="info-box resp-summary"><div class="elab-grid">`;
      html += `<div><b>Nome:</b> ${esc(p.nome)}</div>`;
      html += `<div><b>Título:</b> ${esc(p.titulo)}</div>`;
      html += `<div><b>Registro:</b> ${esc(p.registro)}</div>`;
      html += `<div><b>Contato:</b> ${esc(p.contato)}</div>`;
      if (p.extra) html += `<div><b>Outros:</b> ${esc(p.extra)}</div>`;
      html += `</div>`;
      if (state.doc === "pgr_nr01" && ANEXO_V_DOCS[state.docInfo.respTec]) {
        html += `<p class="muted" style="margin-top:6px;">O documento do responsável é incluído automaticamente no ANEXO V – IDENTIFICAÇÃO DO PROFISSIONAL ELABORADOR DO PGR.</p>`;
      }
      html += `</div>`;
    } else {
      html += `<p class="muted">Selecione um modelo na etapa 1 para definir o responsável técnico.</p>`;
    }
  }
  wrap.innerHTML = html;

  // seletor de profissional
  wrap.querySelectorAll("input[name=respTec]").forEach(r => {
    r.addEventListener("change", e => {
      state.docInfo.respTec = e.target.value;
      save();
      renderResponsavelTecnico();
    });
  });
  // campos manuais
  RESP_FIELDS.forEach(f => bindInput("#" + f, v => state.docInfo[f] = v));
  // documentos do responsável (opção manual)
  const docsInput = $("#respDocsInput");
  if (docsInput) {
    docsInput.addEventListener("change", onRespDocsUpload);
    renderRespDocs();
  }
}

function bindForms() {
  EMPRESA_FIELDS.forEach(f => bindInput("#" + f, v => {
    state.empresa[f] = v;
    if (f === "responsavel") {
      sincronizarResponsaveisEmpresa();
      renderPlanoAcao();
      if (state.doc) renderCronograma();
    }
  }));
  DOCINFO_FIELDS.forEach(f => bindInput("#" + f, v => state.docInfo[f] = v, v => {
    if (f === "dataElaboracao") { $("#cronoDataElab").value = v; if (state.doc) renderCronograma(); }
  }));
  $("#numMasc").addEventListener("input", e => { state.empresa.numMasc = +e.target.value || 0; save(); });
  $("#numFem").addEventListener("input", e => { state.empresa.numFem = +e.target.value || 0; save(); });
}
function bindInput(sel, setter, extra) {
  const el = $(sel);
  if (!el) return;
  el.addEventListener("input", e => { setter(e.target.value); save(); if (extra) extra(e.target.value); });
}
function fillForms() {
  EMPRESA_FIELDS.forEach(f => { const el = $("#" + f); if (el) el.value = state.empresa[f] || ""; });
  $("#numMasc").value = state.empresa.numMasc || 0;
  $("#numFem").value = state.empresa.numFem || 0;
  DOCINFO_FIELDS.forEach(f => { const el = $("#" + f); if (el) el.value = state.docInfo[f] || ""; });
  renderLogo();
}

/* ---------------- Logo do cliente ---------------- */
function onLogoUpload(e) {
  const file = (e.target.files || [])[0];
  if (!file) return;
  const msg = $("#logoMsg");
  msg.textContent = "Processando logo…";
  const reader = new FileReader();
  reader.onload = () => {
    // comprime para manter o localStorage sob controle; preserva transparência de PNG
    compressImage(reader.result, 500, 0.9).then(dataUrl => {
      state.empresa.logo = dataUrl;
      save(); renderLogo();
      msg.textContent = "✓ Logo do cliente adicionada.";
      msg.classList.add("ok");
    });
  };
  reader.readAsDataURL(file);
  e.target.value = "";
}

function renderLogo() {
  const wrap = $("#logoBox");
  if (!wrap) return;
  const msg = $("#logoMsg");
  if (msg) { msg.classList.remove("ok"); msg.textContent = ""; }
  const logo = state.empresa.logo || "";
  wrap.innerHTML = `
    <label class="btn ghost file-label">🖼️ Enviar logo
      <input type="file" id="logoInput" accept="image/*" hidden>
    </label>
    <div class="logo-preview" id="logoPreview"></div>
    <span class="muted">A logo do cliente, se houver, aparece na capa do documento.</span>`;
  const input = $("#logoInput");
  if (input) input.addEventListener("change", onLogoUpload);
  const prev = $("#logoPreview");
  if (logo) {
    prev.innerHTML = `<button class="del" id="logoDel" title="Remover logo">×</button><img src="${logo}" alt="Logo do cliente">`;
    $("#logoDel").addEventListener("click", () => {
      state.empresa.logo = "";
      save(); renderLogo();
    });
  } else {
    prev.innerHTML = `<span class="muted" style="font-size:12px">Sem logo</span>`;
  }
}

/* ---------------- Lookup CNPJ (Receita Federal) ---------------- */
$("#btnLookup").addEventListener("click", doLookup);
$("#lookupInput").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); doLookup(); } });

// Pré-validação local do CNPJ (14 dígitos + dígitos verificadores)
function validarCnpj(cnpj) {
  cnpj = cnpj.replace(/\D/g, "");
  if (cnpj.length !== 14) return { ok: false, motivo: "tamanho" };
  if (/^(\d)\1+$/.test(cnpj)) return { ok: false, motivo: "repetido" };
  const n = cnpj.split("").map(Number);
  const w1 = [5,4,3,2,9,8,7,6,5,4,3,2];
  const w2 = [6,5,4,3,2,9,8,7,6,5,4,3,2];
  let s1 = 0; for (let i = 0; i < 12; i++) s1 += n[i] * w1[i];
  let d1 = 11 - (s1 % 11); if (d1 >= 10) d1 = 0;
  if (d1 !== n[12]) return { ok: false, motivo: "dv1" };
  let s2 = 0; for (let i = 0; i < 13; i++) s2 += n[i] * w2[i];
  let d2 = 11 - (s2 % 11); if (d2 >= 10) d2 = 0;
  if (d2 !== n[13]) return { ok: false, motivo: "dv2" };
  return { ok: true };
}

// "Nome Próprio": caixa alta -> título, preposições em minúsculo (exceto 1ª palavra), siglas preservadas
function toNomeProprio(s) {
  if (!s) return "";
  const preposicoes = new Set(["de","da","do","das","dos","e","em","a","o","na","no"]);
  const siglas = ["LTDA","S/A","S.A.","ME","EPP","EIRELI","MEI"];
  const escRe = x => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const words = s.trim().split(/\s+/);
  let out = words.map((w, i) => {
    const low = w.toLowerCase();
    if (i > 0 && preposicoes.has(low)) return low;
    return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
  });
  let res = out.join(" ");
  siglas.forEach(sig => {
    // lookarounds de não-alfanumérico funcionam para siglas com pontuação (S.A., S/A)
    res = res.replace(new RegExp("(?<![A-Za-z0-9])" + escRe(sig) + "(?![A-Za-z0-9])", "gi"), sig);
  });
  return res;
}

function fmtCnpj(d) { d = d.replace(/\D/g, ""); if (d.length === 14) return d.slice(0,2)+"."+d.slice(2,5)+"."+d.slice(5,8)+"/"+d.slice(8,12)+"-"+d.slice(12); return d; }
function fmtCep(d) { d = d.replace(/\D/g, ""); if (d.length === 8) return d.slice(0,5)+"-"+d.slice(5); return d; }
function fmtTelefone(d) {
  d = d.replace(/\D/g, "");
  if (d.length === 11) return "("+d.slice(0,2)+") "+d.slice(2,3)+" "+d.slice(3,7)+"-"+d.slice(7);
  if (d.length === 10) return "("+d.slice(0,2)+") "+d.slice(2,6)+"-"+d.slice(6);
  return d;
}

// Preenche o formulário da empresa a partir dos dados mapeados
function preencherEmpresa(d) {
  const e = state.empresa;
  e.razaoSocial = toNomeProprio(d.razao) || e.razaoSocial;
  e.nomeFantasia = toNomeProprio(d.fantasia) || e.nomeFantasia;
  e.endereco = toNomeProprio(d.logradouro) || e.endereco;
  e.numero = d.numero || e.numero;
  e.bairro = toNomeProprio(d.bairro) || e.bairro;
  e.cidade = toNomeProprio(d.cidade) || e.cidade;
  // Complemento: campo separado, senão concatena ao endereço
  if ($("#complemento")) {
    e.complemento = toNomeProprio(d.complemento) || e.complemento;
  } else if (d.complemento) {
    e.endereco = (e.endereco ? e.endereco + " — " : "") + toNomeProprio(d.complemento);
  }
  e.cep = fmtCep(d.cep) || e.cep;
  e.uf = (d.uf || "").toUpperCase() || e.uf;
  e.cnpj = fmtCnpj($("#lookupInput").value) || e.cnpj;
  e.cnaeTexto = d.cnae || e.cnaeTexto;
  // Contatos: só preencher se vazio (não sobrescreve contatos já digitados)
  if (!e.telefone && d.telefone) e.telefone = fmtTelefone(d.telefone);
  if (!e.email && d.email) e.email = String(d.email).toLowerCase();
  fillForms();
}

async function doLookup() {
  const raw = $("#lookupInput").value.trim();
  const msg = $("#lookupMsg");
  const valid = $("#lookupValid");
  msg.className = "lookup-msg";
  valid.className = "lookup-valid";
  valid.textContent = "";
  if (!raw) { msg.textContent = "Digite um CNPJ para buscar."; msg.classList.add("err"); return; }

  // 1) Pré-validação local — não chama API se o CNPJ for inválido
  const cnpj = raw.replace(/\D/g, "");
  if (cnpj.length !== 14) {
    valid.textContent = "⚠ CNPJ inválido — são necessários 14 dígitos.";
    valid.classList.add("err"); msg.textContent = ""; return;
  }
  if (/^(\d)\1+$/.test(cnpj)) {
    valid.textContent = "⚠ CNPJ inválido — sequência numérica repetida.";
    valid.classList.add("err"); msg.textContent = ""; return;
  }
  const v = validarCnpj(cnpj);
  if (!v.ok) {
    valid.textContent = "⚠ Dígito verificador inválido.";
    valid.classList.add("err"); msg.textContent = ""; return;
  }
  valid.textContent = "✓ CNPJ válido.";
  valid.classList.add("ok");

  // 2) Consulta em cascata
  const btn = $("#btnLookup");
  btn.disabled = true; btn.textContent = "Buscando…";
  msg.textContent = "Consultando a Receita Federal…";
  let dados = null, fonte = "";

  // Primária: BrasilAPI
  try {
    const r = await fetch("https://brasilapi.com.br/api/cnpj/v1/" + cnpj, { headers: { "Accept": "application/json" } });
    if (r.ok) {
      const j = await r.json();
      if (j && j.razao_social) {
        dados = {
          razao: j.razao_social, fantasia: j.nome_fantasia,
          logradouro: j.logradouro, numero: j.numero, complemento: j.complemento,
          bairro: j.bairro, cep: j.cep, cidade: j.municipio, uf: j.uf,
          telefone: j.ddd_telefone_1, email: j.email,
          situacao: j.descricao_situacao_cadastral, simples: j.opcao_pelo_simples,
          cnae: j.cnae_fiscal_descricao
        };
        fonte = "BrasilAPI";
      }
    }
  } catch (e) {}

  // Fallback automático: CNPJá Open
  if (!dados) {
    try {
      const r = await fetch("https://open.cnpja.com/office/" + cnpj, { headers: { "Accept": "application/json" } });
      if (r.ok) {
        const j = await r.json();
        const c = j.company || {}, a = j.address || {};
        const ph = (j.phones && j.phones[0]) ? ((j.phones[0].area || "") + (j.phones[0].number || "")) : "";
        const em = (j.emails && j.emails[0]) ? j.emails[0].address : "";
        if (c.name || j.alias) {
          dados = {
            razao: c.name, fantasia: j.alias,
            logradouro: a.street, numero: a.number, complemento: a.details,
            bairro: a.district, cep: a.zip, cidade: a.city, uf: a.state,
            telefone: ph, email: em,
            situacao: (j.status && j.status.text) ? j.status.text : "",
            simples: c.simples ? c.simples.optant : null,
            cnae: (j.mainActivity && j.mainActivity.text) ? j.mainActivity.text : ""
          };
          fonte = "CNPJá";
        }
      }
    } catch (e) {}
  }

  btn.disabled = false; btn.textContent = "🔎 Buscar";

  // 3) Resultados e avisos
  if (dados) {
    preencherEmpresa(dados);
    save();
    const situacao = dados.situacao || "";
    const naoAtiva = situacao && situacao.toUpperCase().indexOf("ATIVA") === -1;
    if (naoAtiva) {
      msg.textContent = "⚠ Situação cadastral: " + situacao + ". Verifique antes de usar os dados. (" + fonte + ")";
      msg.className = "lookup-msg warn";
    } else {
      let texto = "✓ Dados localizados (" + fonte + "). Preenchido — confira e ajuste.";
      if (dados.simples === true) texto += " Empresa optante pelo Simples Nacional.";
      msg.textContent = texto;
      msg.className = "lookup-msg ok";
    }
  } else {
    msg.textContent = "⚠ Não conseguimos localizar o CNPJ (falha nas APIs ou sem internet). Preencha os campos manualmente — o app não trava.";
    msg.className = "lookup-msg err";
  }
}

/* ---------------- Tab 3: cargos / riscos / exames ---------------- */
$("#pdfInput").addEventListener("change", onPdfUpload);
$("#btnAdicionarCargo").addEventListener("click", () => {
  state.cargos.push(newCargo());
  renderCargos(); save();
});

function newCargo() {
  return {
    id: uid(),
    cargo: "", função: "", setor: "", local: "Matriz", cbo: "",
    numMasc: 1, numFem: 0,
    descAmbiente: DESCRICAO_AMBIENTE_PADRAO, descAtividades: "", horário: "",
    riscos: [], exames: [],
    epis: {}, // marcações do quadro de EPI: { [epiId]: "P" | "E" }
  };
}
const CODIGO_ESOCIAL_RISCO_PADRAO = "09.01.00";
const FONTES_CIRCUNSTANCIAS_PADRAO = "Desenvolvimento das atividades específicas da atribuição do cargo";
const LESOES_AGRAVOS_PADRAO = "Análise especifica";
function newRisco() {
  return { agente:"", codigoEsical:CODIGO_ESOCIAL_RISCO_PADRAO, grupo:"", tipoDeRisco:"", tipoDeExposicao:"", focoExame:"", lesoesAgravos:"", fontesCircunstancias:"", controlesExistentes:"", classificacao:"", meioAbsorcaoOrganismo:"", quantificacao:"", probabilidadeFrequencia:"", severidadeGravidade:"", nivelClassificacaoRisco:"" };
}
function newExame() {
  return { exame:"", codigoEsical:"", admissao:"", periodico:"", retorno:"", mudanca:"", demissao:"" };
}

/* Classes de cor para a célula de classificação (UI e documento) */
const RISK_CLASS_ORDER = ["FÍSICOS", "QUÍMICOS", "BIOLÓGICOS", "ERGONÔMICOS", "ACIDENTES"];
const CLASS_COLORS = {
  "FÍSICOS":   "#0F7A45",  /* verde */
  "QUÍMICOS":  "#C0392B",  /* vermelho */
  "BIOLÓGICOS":"#7B4B2A",  /* marrom */
  "ERGONÔMICOS":"#E8A33D", /* amarelo */
  "ACIDENTES": "#1F6FEB",  /* azul */
};
const MEIOS_ABSORCAO = [
  "Corpo inteiro",
  "Mãos e Braços",
  "Ondas sonoras",
  "Possíveis acidentes no decorrer das atividades do cargo",
  "Sobrecarga muscular em posturas inadequadas",
  "Via cutânea",
  "Vias aéreas",
  "Vias aéreas e cutânea",
];
const MEIO_ABSORCAO_MANUAL = "__preencher_manualmente__";
function meioAbsorcaoOptions(valor) {
  const manual = valor && !MEIOS_ABSORCAO.includes(valor);
  return `<option value="">Selecione</option>` + MEIOS_ABSORCAO.map(opcao =>
    `<option value="${esc(opcao)}" ${valor === opcao ? "selected" : ""}>${esc(opcao)}</option>`
  ).join("") + `<option value="${MEIO_ABSORCAO_MANUAL}" ${manual ? "selected" : ""}>Preencher manualmente</option>`;
}
const QUANTIFICACOES = ["À ser realizadas", "Qualitativo"];
const QUANTIFICACAO_MANUAL = "__preencher_manualmente__";
function quantificacaoOptions(valor) {
  const manual = valor && !QUANTIFICACOES.includes(valor);
  return `<option value="">Selecione</option>` + QUANTIFICACOES.map(opcao =>
    `<option value="${esc(opcao)}" ${valor === opcao ? "selected" : ""}>${esc(opcao)}</option>`
  ).join("") + `<option value="${QUANTIFICACAO_MANUAL}" ${manual ? "selected" : ""}>Preencher manualmente</option>`;
}
const FOCOS_EXAME_CLINICO = [
  "Alergias",
  "Análise específica",
  "Distúrbios osteomusculares",
  "Queimaduras",
  "Sistema auditivo",
  "Sistema respiratório",
];
const FOCO_EXAME_MANUAL = "__preencher_manualmente__";
function focoExameOptions(valor) {
  const manual = valor && !FOCOS_EXAME_CLINICO.includes(valor);
  return `<option value="">Selecione</option>` + FOCOS_EXAME_CLINICO.map(opcao =>
    `<option value="${esc(opcao)}" ${valor === opcao ? "selected" : ""}>${esc(opcao)}</option>`
  ).join("") + `<option value="${FOCO_EXAME_MANUAL}" ${manual ? "selected" : ""}>Preencher manualmente</option>`;
}
function classBg(cls) {
  if (!cls) return "#fff";
  return CLASS_COLORS[cls.trim().toUpperCase()] || "#fff";
}
function classCell(cls) {
  if (!cls) return "";
  const key = cls.trim().toUpperCase();
  return "class-" + key;
}
const CORES_NIVEL_RISCO = {
  trivial: { classe: "mr-aiha-trivial", fundo: "#34C6F5", texto: "#17212b" },
  toleravel: { classe: "mr-aiha-toleravel", fundo: "#92D14F", texto: "#17212b" },
  moderado: { classe: "mr-aiha-moderado", fundo: "#FFE280", texto: "#17212b" },
  substancial: { classe: "mr-aiha-substancial", fundo: "#FFC000", texto: "#17212b" },
  intoleravel: { classe: "mr-aiha-intoleravel", fundo: "#D13F3F", texto: "#fff" },
};
function estiloNivelRisco(valor) {
  const chave = String(valor || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toUpperCase().replace(/[^A-Z0-9]+/g, " ").trim();
  if (!chave) return null;
  // Níveis do modelo NR-01 e da matriz clássica NR-18 / NR-31.
  if (/\b(INTOLERAVEL|MUITO ALTO|CRITICO|CRITICA)\b/.test(chave)) return CORES_NIVEL_RISCO.intoleravel;
  if (/\b(SUBSTANCIAL|ALTO|GRAVE)\b/.test(chave)) return CORES_NIVEL_RISCO.substancial;
  if (/\b(MODERADO|MEDIO)\b/.test(chave)) return CORES_NIVEL_RISCO.moderado;
  if (/\b(TRIVIAL|MUITO BAIXO|LEVE)\b/.test(chave)) return CORES_NIVEL_RISCO.trivial;
  if (/\b(TOLERAVEL|BAIXO)\b/.test(chave)) return CORES_NIVEL_RISCO.toleravel;
  // Também aceita a pontuação numérica da matriz clássica: 4–8, 10–24,
  // 26–64, 80–128 e 160 ou mais.
  const pontuacao = String(valor ?? "").trim().match(/^\d+(?:[.,]\d+)?$/);
  if (pontuacao) {
    const valorNumerico = Number(pontuacao[0].replace(",", "."));
    if (valorNumerico >= 160) return CORES_NIVEL_RISCO.intoleravel;
    if (valorNumerico >= 80) return CORES_NIVEL_RISCO.substancial;
    if (valorNumerico >= 26) return CORES_NIVEL_RISCO.moderado;
    if (valorNumerico >= 10) return CORES_NIVEL_RISCO.toleravel;
    if (valorNumerico >= 4) return CORES_NIVEL_RISCO.trivial;
  }
  return null;
}
function classOptions(valor) {
  const opts = RISK_CLASS_ORDER.concat("");
  let out = "";
  opts.forEach(o => {
    const sel = (o === valor) ? "selected" : "";
    out += `<option value="${o}" ${sel}>${o || "— não classificada —"}</option>`;
  });
  return out;
}
/* Retorna a classificação do risco: se já estiver preenchida usa ela;
   senão, deriva do tipoDeRisco quando esse for uma categoria válida. */
function classificacaoDe(r) {
  if (r.classificacao && r.classificacao.trim()) return r.classificacao.trim().toUpperCase();
  const t = (r.tipoDeRisco || "").trim().toUpperCase();
  return RISK_CLASS_ORDER.includes(t) ? t : "";
}
/* Ordena cada planilha pela classificação do risco. A posição original é
   usada como desempate para preservar a ordem dos agentes da mesma classe;
   riscos sem classificação válida ficam ao final. Os índices originais são
   mantidos para que edição e exclusão continuem alterando o item correto. */
function riscosPorClassificacao(riscos) {
  return (riscos || [])
    .map((risco, indice) => ({ risco, indice }))
    .sort((a, b) => {
      const posA = RISK_CLASS_ORDER.indexOf(classificacaoDe(a.risco));
      const posB = RISK_CLASS_ORDER.indexOf(classificacaoDe(b.risco));
      const ordemA = posA === -1 ? RISK_CLASS_ORDER.length : posA;
      const ordemB = posB === -1 ? RISK_CLASS_ORDER.length : posB;
      return ordemA - ordemB || a.indice - b.indice;
    });
}

/* Reconstrói linhas de texto de uma página do pdf.js agrupando itens pela
   coordenada Y (transform[5]). Items no mesmo Y formam uma linha; Y diferente
   inicia uma nova linha. Isso preserva a estrutura de blocos do documento. */
function pageLines(items) {
  return agruparLinhas(itensPagina(items))
    .map(linha => juntarItensLinha(linha.itens))
    .filter(Boolean)
    .join("\n");
}

async function onPdfUpload(e) {
  const files = Array.from(e.target.files || []);
  const msg = $("#pdfMsg");
  if (!files.length) return;
  msg.textContent = "Extraindo texto dos PDFs…";
  msg.className = "lookup-msg";
  try {
    if (typeof pdfjsLib === "undefined") throw new Error("pdf.js não carregado");
    pdfjsLib.GlobalWorkerOptions.workerSrc = "js/pdf.worker.min.js";
    let allText = "";
    const paginas = []; // itens com posição (x, y) de cada página: usados para ler o quadro de EPI
    for (const file of files) {
      const buf = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
      let txt = "";
      for (let p = 1; p <= pdf.numPages; p++) {
        const page = await pdf.getPage(p);
        const content = await page.getTextContent();
        txt += pageLines(content.items) + "\n";
        paginas.push(itensPagina(content.items));
      }
      allText += "\n" + txt;
    }
    const parsed = parsePdfText(allText);
    const tinhaMarcacoesEpi = (state.cargos || []).some(c => c.epis && Object.keys(c.epis).length);
    if (parsed.length) state.cargos = parsed;
    garantirEpis();
    // EPIs do PDF: o quadro passa a ter só as colunas identificadas + as marcações por cargo
    const localizarCargo = criarLocalizadorCargosEpi(state.cargos);
    const dadosEpi = extrairEpisDoPdf(allText, paginas, localizarCargo);
    // os cargos são recriados a cada importação: sem EPI no PDF, as marcações anteriores somem
    if (tinhaMarcacoesEpi && parsed.length) dadosEpi.info.marcacoesAnteriores = true;
    const resEpi = aplicarEpisDoPdf(dadosEpi, localizarCargo, { substituir: true });
    renderCargos(); save();
    msg.textContent = mensagemImportacaoPdf(parsed.length, resEpi, dadosEpi.info);
    msg.classList.add(parsed.length || resEpi.colunas ? "ok" : "err");
  } catch (err) {
    msg.textContent = "⚠ Falha na extração: " + (err.message || err);
    msg.classList.add("err");
  }
  e.target.value = "";
}

/* Cabeçalho de página do modelo: o título do programa seguido do contato de
   quem emitiu o documento. Repete-se no topo de todas as páginas; sem removê-lo,
   o último campo antes da quebra de página absorve endereço, CNPJ, e-mail e
   telefone. A leitura se prende aos rótulos fixos (título e linhas de contato);
   o endereço sem rótulo só entra no bloco quando a linha seguinte é de contato. */
const RE_TITULO_PAGINA = /^(?:PGR|PCMSO)(?:\s+NR\s*-?\s*\d{1,2})?\s*[-–—]\s*Programa\b/i;
const RE_CONTATO_PAGINA = /^(?:CEP\s*:|CNPJ\s*:|E-?mail\s*:|Telefone\s*:|Tel\.?\s*:|Site\s*:|www\.|https?:\/\/)/i;
function semCabecalhoPagina(linhas) {
  const saida = [];
  for (let i = 0; i < linhas.length; i++) {
    if (!RE_TITULO_PAGINA.test(linhas[i])) { saida.push(linhas[i]); continue; }
    let j = i + 1;
    const limite = Math.min(linhas.length, i + 6);
    while (j < limite) {
      if (RE_CONTATO_PAGINA.test(linhas[j])) { j++; continue; }
      if (linhas[j + 1] !== undefined && RE_CONTATO_PAGINA.test(linhas[j + 1])) { j++; continue; }
      break;
    }
    i = j - 1;
  }
  return saida;
}

/* "AMBIENTES LEVANTADOS": a lista de ambientes do documento com a descrição de
   cada um. Retorna Map(nome normalizado → descrição). O cargo herda a descrição
   do ambiente informado em "Ambientes:". */
const normalizarAmbiente = texto => String(texto || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .toUpperCase().replace(/[^A-Z0-9]+/g, " ").trim();
const RE_MARCADOR_AMBIENTE = /^[\uf0c8\uf0a7\uf0b7•▪]\s+(.+)$/;
const RE_NOME_AMBIENTE = /^[A-ZÀ-Ú0-9][A-ZÀ-Ú0-9\s()\/.\-]{2,59}$/;
const RE_DESCRICAO_AMBIENTE = /descri[cç][aã]o do ambiente(?: de trabalho)?\s*:/i;
const RE_FIM_AMBIENTES = /^(?:CARGO\s+[A-ZÁÀÂÃÉÊÍÎÓÔÕÚÛÇÑ]|INVENTÁRIO DE RISCOS\b|RISCOS\s|CONTROLE MÉDICO\b|CRONOGRAMA\b|AMBIENTES LEVANTADOS\b)/;
function lerAmbientesLevantados(linhas) {
  const mapa = new Map();
  const inicios = [];
  linhas.forEach((l, i) => { if (/^AMBIENTES LEVANTADOS\b/i.test(l)) inicios.push(i); });
  // vários arquivos podem trazer a lista (PGR e PCMSO): a primeira descrição vale
  inicios.forEach(inicio => {
    const daSecao = new Map();
    const somar = (chave, texto) => {
      daSecao.set(chave, ((daSecao.get(chave) || "") + " " + texto).replace(/\s+/g, " ").trim());
    };
    let chave = "";
    let capturando = false;
    for (let i = inicio + 1; i < linhas.length; i++) {
      const linha = linhas[i];
      if (RE_FIM_AMBIENTES.test(linha)) break;
      const marcador = linha.match(RE_MARCADOR_AMBIENTE);
      if (marcador) {
        chave = normalizarAmbiente(marcador[1]);
        capturando = false;
        if (chave && !daSecao.has(chave)) daSecao.set(chave, "");
        continue;
      }
      const rotulo = linha.match(RE_DESCRICAO_AMBIENTE);
      if (rotulo) {
        if (!chave) continue;
        capturando = true;
        const resto = linha.slice(rotulo.index + rotulo[0].length).trim();
        if (resto) somar(chave, resto);
        continue;
      }
      // nome de ambiente sem marcador (quando o glifo não é extraído do PDF)
      const nomeSolto = !linha.includes(":") && RE_NOME_AMBIENTE.test(linha) && /[A-ZÀ-Ú]{3}/.test(linha);
      if (nomeSolto) {
        const nome = normalizarAmbiente(linha);
        capturando = false;
        if (nome && !daSecao.has(nome)) { chave = nome; daSecao.set(chave, ""); }
        continue;
      }
      if (capturando && chave) somar(chave, linha);
    }
    daSecao.forEach((descricao, nome) => {
      if (!mapa.has(nome) || (!mapa.get(nome) && descricao)) mapa.set(nome, descricao);
    });
  });
  return mapa;
}
function descricaoDoAmbiente(setor, mapa) {
  if (!mapa || !mapa.size) return "";
  const partes = String(setor || "").split(/[,;]|\s+E\s+/i).map(normalizarAmbiente).filter(Boolean);
  const descricoes = [];
  for (const parte of partes) {
    let chave = mapa.has(parte) ? parte : "";
    if (!chave) {
      // ambiente com complemento (ex.: "Caixa - Térreo"): aceita o nome contido mais longo
      const contidos = Array.from(mapa.keys()).filter(k => k && parte.includes(k));
      const maior = contidos.reduce((a, b) => (b.length > a.length ? b : a), "");
      if (maior && contidos.filter(k => k.length === maior.length).length === 1) chave = maior;
    }
    const descricao = chave ? mapa.get(chave) : "";
    if (descricao && !descricoes.includes(descricao)) descricoes.push(descricao);
  }
  return descricoes.join(" ");
}

/* Heuristic parser for dirceu system PDFs (best-effort, editable).
   Opera sobre linhas para preservar agrupamento de checkmarks/riscos. */
function parsePdfText(text) {
  // O pdf.js pode reunir dois agentes na mesma linha quando compartilham a
  // coordenada Y. Separa essas ocorrências antes de identificar os blocos.
  const lines = semCabecalhoPagina(text.split(/\r?\n/)
    .flatMap(l => l.split(/(?=\uf0c8\s+)/))
    .map(l => l.replace(/[ \t]+/g, " ").trim()));
  const cargos = [];
  const chaveRisco = r => (r.agente || "").trim().toUpperCase().replace(/\s+/g, " ") + "|" +
    (r.tipoDeRisco || "").trim().toUpperCase();
  const camposRisco = Object.keys(newRisco())
    .filter(campo => !["agente", "tipoDeRisco"].includes(campo))
    .concat(["metodologia", "descricaoAgente"]);
  const mesclarRisco = (base, novo) => {
    for (const campo of camposRisco) {
      const atual = base[campo];
      const valorNovo = novo[campo];
      if (valorNovo === undefined || valorNovo === null || String(valorNovo).trim() === "") continue;
      const vazio = atual === undefined || atual === null || String(atual).trim() === "";
      if (campo === "codigoEsical") {
        // O código padrão não pode impedir a cópia de um código real de outro bloco.
        if (vazio || (atual === CODIGO_ESOCIAL_RISCO_PADRAO && valorNovo !== CODIGO_ESOCIAL_RISCO_PADRAO)) {
          base[campo] = valorNovo;
        }
      } else if (vazio) {
        base[campo] = valorNovo;
      } else if (campo === "controlesExistentes" && String(valorNovo).includes(String(atual)) &&
        String(valorNovo).length > String(atual).length) {
        // Mantém a lista de medidas mais completa quando outro bloco traz a mesma lista com mais itens.
        base[campo] = valorNovo;
      }
    }
  };

  // Índices de início de bloco de cargo: linha que começa com "CARGO "
  // (exclui o índice de conteúdo, que não começa com "CARGO <letras>")
  const blockStarts = [];
  lines.forEach((l, i) => {
    if (/^CARGO\s+[A-ZÁÀÂÃÉÊÍÎÓÔÕÚÛÇÑ]/.test(l)) blockStarts.push(i);
  });
  if (!blockStarts.length) return [];

  // Descrição de cada ambiente (seção "AMBIENTES LEVANTADOS") e as descrições
  // que vierem dentro do próprio bloco do cargo.
  const descricaoPorAmbiente = lerAmbientesLevantados(lines);

  // Classificação de categoria de risco
  const catMap = {
    "ACIDENTES / MÉNICOS": "ACIDENTES",
    "ACIDENTES / MECÂNICOS": "ACIDENTES",
    "ERGONÔMICOS": "ERGONÔMICOS",
    "FÍSICOS": "FÍSICOS",
    "QUÍMICOS": "QUÍMICOS",
  };

  // Marcadores de sub-seção dentro de um bloco de cargo
  const isSec = (l) =>
    l.startsWith("CONTROLE MÉDICO -") ||
    /^AMBIENTES LEVANTADOS\b/i.test(l) ||
    l.startsWith("Ambientes:") || l.startsWith("Empregados:") ||
    l.startsWith("Atividades:") || l.startsWith("IQCT:") ||
    l.startsWith("RISCOS ") || l.startsWith("INVENTÁRIO DE RISCOS ") ||
    /CRONOGRAMA/i.test(l);   // cronograma: fim da área de riscos do cargo

  // Mapa de periodicidade dos checkmarks
  const periodoMap = [
    ["admissional", "admissao"],
    ["demissional", "demissao"],
    ["retorno ao trabalho", "retorno"],
    ["mudança de riscos", "mudanca"],
    ["periódico", "periodico"],
  ];

  blockStarts.forEach((bi, idx) => {
    const be = idx + 1 < blockStarts.length ? blockStarts[idx + 1] : lines.length;
    const block = lines.slice(bi, be);

    // Cabeçalho: "CARGO <X> - CBO: <n>" (ou "CARGO <X> - <Y>")
    const head = block[0];
    const headCbo = head.match(/^CARGO\s+(.+?)\s+[-–—]\s*CBO\s*:?\s*([\d.\-]+)\s*$/i);
    const headM = headCbo || head.match(/^CARGO\s+(.+?)\s+-\s+(.+)$/i);
    if (!headM) return;
    const cargoName = headM[1].trim();
    // O texto depois do " - " é o CBO. O setor vem da seção "Ambientes:".

    // Divide o bloco em sub-seções
    const secIdx = [];
    block.forEach((l, k) => { if (isSec(l)) secIdx.push(k); });
    const sections = [];
    secIdx.forEach((k, si) => {
      const end = si + 1 < secIdx.length ? secIdx[si + 1] : block.length;
      sections.push({ key: block[k], lines: block.slice(k, end) });
    });
    // Cabeçalho do cargo (antes da primeira sub-seção): contém introdução + exames
    const headLines = secIdx.length ? block.slice(1, secIdx[0]) : block.slice(1);

    const c = newCargo();
    c.cargo = cargoName;     // nome do cargo (antes do " - ")
    if (headCbo) c.cbo = headCbo[2];

    // Campos do bloco. O label e o valor podem estar na mesma linha
    // (pdf.js costuma juntar "Empregados: 3 pessoas..." em uma linha).
    const secValue = (sec, label, somentePrimeiraLinha) => {
      const first = sec.lines[0] || "";
      const restOfFirst = first.replace(new RegExp("^" + label + "\\s*"), "").trim();
      const following = somentePrimeiraLinha ? "" : sec.lines.slice(1).join(" ").trim();
      return (restOfFirst + " " + following).replace(/\s+/g, " ").trim();
    };
    const labelRe = /^(AMBIENTES LEVANTADOS\b|Ambientes:|Empregados:|Atividades:|IQCT:|CONTROLE MÉDICO|RISCOS |INVENTÁRIO DE RISCOS )/i;
    const introRe = /Abaixo estão listados|dados técnicos|ambientes e os riscos|cargo estão expostos/i;
    let descricaoAmbientePdf = "";
    const rotuloDescricaoAmbiente = /descri[cç][aã]o do ambiente(?: de trabalho)?\s*:/i;
    const separadoresDescricaoAmbiente = /AMBIENTES LEVANTADOS\b|Ambientes:|Empregados:|Atividades:|IQCT:|CONTROLE MÉDICO -|RISCOS (?:FÍSICOS|QUÍMICOS|BIOLÓGICOS|ERGONÔMICOS|ACIDENTES)\b|INVENTÁRIO DE RISCOS |CRONOGRAMA/i;
    const lerDescricaoAmbiente = linhas => {
      const valores = [];
      let capturando = false;
      for (const linha of linhas) {
        const rotulo = linha.match(rotuloDescricaoAmbiente);
        if (rotulo) {
          if (capturando) break;
          capturando = true;
          const trecho = linha.slice(rotulo.index + rotulo[0].length);
          const proximo = trecho.match(separadoresDescricaoAmbiente);
          const valor = (proximo ? trecho.slice(0, proximo.index) : trecho).trim();
          if (valor) valores.push(valor);
          if (proximo) break;
          continue;
        }
        if (!capturando) continue;
        const proximo = linha.match(separadoresDescricaoAmbiente);
        const valor = (proximo ? linha.slice(0, proximo.index) : linha).trim();
        if (valor) valores.push(valor);
        if (proximo) break;
      }
      return valores.join(" ").replace(/\s+/g, " ").trim();
    };
    for (let si = 0; si < sections.length; si++) {
      const sec = sections[si];
      if (/^AMBIENTES LEVANTADOS\b/i.test(sec.key)) {
        const valor = lerDescricaoAmbiente(sec.lines);
        if (valor) descricaoAmbientePdf = valor;
      } else if (sec.key.startsWith("Ambientes:")) {
        // O ambiente fica na linha do rótulo. As linhas seguintes só entram quando
        // são outros ambientes (há "Empregados:" depois) ou a continuação do nome.
        const proxima = sections[si + 1];
        const comEmpregados = !!(proxima && proxima.key.startsWith("Empregados:"));
        const naLinha = (sec.lines[0] || "").replace(/^Ambientes:\s*/, "").trim();
        let val = (!naLinha || comEmpregados) ? secValue(sec, "Ambientes:") : naLinha;
        const abre = (val.match(/\(/g) || []).length;
        const fecha = (val.match(/\)/g) || []).length;
        if (abre > fecha && sec.lines.length > 1 && /^\(/.test(sec.lines[1].trim())) {
          val = (val + " " + sec.lines[1].trim()).replace(/\s+/g, " ").trim();
        }
        if (val) {
          const ambiente = val.replace(/\(Ambiente Principal\)/gi, "").replace(/\s+/g, " ").trim();
          c.setor = ambiente;
          c.descAmbiente = ambiente;
        }
      } else if (sec.key.startsWith("Empregados:")) {
        const val = secValue(sec, "Empregados:");
        const h = val.match(/(\d+)\s*homens/i);
        const w = val.match(/(\d+)\s*mulher/i);
        if (h) c.numMasc = +h[1];
        if (w) c.numFem = +w[1];
      } else if (sec.key.startsWith("Atividades:")) {
        // O texto da atividade pode se envolver ao redor do label "Atividades:"
        // (pdf.js insere o label no meio do parágrafo). Captura o trecho após o
        // label + linhas seguintes, e prepend as linhas entre o rótulo anterior e
        // o label se forem texto de atividade.
        let val = secValue(sec, "Atividades:");
        const startK = secIdx[si];
        const secaoAnterior = sections[si - 1];
        if (startK > 0 && !(secaoAnterior && /^AMBIENTES LEVANTADOS\b/i.test(secaoAnterior.key))) {
          const kIni = si > 0 ? secIdx[si - 1] + 1 : 1;
          const anteriores = [];
          for (let k = startK - 1; k >= kIni; k--) {
            const linha = block[k];
            if (labelRe.test(linha) || introRe.test(linha)) break;
            if (linha.length > 10) anteriores.unshift(linha);
          }
          if (anteriores.length) val = (anteriores.join(" ") + " " + val).replace(/\s+/g, " ").trim();
        }
        if (val) c.descAtividades = val;
      } else if (sec.key.startsWith("IQCT:")) {
        const val = secValue(sec, "IQCT:");
        // ignora ruído numérico (ex: "100/100", números de página/índice)
        if (val && !/^[\d\s\/.,%]+$/.test(val)) {
          c.descAtividades = c.descAtividades ? (c.descAtividades + " " + val) : val;
        }
      }
    }
    if (descricaoAmbientePdf) c.descAmbiente = descricaoAmbientePdf;

    // Exames do cargo: varre o bloco todo (cabeçalho, Atividades, CONTROLE MÉDICO)
    const examNames = [];
    const examCodes = [];
    const examKeyRe = /Ocupacional|Audiometria|Espirometria|Otorrino|Avaliação Clínica|Exame[s]? /i;
    const grabExames = (src) => {
      for (const l of src) {
        // Código eSocial
        const cd = l.match(/Código\(s\)\s*eSocial:\s*(0\d{3})/i);
        if (cd) { examCodes.push(cd[1]); continue; }
        // Nome de exame: texto antes de ":" que contém palavra-chave de exame.
        // O ":" pode não estar no final da linha (pdf.js intercala com checkmarks).
        const nm = l.match(/^(.+?)\s*:(?=[^:]*$)/i);
        if (nm && examKeyRe.test(nm[1])) {
          const nome = nm[1].trim();
          if (/CONTROLE MÉDICO|Código|eSocial|Ambientes|Empregados|Atividades|IQCT|RISCOS|INVENTÁRIO/i.test(nome)) continue;
          if (nome.length < 4) continue;
          examNames.push(nome);
        }
      }
    };
    grabExames(block);

    // CONTROLE MÉDICO (PCMSO): checkmarks
    const controle = sections.find(s => s.key.startsWith("CONTROLE MÉDICO -"));
    let checkGroups = [];
    if (controle) {
      // Checkmarks: coleta todos na ordem e divide em grupos — cada grupo de
      // exame começa com "Admissional". Lida com a intercalação do pdf.js
      // (labels/códigos mesclados com os checkmarks).
      const all = [];
      for (const l of controle.lines.slice(1)) {
        if (/\uf00c/.test(l)) {
          const m = l.match(/\uf00c\s*Fazer (?:no|na)\s+(.+)$/i);
          if (m) all.push(m[1].trim().replace(/\*$/, ""));
        }
      }
      const groups = [];
      let cur = [];
      for (const label of all) {
        if (cur.length && /admissional/i.test(label)) {
          groups.push(cur);
          cur = [];
        }
        cur.push(label);
      }
      if (cur.length) groups.push(cur);
      checkGroups = groups;
    }

    // Monta exames associando checkmarks por conjunto
    const exames = examNames.map((nm, i) => {
      const ex = newExame();
      ex.exame = nm;
      ex.codigoEsical = examCodes[i] || examCodes[i - 1] || "";
      return ex;
    });
    if (exames.length) {
      for (let g = 0; g < exames.length; g++) {
        const grp = checkGroups[g] || checkGroups[checkGroups.length - 1] || [];
        for (const label of grp) {
          const key = label.toLowerCase();
          for (const [src, dst] of periodoMap) {
            if (key.includes(src)) exames[g][dst] = true;
          }
        }
      }
      c.exames = exames;
    }

    // Riscos: sub-seções RISCOS <CAT> / INVENTÁRIO DE RISCOS <CAT>
    const riscosPorChave = new Map();
    for (const sec of sections) {
      if (!(sec.key.startsWith("RISCOS ") || sec.key.startsWith("INVENTÁRIO DE RISCOS "))) continue;
      let cat = sec.key.replace(/^(RISCOS|INVENTÁRIO DE RISCOS)\s+/i, "");
      cat = cat.replace(/\s+-\s+.*$/, "").trim();
      const tipo = catMap[cat] || cat.toUpperCase();

      // Agentes: "\uf0c8 <Risco>". Cada leitura é limitada à próxima marca
      // para que fontes, danos e controles não sejam misturados entre riscos.
      const rotuloNivelRisco = "Nível do Risco\\s*:";
      const separadoresRisco = [
        "Exposição:", "Perigos, fontes e circunstâncias:",
        "Medidas administrativas ou de organização do trabalho:",
        "Medidas? de Prevenção:", "Possíveis danos à saúde:",
        "Metodologia:", "Descrição do Agente(?: Nocivo)?:",
        "Probabilidade:", "Severidade:", rotuloNivelRisco, "Estimativa:",
      ].join("|");
      const valorCampo = (texto, rotulo) => {
        const re = new RegExp(rotulo + "(.*?)(?=\\s+(?:" + separadoresRisco + ")|$)", "i");
        const m = texto.match(re);
        return m ? m[1].replace(/\s+/g, " ").trim() : "";
      };
      const nomeSemESocial = texto => texto.replace(/\s*eSocial:?(?:\s+(?:\d{2}\.){2,3}\d{2,3})?\s*$/i, "").trim();
      const dadosDoAgente = texto => {
        const inicio = texto.match(new RegExp("\\s+(?:" + separadoresRisco + ")", "i"));
        return (inicio ? texto.slice(0, inicio.index) : texto).trim();
      };
      const normalizarRisco = texto => texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .toUpperCase().replace(/[^A-Z0-9]+/g, " ").trim();
      const niveisRiscoPdf = ["Trivial", "Tolerável", "Moderado", "Substancial", "Intolerável"];
      const apenasNivelRisco = texto => {
        const encontrado = (texto || "").match(/\b(Trivial|Toler[aá]vel|Moderado|Substancial|Intoler[aá]vel)\b/i);
        if (!encontrado) return "";
        const chave = normalizarRisco(encontrado[1]);
        return niveisRiscoPdf.find(nivel => normalizarRisco(nivel) === chave) || "";
      };
      const nomesRiscosCargo = Array.from(new Set(block.filter(l => /^\uf0c8\s+/.test(l))
        .map(l => normalizarRisco(nomeSemESocial(dadosDoAgente(l.replace(/^\uf0c8\s+/, ""))))).filter(Boolean)))
        .sort((a, b) => b.length - a.length);
      /* True quando o trecho é só o nome do risco (ou uma lista de nomes de
         riscos do cargo): nesse caso o PDF não define uma fonte, e o campo
         recebe o texto padrão "Desenvolvimento das atividades específicas da
         atribuição do cargo" — o mesmo que o PCMSO traz para esses riscos. */
      const linhaSoContemRiscos = texto => {
        let restante = " " + normalizarRisco(texto) + " ";
        for (const nome of nomesRiscosCargo) {
          const alvo = " " + nome + " ";
          while (restante.includes(alvo)) restante = restante.replace(alvo, " ");
        }
        // Conectivos e pontuação entre nomes não transformam a linha em descrição.
        restante = restante.replace(/\bE\b/g, "");
        return !restante.replace(/[^A-Z0-9]/g, "");
      };
      const separadoresFontes = [
        "Exposição:", "Medidas administrativas ou de organização do trabalho:",
        "Medidas? de Prevenção:", "Possíveis danos à saúde:", "Metodologia:",
        "Descrição do Agente(?: Nocivo)?:", "Probabilidade:", "Severidade:", rotuloNivelRisco,
        "Estimativa:",
      ].join("|");
      const valorFontes = linhas => {
        const valores = [];
        let capturando = false;
        for (let indice = 0; indice < linhas.length; indice++) {
          const linha = linhas[indice];
          if (indice > 0 && /^\uf0c8\s+/.test(linha)) break;
          let trecho = linha;
          const rotulo = trecho.match(/Perigos, fontes e circunstâncias:/i);
          if (rotulo) {
            if (capturando) break;
            capturando = true;
            trecho = trecho.slice(rotulo.index + rotulo[0].length);
          }
          if (!capturando) continue;
          const proximo = trecho.match(new RegExp("(?:" + separadoresFontes + ")", "i"));
          let encerrar = false;
          if (proximo) {
            trecho = trecho.slice(0, proximo.index);
            encerrar = true;
          }
          trecho = trecho.trim();
          if (trecho && !linhaSoContemRiscos(trecho)) valores.push(trecho);
          if (encerrar) break;
        }
        return valores.join(" ").replace(/\s+/g, " ").trim();
      };
      for (let k = 0; k < sec.lines.length; k++) {
        const am = sec.lines[k].match(/^\uf0c8\s+(.+)$/);
        if (!am) continue;
        const linhaAgente = am[1].trim();
        // Os campos podem começar na mesma linha do agente. O nome e o código
        // são lidos somente no trecho anterior ao primeiro rótulo de campo.
        const dadosAgente = dadosDoAgente(linhaAgente);
        const codigoEncontrado = dadosAgente.match(/\s+eSocial:?\s+((?:\d{2}\.){2,3}\d{2,3})\s*$/i);
        // Remove o sufixo eSocial com ou sem código, sem alterar o nome do agente.
        const agente = nomeSemESocial(dadosAgente);
        if (/^PCMSO|^PGR|CEP:|CNPJ:|Telefone:|E-mail:|Programa/i.test(agente)) continue;
        if (agente.length < 2) continue;

        const r = newRisco();
        r.agente = agente;
        r.tipoDeRisco = tipo;
        if (codigoEncontrado) r.codigoEsical = codigoEncontrado[1];

        const proximoAgente = sec.lines.slice(k + 1).findIndex(l => /^\uf0c8\s+/.test(l));
        const fim = proximoAgente < 0 ? sec.lines.length : k + 1 + proximoAgente;
        const rest = sec.lines.slice(k, fim).join(" ");
        // Pontuação solta no fim do valor (ex.: "." de ornamento da página) não faz parte do dado.
        const limparValor = texto => String(texto || "").replace(/\s+[.,;]+$/, "").trim();
        const medidas = [
          valorCampo(rest, "Medidas administrativas ou de organização do trabalho:"),
          valorCampo(rest, "Medidas? de Prevenção:"),
        ].filter(Boolean);
        r.lesoesAgravos = limparValor(valorCampo(rest, "Possíveis danos à saúde:"));
        r.fontesCircunstancias = limparValor(valorFontes(sec.lines.slice(k, fim)));
        // "Controle Existentes" traz só as medidas; os possíveis danos ficam em "Lesões e Agravos".
        r.controlesExistentes = medidas.length > 1
          ? medidas.map((m, i) => (i < medidas.length - 1 ? m.replace(/[;.\s]+$/, "") : m)).join("; ")
          : (medidas[0] || "");
        r.tipoDeExposicao = limparValor(valorCampo(rest, "Exposição:"));
        r.probabilidadeFrequencia = limparValor(valorCampo(rest, "Probabilidade:"));
        r.severidadeGravidade = limparValor(valorCampo(rest, "Severidade:"));
        r.nivelClassificacaoRisco = apenasNivelRisco(valorCampo(rest, rotuloNivelRisco));
        r.metodologia = limparValor(valorCampo(rest, "Metodologia:"));
        r.descricaoAgente = limparValor(valorCampo(rest, "Descrição do Agente(?: Nocivo)?:"));
        // "Metodologia: Critério Qualitativo." → quantificação "Qualitativo"
        const criterio = r.metodologia.match(/\b(qualitativ[oa]|quantitativ[oa])\b/i);
        if (criterio) r.quantificacao = /^qualitativ/i.test(criterio[1]) ? "Qualitativo" : "Quantitativo";

        const key = chaveRisco(r);
        const existente = riscosPorChave.get(key);
        if (!existente) {
          riscosPorChave.set(key, r);
          c.riscos.push(r);
        } else {
          mesclarRisco(existente, r);
        }
      }
    }

    if (c.cargo || c.função || c.riscos.length || c.exames.length) {
      cargos.push(c);
    }
  });

  // Mescla blocos de mesmo cargo (ex: PCMSO + PGR usam os mesmos 9 cargos):
  // mantém um registro por nome de cargo, unindo riscos e exames.
  const byName = new Map();
  for (const c of cargos) {
    const key = (c.cargo || c.função || "").toUpperCase().trim();
    if (!key) continue;
    if (byName.has(key)) {
      const base = byName.get(key);
      // Riscos: une por agente+tipo e completa campos vazios com outras
      // ocorrências do mesmo risco em PCMSO/PGR ou em arquivos diferentes.
      const porRisco = new Map(base.riscos.map(r => [chaveRisco(r), r]));
      for (const r of c.riscos) {
        const k = chaveRisco(r);
        const existente = porRisco.get(k);
        if (!existente) {
          porRisco.set(k, r);
          base.riscos.push(r);
        } else {
          mesclarRisco(existente, r);
        }
      }
      // exames: complementa se a base não tem
      if (!base.exames.length && c.exames.length) base.exames = c.exames;
      // campos vazios na base são preenchidos pela cópia
      if (!base.setor && c.setor) base.setor = c.setor;
      const descricaoNova = c.descAmbiente && c.descAmbiente !== DESCRICAO_AMBIENTE_PADRAO;
      const descricaoBaseSubstituivel = !base.descAmbiente || base.descAmbiente === DESCRICAO_AMBIENTE_PADRAO || base.descAmbiente === base.setor;
      if (descricaoNova && descricaoBaseSubstituivel) base.descAmbiente = c.descAmbiente;
      if (!base.descAtividades && c.descAtividades) base.descAtividades = c.descAtividades;
      if (!base.numMasc && c.numMasc) base.numMasc = c.numMasc;
      if (!base.numFem && c.numFem) base.numFem = c.numFem;
    } else {
      byName.set(key, c);
    }
  }
  // Aplica os fallbacks somente após todas as mesclagens: os dados reais de
  // qualquer ocorrência do risco sempre prevalecem sobre os textos padrão.
  for (const cargo of byName.values()) {
    // Descrição do ambiente: a da lista "AMBIENTES LEVANTADOS" prevalece sobre o
    // texto provisório (nome do setor ou descrição padrão).
    const descricaoLista = descricaoDoAmbiente(cargo.setor, descricaoPorAmbiente);
    const atual = cargo.descAmbiente;
    if (descricaoLista && (!atual || atual === DESCRICAO_AMBIENTE_PADRAO || atual === cargo.setor)) {
      cargo.descAmbiente = descricaoLista;
    }
    for (const risco of cargo.riscos) {
      if (!String(risco.fontesCircunstancias || "").trim()) {
        risco.fontesCircunstancias = FONTES_CIRCUNSTANCIAS_PADRAO;
      }
      if (!String(risco.lesoesAgravos || "").trim()) {
        risco.lesoesAgravos = LESOES_AGRAVOS_PADRAO;
      }
    }
  }
  return Array.from(byName.values());
}

/* =====================================================================
   Leitura de EPIs do PDF importado
   ---------------------------------------------------------------------
   Três estratégias, nesta ordem:
   1) Quadro de distribuição de EPI (tabela): cabeçalho "FUNÇÕES" (ou
      nomes de EPI na vertical) e linhas de cargo com marcas P / E / "-".
      A posição X de cada item do pdf.js liga cada marca à coluna certa.
   2) Tabela "EPIS - <CARGO>" do PGR: uma linha por EPI, com o risco e a
      coluna "Utilizado". Todo EPI listado entra no quadro; o que está
      marcado como utilizado vira P (permanente) e o resto, "não se aplica".
   3) Listas de EPI dentro do bloco de cada cargo ("EPI: ...",
      "Equipamentos de Proteção Individual: ..."). Como não há P/E,
      essas são marcadas como P (permanente).
   Em todas, a leitura se prende aos rótulos e à posição das colunas: os
   nomes de EPI, de cargo e de setor entram como dados. O quadro não tem
   colunas padrão: depois da importação, só aparecem os EPIs identificados
   no PDF. */

/* Itens de texto de uma página com posição (x, y), tamanho e rotação. */
function itensPagina(items) {
  const out = [];
  for (const it of items || []) {
    const s = String(it.str || "").trim();
    if (!s) continue;
    const t = it.transform || [1, 0, 0, 1, 0, 0];
    out.push({
      s,
      x: Number(t[4]) || 0,
      y: Number(t[5]) || 0,
      w: Number(it.width) || 0,
      h: Number(it.height) || 0,
      rot: Math.atan2(Number(t[1]) || 0, Number(t[0]) || 1), // 0 = horizontal, ±π/2 = vertical
    });
  }
  return out;
}

function ehVertical(it) { return Math.abs(it.rot) >= 1.2; } // ~69°: exclui textos inclinados a 45°

/* Centro horizontal do item (texto vertical ocupa a altura da fonte em X). */
function centroItem(it) {
  if (ehVertical(it)) return it.rot > 0 ? it.x - it.h / 2 : it.x + it.h / 2;
  return it.x + it.w / 2;
}

/* Agrupa itens da mesma linha visual (coordenada Y próxima), de cima para baixo. */
function agruparLinhas(itens, tolerancia) {
  const tol = tolerancia || 2;
  const linhas = [];
  itens.slice().sort((a, b) => (b.y - a.y) || (a.x - b.x)).forEach(it => {
    const atual = linhas[linhas.length - 1];
    if (atual && Math.abs(it.y - atual.y) < tol) atual.itens.push(it);
    else linhas.push({ y: it.y, itens: [it] });
  });
  return linhas;
}

/* Texto de uma linha: junta os itens na ordem de X. Itens encostados entram sem
   espaço no meio — é o caso das ligaduras ("fi", "fl") que o pdf.js entrega em
   itens separados, e que senão virariam "especí fi ca". */
function juntarItensLinha(itens) {
  let texto = "";
  let fim = null;
  (itens || []).slice().sort((a, b) => a.x - b.x).forEach(it => {
    if (texto && (fim === null || it.x - fim > 1)) texto += " ";
    texto += it.s;
    fim = Math.max(fim === null ? it.x : fim, it.x + it.w);
  });
  return texto.replace(/\s+/g, " ").trim();
}

/* Chave de comparação: sem acento, maiúscula e sem pontuação. */
function normChaveEpi(s) {
  return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toUpperCase().replace(/[^A-Z0-9]+/g, " ").trim();
}

/* Tira marcadores, numeração, CA, datas e quantidades do nome do EPI. */
function limparNomeEpi(s) {
  return String(s || "")
    .replace(/^[\uf000-\uf8ff\u2022\u00b7\u25cf\u25aa\-–—*]+\s*/, "")
    .replace(/^\d+\s*[.)]\s*/, "")
    .replace(/\bC\.?\s*A\.?\s*[:\-]?\s*\d{2,}/gi, " ")
    .replace(/\(\s*\)/g, " ")
    .replace(/\bN[º°o]\s*[:\-]?\s*\d+/gi, " ")
    .replace(/\b\d{1,2}[\/.\-]\d{1,2}[\/.\-]\d{2,4}\b/g, " ")
    .replace(/\b\d{1,2}\/\d{4}\b/g, " ")
    .replace(/\b\d+\s*(?:un(?:id(?:ades?)?)?|par(?:es)?|kits?|pe[cç]as?)\b/gi, " ")
    .replace(/\b(?:data\s+de\s+)?validade\b/gi, " ")
    .replace(/\b(?:qtd\.?|quantidade)\b/gi, " ")
    .replace(/^(?:uso|utiliza[cç][aã]o|fornecimento|emprego)\s+d[eoa]s?\s+/i, "")
    .replace(/^(?:e|ou)\s+/i, "")
    .replace(/^[-–—/\s]+/, "")
    .replace(/[\s.,;:\-–—/]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/* Termos que indicam equipamento de proteção (usados para validar listas em texto). */
const EPI_PALAVRAS_CHAVE = [
  "BOTINA", "BOTA", "SAPATO", "TENIS", "CALCADO", "CAPACETE", "OCULOS", "PROTETOR", "LUVA", "MASCARA",
  "RESPIRADOR", "ABAFADOR", "AURICULAR", "CONCHA", "PLUG", "CINTO", "TALABARTE", "TRAVA QUEDA", "AVENTAL",
  "MANGA", "MANGUITO", "PERNEIRA", "CANELEIRA", "JOELHEIRA", "COTOVELEIRA", "DEDEIRA", "CREME", "SOLAR",
  "FPS", "REPELENTE", "COLETE", "REFLETIVO", "JALECO", "MACACAO", "TOUCA", "GORRO", "UNIFORME", "VESTIMENTA",
  "ROUPA", "CONJUNTO", "KIT", "CALCA", "CAMISA", "BLUSAO", "CAPA", "BAINHA", "SUSPENSOR", "ESCUDO", "VISEIRA",
  "FACE SHIELD", "FILTRO", "CARTUCHO", "SEMIFACIAL", "FACIAL", "AUTONOMO", "CILINDRO", "CHUVEIRO",
  "LAVA OLHOS", "SINALIZACAO", "CONE", "FITA", "LANTERNA", "RADIO", "APITO", "MOSQUETAO", "ANCORAGEM",
  "CORDA", "LINHA DE VIDA", "EPI", "E P I",
];
/* Palavra inteira (aceita plural), para "CAPA" não casar com "CAPACETE". */
const EPI_RE_PALAVRA_CHAVE = EPI_PALAVRAS_CHAVE.map(p => new RegExp("\\b" + p + "(?:S|ES|AS|OS|AIS)?\\b"));

function nomeEpiValido(nome, exigirPalavraChave) {
  const n = String(nome || "").trim();
  if (n.length < 3 || n.length > 70) return false;
  if (!/[A-Za-zÀ-ÿ]{3,}/.test(n)) return false;
  if (/[:;]/.test(n)) return false;
  if (n.split(/\s+/).length > 7) return false;
  const chave = normChaveEpi(n);
  if (!chave) return false;
  if (/^(EPI|EPIS|E P I|EQUIPAMENTO DE PROTECAO INDIVIDUAL|EQUIPAMENTOS DE PROTECAO INDIVIDUAIS|EQUIPAMENTO|EQUIPAMENTOS|INDIVIDUAL|INDIVIDUAIS|OUTRO|OUTROS|NENHUM|NENHUMA|NADA|NA|N A|SIM|NAO|NAO SE APLICA|SEM EPI|TOTAL|TOTAIS|LEGENDA|FUNCOES|FUNCAO|CARGO|CARGOS|SETOR|DESCRICAO|QUANTIDADE|VALIDADE|DATA|NOME|CA)$/.test(chave)) return false;
  // frases e rótulos de tabela não são nomes de EPI
  if (/\b(TORNAR|OBRIGATORI[OA]|OBRIGATORIEDADE|USO|UTILIZACAO|FORNECIMENTO|TREINAMENTO|CONFORME|QUADRO|DISTRIBUICAO|FICHA|RECEBI|TERMO|ASSINATURA|VALIDADE|QUANTIDADE|DESCRICAO|CODIGO|NIVEL|DEVE|DEVERA|PORTARIA|ARTIGO|CLT|NR)\b/.test(chave)) return false;
  if (exigirPalavraChave && !EPI_RE_PALAVRA_CHAVE.some(re => re.test(chave))) return false;
  return true;
}

/* P / E / "-" (e equivalentes) → valor da célula; null = não é marca. */
function valorMarcaEpi(token) {
  const t = String(token || "").toUpperCase().replace(/[.\s]/g, "");
  if (t === "P") return "P";
  if (t === "E") return "E";
  if (t === "X") return "P"; // "X" = usa o EPI: interpretado como permanente
  if (["-", "–", "—", "‐", "‑", "−", "N", "NA", "N/A", "NAO", "SEM"].includes(t)) return "";
  return null;
}

/* Quebra uma lista em texto ("botina, óculos e luva") em nomes válidos. */
function partesListaEpi(texto) {
  const partes = [];
  String(texto || "").split(/[,;\n]/).forEach(pedaco => {
    const p = limparNomeEpi(pedaco);
    if (!p) return;
    if (/\s+(?:e|ou)\s+/i.test(p)) {
      const sub = p.split(/\s+(?:e|ou)\s+/i).map(limparNomeEpi).filter(Boolean);
      if (sub.length > 1 && sub.every(s => nomeEpiValido(s, true))) { sub.forEach(s => partes.push(s)); return; }
    }
    if (nomeEpiValido(p, true)) partes.push(p);
  });
  return partes.map(p => p.charAt(0).toUpperCase() + p.slice(1));
}

function cortarFrase(s) {
  const texto = String(s || "");
  const m = texto.match(/\.\s+(?=[A-ZÁÀÂÃÉÊÍÎÓÔÕÚÛÇÑ])/);
  return m ? texto.slice(0, m.index) : texto;
}

const RE_ANCORA_FUNCOES = /^(FUN[CÇ][OÕ]ES|FUN[CÇ][AÃ]O|CARGOS?)$/i;
const RE_TITULO_QUADRO_EPI = /QUADRO\s+DE\s+(?:DISTRIBUI[CÇ][AÃ]O\s+DE\s+)?EPI/i;

/* Itens que podem ser títulos das colunas de EPI de um quadro nesta página. */
function candidatosCabecalhoEpi(itens, ancora) {
  if (!ancora) {
    // sem rótulo "FUNÇÕES": só considera a página se ela tiver o título do quadro
    return itens.some(it => RE_TITULO_QUADRO_EPI.test(it.s)) ? itens.filter(ehVertical) : [];
  }
  const cx = centroItem(ancora);
  // texto horizontal: mesma linha do rótulo "FUNÇÕES" (ou logo abaixo)
  const horizontais = itens.filter(it => it !== ancora && !ehVertical(it) &&
    it.y <= ancora.y + 3 && it.y >= ancora.y - 40 && centroItem(it) > cx);
  // texto vertical: agrupa por X (uma coluna pode ter o nome quebrado em vários trechos);
  // o grupo entra se cruza a linha do rótulo ou a faixa vertical de um grupo já aceito
  const grupos = [];
  itens.filter(it => ehVertical(it) && it.x > cx).forEach(it => {
    const g = grupos.find(g => Math.abs(g.x - it.x) <= 3);
    if (g) g.itens.push(it); else grupos.push({ x: it.x, itens: [it] });
  });
  const extensao = g => {
    const bases = g.itens.map(it => (it.rot > 0 ? it.y : it.y - it.w));
    const topos = g.itens.map(it => (it.rot > 0 ? it.y + it.w : it.y));
    return { base: Math.min(...bases), topo: Math.max(...topos) };
  };
  const aceitos = [];
  let mudou = true;
  while (mudou) {
    mudou = false;
    grupos.forEach(g => {
      if (g.aceito) return;
      const e = extensao(g);
      const naLinha = e.base <= ancora.y + 6 && e.topo >= ancora.y - 6;
      const naFaixa = e.base >= ancora.y - 55 && aceitos.some(a => {
        const ea = extensao(a);
        return e.base <= ea.topo + 6 && e.topo >= ea.base - 6;
      });
      if (naLinha || naFaixa) { g.aceito = true; aceitos.push(g); mudou = true; }
    });
  }
  return horizontais.concat(aceitos.flatMap(g => g.itens));
}

/* Transforma os candidatos em colunas ordenadas pela posição X.
   Um nome de EPI pode vir quebrado em vários itens do pdf.js (ou em várias linhas
   dentro da célula): itens de mesmo X são emendados antes de validar o nome. */
function colunasDoCabecalho(candidatos) {
  const grupos = [];
  candidatos.slice().sort((a, b) => a.x - b.x).forEach(it => {
    const vertical = ehVertical(it);
    const g = grupos.find(g => ehVertical(g.itens[0]) === vertical && Math.abs(g.x - it.x) <= (vertical ? 3 : 8));
    if (g) g.itens.push(it); else grupos.push({ x: it.x, itens: [it] });
  });
  const colunas = [];
  grupos.forEach(g => {
    const vertical = ehVertical(g.itens[0]);
    const sobe = g.itens[0].rot > 0; // vertical anti-horário: lê de baixo para cima
    const ordenados = g.itens.slice().sort((a, b) => vertical ? (sobe ? a.y - b.y : b.y - a.y) : b.y - a.y);
    let nome = "";
    let fim = null;
    ordenados.forEach(it => {
      if (!vertical) { nome += (nome ? " " : "") + it.s; return; }
      // trechos emendados do mesmo nome vêm sem espaço entre si
      const termino = sobe ? it.y + it.w : it.y - it.w;
      if (nome && (fim === null || Math.abs(it.y - fim) > 3)) nome += " ";
      nome += it.s;
      fim = termino;
    });
    nome = limparNomeEpi(nome);
    const chave = normChaveEpi(nome);
    if (!nomeEpiValido(nome, false) || valorMarcaEpi(nome) !== null) return;
    const centros = g.itens.map(centroItem);
    colunas.push({
      nome, chave, vertical,
      cx: centros.reduce((s, v) => s + v, 0) / centros.length,
      x0: Math.min(...g.itens.map(it => it.x)),
      x1: Math.max(...g.itens.map(it => it.x + (vertical ? 0 : it.w))),
      y: Math.min(...g.itens.map(it => it.y)),
    });
  });
  // um título horizontal que abrange duas ou mais colunas não é uma coluna
  const semAbrangencia = colunas.filter(c => c.vertical ||
    colunas.filter(o => o !== c && o.cx >= c.x0 - 2 && o.cx <= c.x1 + 2).length < 2);
  const unicas = [];
  const vistas = new Set();
  semAbrangencia.sort((a, b) => a.cx - b.cx).forEach(c => {
    if (vistas.has(c.chave)) return;
    vistas.add(c.chave);
    unicas.push(c);
  });
  return unicas;
}

/* Lê um quadro de distribuição de EPI de uma página, a partir de um rótulo "FUNÇÕES".
   Retorna { colunas, registros: [{ nome, marcas: Map(coluna → valor) }] } ou null. */
function lerQuadroComAncora(itens, ancora, temTitulo, localizarCargo) {
  const colunas = colunasDoCabecalho(candidatosCabecalhoEpi(itens, ancora));
  if (!colunas.length) return null;
  if (!ancora && colunas.length < 2) return null;
  const yLimite = Math.min(...colunas.map(c => c.y)) - 2;
  const espacamento = colunas.length > 1
    ? Math.min(...colunas.slice(1).map((c, i) => c.cx - colunas[i].cx))
    : 30;
  const tol = Math.max(10, espacamento / 2);
  const limiteNome = colunas[0].cx - tol;
  const colunaMaisProxima = x => {
    let melhor = -1, dist = Infinity;
    colunas.forEach((c, i) => { const d = Math.abs(c.cx - x); if (d < dist) { dist = d; melhor = i; } });
    return dist <= tol ? melhor : -1;
  };
  const linhas = agruparLinhas(itens.filter(it => it.y < yLimite));
  const registros = [];
  let pendente = "";
  let interpretouX = false;
  let temMarcas = false;
  for (const linha of linhas) {
    const ordenados = linha.itens.slice().sort((a, b) => a.x - b.x);
    const marcas = new Map();
    ordenados.filter(it => centroItem(it) >= limiteNome).forEach(it => {
      const tokens = it.s.split(/\s+/).filter(Boolean);
      const valores = tokens.map(valorMarcaEpi);
      if (!tokens.length || valores.some(v => v === null)) return;
      if (tokens.some(t => t.toUpperCase() === "X")) interpretouX = true;
      if (valores.length > 1) {
        // várias marcas no mesmo item: atribui em sequência a partir da coluna mais próxima
        let idx = colunaMaisProxima(it.x);
        if (idx < 0) idx = 0;
        valores.forEach(v => { if (idx < colunas.length) { marcas.set(idx, v); temMarcas = true; idx++; } });
      } else {
        const idx = colunaMaisProxima(centroItem(it));
        if (idx >= 0) { marcas.set(idx, valores[0]); temMarcas = true; }
      }
    });
    const nome = ordenados.filter(it => centroItem(it) < limiteNome)
      .map(it => it.s).join(" ").replace(/\s+/g, " ").trim();
    if (!nome) {
      // linha só com marcas: continuação de um nome quebrado na linha anterior
      if (marcas.size && pendente) { registros.push({ nome: pendente, marcas }); pendente = ""; }
      continue;
    }
    if (/^(LEGENDA|ANEXO|TOTAL|TOTAIS)\b/i.test(nome)) break;
    if (/^SETOR\b/i.test(nome)) { pendente = ""; continue; }
    if (marcas.size) {
      const completo = pendente ? pendente + " " + nome : nome;
      let alvo = "";
      if (localizarCargo.exato(completo).length) alvo = completo;
      else if (localizarCargo.exato(nome).length) alvo = nome;
      else if (!pendente && localizarCargo(nome).length) alvo = nome; // só por contenção, sem trecho pendente
      if (alvo) registros.push({ nome: alvo, marcas });
      pendente = "";
    } else if (localizarCargo.exato(nome).length) {
      pendente = "";
    } else {
      pendente = nome;
    }
  }
  // sem o título do quadro, só aceita a tabela se houver marcas P / E / "-" nas linhas
  // (evita tomar por quadro uma ficha de cargo com o rótulo "Cargo" e valores ao lado)
  if (!temTitulo && !temMarcas) return null;
  return { colunas, registros, interpretouX };
}

/* Procura o quadro em uma página: tenta cada rótulo "FUNÇÕES" e, depois, só os títulos verticais. */
function lerQuadroEpi(itens, localizarCargo) {
  const temTitulo = itens.some(it => RE_TITULO_QUADRO_EPI.test(it.s));
  const ancoras = itens.filter(it => !ehVertical(it) && RE_ANCORA_FUNCOES.test(it.s));
  const tentativas = ancoras.length ? ancoras.map(a => [a]) : [[null]];
  for (const [ancora] of tentativas) {
    const quadro = lerQuadroComAncora(itens, ancora, temTitulo, localizarCargo);
    if (quadro) return quadro;
  }
  return null;
}

/* ---------------------------------------------------------------------
   Tabela "EPIS - <CARGO>" (PGR): cada linha traz o EPI (com o CA), o risco
   que justifica o uso e a coluna "Utilizado" (marca de verificação). Um EPI
   pode ocupar várias linhas de risco, e a tabela pode seguir na página
   seguinte. A leitura se apoia só nos rótulos do cabeçalho e na posição
   das colunas: nomes de EPI, de risco e de cargo entram como dados. */
const RE_TABELA_EPI_CABECALHO = /^E\.?P\.?I\.?S?\s*[-–—]\s*(.+)$/i;
const RE_TABELA_EPI_RISCO = /^RISCOS?$/i;
const RE_TABELA_EPI_UTILIZADO = /^UTILIZAD[OA]S?$/i;
const RE_TABELA_EPI_FIM = /^(?:CARGO\s+[A-ZÁÀÂÃÉÊÍÎÓÔÕÚÛÇÑ]|INVENT[AÁ]RIO\s+DE\s+RISCOS\b|RISCOS\s+\S|CONTROLE\s+M[EÉ]DICO\b|CRONOGRAMA\b|AMBIENTES\s+LEVANTADOS\b)/i;
const RE_MARCA_UTILIZADO = /^[\uf00c\uf00e\u2713\u2714\u2611\u221a]+$/;
/* No modelo, a continuação de um nome quebrado fica a ~12 pt da linha anterior
   e a de EPIs diferentes a 17 pt ou mais. */
const EPI_TABELA_LINHAS_JUNTAS = 15;
/* Espaçamento mínimo entre a célula do EPI e a do risco (as colunas ficam a
   mais de 200 pt uma da outra; dentro do nome os vãos são de poucos pontos). */
const EPI_TABELA_VAO_CELULA = 20;

/* Marca da coluna "Utilizado": true = usa, false = não usa, null = não é marca. */
function valorUtilizadoEpi(token) {
  const t = String(token || "").trim();
  if (!t) return null;
  if (RE_MARCA_UTILIZADO.test(t)) return true;
  const chave = normChaveEpi(t);
  if (chave === "X" || chave === "SIM" || chave === "S") return true;
  if (chave === "N" || chave === "NA" || chave === "NAO" || chave === "SEM" || /^[-–—]+$/.test(t)) return false;
  return null;
}

/* Nome na célula da tabela "EPIS - <CARGO>": a posição já diz que é um EPI, então
   a validação é frouxa (nomes longos são aceitos); só se descartam textos que
   não podem ser nome: marcas, rótulos e frases com dois-pontos. */
function nomeEpiDeTabelaValido(nome) {
  const n = String(nome || "").trim();
  if (n.length < 3 || n.length > 120) return false;
  if (!/[A-Za-zÀ-ÿ]{3,}/.test(n)) return false;
  if (/[:;]/.test(n)) return false;
  if (n.split(/\s+/).length > 12) return false;
  if (valorMarcaEpi(n) !== null) return false;
  const chave = normChaveEpi(n);
  if (!chave) return false;
  return !/^(EPI|EPIS|E P I|EQUIPAMENTO|EQUIPAMENTOS|INDIVIDUAL|INDIVIDUAIS|TOTAL|TOTAIS|LEGENDA|RISCO|RISCOS|UTILIZADO|UTILIZADOS|NENHUM|NENHUMA|NADA|NAO SE APLICA|SEM EPI)$/.test(chave);
}

/* Lê as linhas da tabela entre o cabeçalho e a próxima seção do documento.
   Retorna { cargo, epis: [{ nome, usado }], xEsq, xUtil } ou null. */
function lerCorpoTabelaEpi(itens, cfg) {
  const { cargo, xUtil, yTopo } = cfg;
  // a tabela termina na próxima seção (ou no cabeçalho da tabela seguinte)
  let yBase = cfg.yFim;
  itens.forEach(it => {
    if (it.y < yTopo && it.y > yBase && it.x < xUtil && RE_TABELA_EPI_FIM.test(it.s)) yBase = it.y;
  });
  const corpo = itens.filter(it => it.y < yTopo && it.y > yBase);
  // primeira coluna: as linhas começam na margem da célula; o nome termina no maior
  // vão da linha (a coluna "Utilizado" fica de fora para não ser tomada pelo maior vão)
  const esquerda = corpo.filter(it => it.x < xUtil);
  if (!esquerda.length) return null;
  const xEsq = Math.min(...esquerda.map(it => it.x));
  const linhasNome = agruparLinhas(esquerda).map(linha => {
    const ordenados = linha.itens.slice().sort((a, b) => a.x - b.x);
    if (!ordenados.length || ordenados[0].x < xEsq - 5 || ordenados[0].x > xEsq + 40) return null;
    let corte = ordenados.length;
    let maiorVao = 0;
    for (let i = 1; i < ordenados.length; i++) {
      const vao = ordenados[i].x - (ordenados[i - 1].x + ordenados[i - 1].w);
      if (vao > maiorVao) { maiorVao = vao; corte = i; }
    }
    if (maiorVao < EPI_TABELA_VAO_CELULA) corte = ordenados.length;
    return { y: linha.y, texto: juntarItensLinha(ordenados.slice(0, corte)) };
  }).filter(Boolean);
  // coluna "Utilizado"
  const marcas = corpo.filter(it => it.x >= xUtil)
    .map(it => ({ y: it.y, usado: valorUtilizadoEpi(it.s) }))
    .filter(m => m.usado !== null);
  // sem cabeçalho na página, só continua a tabela se houver marca "Utilizado"
  if (!linhasNome.length || (cfg.exigirMarcas && !marcas.length)) return null;
  // nome quebrado em duas linhas dentro da célula
  const nomes = [];
  linhasNome.forEach(l => {
    const ant = nomes[nomes.length - 1];
    if (ant && ant.y - l.y <= EPI_TABELA_LINHAS_JUNTAS) {
      ant.texto += " " + l.texto;
      ant.somaY += l.y;
      ant.n++;
      ant.y = ant.somaY / ant.n;
    } else {
      nomes.push({ y: l.y, somaY: l.y, n: 1, texto: l.texto });
    }
  });
  const validos = nomes.map(n => ({ y: n.y, nome: limparNomeEpi(n.texto) }))
    .filter(n => nomeEpiDeTabelaValido(n.nome));
  // cada marca "Utilizado" pertence ao EPI mais próximo na vertical (o nome fica
  // centralizado na célula, entre as linhas de risco que ele cobre)
  const usados = new Set();
  marcas.filter(m => m.usado).forEach(m => {
    let melhor = -1;
    let dist = Infinity;
    validos.forEach((n, i) => {
      const d = Math.abs(n.y - m.y);
      if (d < dist) { dist = d; melhor = i; }
    });
    if (melhor >= 0) usados.add(melhor);
  });
  // todo EPI listado é identificado no PDF; "usado" diz se a coluna "Utilizado" está marcada
  const epis = validos.map((n, i) => ({ nome: n.nome, usado: usados.has(i) }));
  return epis.length ? { cargo, epis, xEsq, xUtil } : null;
}

/* Lê as tabelas "EPIS - <CARGO>" de uma página. Sem cabeçalho na página, só
   continua a tabela da página anterior (mesmas colunas). */
function lerTabelasEpiPagina(itens, anterior) {
  const cabecalhos = [];
  agruparLinhas(itens).forEach(linha => {
    const ordenados = linha.itens.slice().sort((a, b) => a.x - b.x);
    const colUtil = ordenados.find(it => RE_TABELA_EPI_UTILIZADO.test(it.s));
    if (!colUtil) return;
    const colRisco = ordenados.find(it => RE_TABELA_EPI_RISCO.test(it.s));
    const esquerda = ordenados.filter(it => it.x < (colRisco ? colRisco.x : colUtil.x));
    const achado = juntarItensLinha(esquerda).match(RE_TABELA_EPI_CABECALHO);
    if (!achado) return;
    cabecalhos.push({ y: linha.y, cargo: achado[1].trim(), esquerda, colRisco, colUtil });
  });
  const tabelas = [];
  if (cabecalhos.length) {
    cabecalhos.forEach((cab, i) => {
      const xUtil = cab.colRisco
        ? (cab.colRisco.x + cab.colRisco.w + cab.colUtil.x) / 2
        : cab.colUtil.x - 10;
      const yFim = i + 1 < cabecalhos.length ? cabecalhos[i + 1].y : -Infinity;
      const t = lerCorpoTabelaEpi(itens, { cargo: cab.cargo, xUtil, yTopo: cab.y - 2, yFim, exigirMarcas: false });
      if (t) tabelas.push(t);
    });
  } else if (anterior) {
    const t = lerCorpoTabelaEpi(itens, {
      cargo: anterior.cargo, xUtil: anterior.xUtil, yTopo: Infinity, yFim: -Infinity, exigirMarcas: true,
    });
    if (t) tabelas.push(t);
  }
  return tabelas;
}

const RE_EPI_ROTULO = "(?:EQUIPAMENTOS?\\s+DE\\s+PROTE[CÇ][AÃ]O\\s+INDIVIDUA(?:L|IS)|E\\.?P\\.?I\\.?['’]?S?)\\s*" +
  "(?:UTILIZAD[OA]S?|FORNECID[OA]S?|NECESS[AÁ]RI[OA]S?|RECOMENDAD[OA]S?|EXIGID[OA]S?|DO\\s+CARGO|DA\\s+FUN[CÇ][AÃ]O)?\\s*" +
  "(?:\\(\\s*E\\.?P\\.?I\\.?['’]?S?\\s*\\)\\s*)?(?::|[-–/])\\s*";
const RE_EPI_ROTULO_INICIO = new RegExp("^" + RE_EPI_ROTULO + "(.*)$", "i");
const RE_EPI_ROTULO_MEIO = new RegExp(RE_EPI_ROTULO, "gi");
const RE_EPI_ROTULO_SOZINHO = /^(?:EQUIPAMENTOS?\s+DE\s+PROTE[CÇ][AÃ]O\s+INDIVIDUA(?:L|IS)|E\.?P\.?I\.?['’]?S?)\s*(?:\(\s*E\.?P\.?I\.?['’]?S?\s*\)\s*)?:?\s*$/i;
/* Cabeçalho da tabela "EPIS - <CARGO> Risco Utilizado": não é rótulo de lista. */
const RE_TABELA_EPI_LINHA = /^E\.?P\.?I\.?S?\s*[-–—]\s*.*\bRISCOS?\s+UTILIZAD[OA]S?\s*$/i;

/* Listas de EPI dentro do bloco de cada cargo: Map(chave do cargo → [nomes]). */
function extrairListasEpiPorCargo(texto) {
  const linhas = String(texto || "").split(/\r?\n/).map(l => l.replace(/[ \t]+/g, " ").trim());
  const indices = [];
  linhas.forEach((l, i) => { if (/^CARGO\s+[A-ZÁÀÂÃÉÊÍÎÓÔÕÚÛÇÑ]/.test(l)) indices.push(i); });
  const mapa = new Map();
  indices.forEach((bi, idx) => {
    const fim = idx + 1 < indices.length ? indices[idx + 1] : linhas.length;
    const bloco = linhas.slice(bi, fim);
    const cab = bloco[0].match(/^CARGO\s+(.+?)\s+-\s+(.+)$/i);
    if (!cab) return;
    const chave = normChaveEpi(cab[1]);
    if (!chave) return;
    const nomes = [];
    const consumir = k => {
      for (let j = k + 1; j < bloco.length && j <= k + 15 && nomes.length < 30; j++) {
        const partes = partesListaEpi(bloco[j]);
        if (!partes.length) break;
        partes.forEach(p => nomes.push(p));
      }
    };
    for (let k = 1; k < bloco.length; k++) {
      const l = bloco[k];
      if (RE_TABELA_EPI_LINHA.test(l)) continue;
      if (RE_EPI_ROTULO_SOZINHO.test(l)) { consumir(k); continue; }
      const inicio = l.match(RE_EPI_ROTULO_INICIO);
      if (inicio) {
        const resto = cortarFrase(inicio[1]);
        const partes = partesListaEpi(resto);
        partes.forEach(p => nomes.push(p));
        if (!partes.length || /[,;]\s*$/.test(resto)) consumir(k);
        continue;
      }
      RE_EPI_ROTULO_MEIO.lastIndex = 0;
      let achado;
      while ((achado = RE_EPI_ROTULO_MEIO.exec(l))) {
        partesListaEpi(cortarFrase(l.slice(achado.index + achado[0].length))).forEach(p => nomes.push(p));
      }
    }
    if (!nomes.length) return;
    const vistos = new Set();
    const unicos = nomes.filter(n => { const c = normChaveEpi(n); if (vistos.has(c)) return false; vistos.add(c); return true; });
    if (!mapa.has(chave)) mapa.set(chave, []);
    mapa.get(chave).push(...unicos);
  });
  return mapa;
}

/* Localiza os cargos cadastrados pelo nome (igualdade; senão, correspondência única por contenção). */
function criarLocalizadorCargosEpi(cargos) {
  const mapa = new Map();
  (cargos || []).forEach(c => {
    const chave = normChaveEpi(nomeCargoEpi(c));
    if (!chave) return;
    if (!mapa.has(chave)) mapa.set(chave, []);
    mapa.get(chave).push(c);
  });
  const localizar = nome => {
    const chave = normChaveEpi(nome);
    if (!chave) return [];
    if (mapa.has(chave)) return mapa.get(chave);
    if (chave.length < 5) return [];
    const achados = new Set();
    mapa.forEach((lista, k) => { if (k.includes(chave) || chave.includes(k)) lista.forEach(c => achados.add(c)); });
    return achados.size === 1 ? Array.from(achados) : [];
  };
  // igualdade exata: usada para decidir se um trecho é um nome de cargo (ou parte dele)
  localizar.exato = nome => mapa.get(normChaveEpi(nome)) || [];
  return localizar;
}

/* Junta o que foi lido do PDF: colunas na ordem em que aparecem e marcas por cargo. */
function extrairEpisDoPdf(texto, paginas, localizarCargo) {
  const colunas = [];
  const vistas = new Set();
  const marcas = new Map(); // chave do cargo → Map(chave do EPI → "P" | "E" | "")
  const doQuadro = new Set(); // "cargo|EPI" que o quadro já trouxe: têm prioridade
  const info = { quadro: false, tabela: false, listas: false, interpretouX: false };
  const incluirColuna = nome => {
    const chave = normChaveEpi(nome);
    if (chave && !vistas.has(chave)) { vistas.add(chave); colunas.push({ nome, chave }); }
    return chave;
  };
  (paginas || []).forEach(itens => {
    const quadro = lerQuadroEpi(itens, localizarCargo);
    if (!quadro) return;
    info.quadro = true;
    if (quadro.interpretouX) info.interpretouX = true;
    quadro.colunas.forEach(c => incluirColuna(c.nome));
    quadro.registros.forEach(reg => {
      const chaveCargo = normChaveEpi(reg.nome);
      if (!marcas.has(chaveCargo)) marcas.set(chaveCargo, new Map());
      const alvo = marcas.get(chaveCargo);
      reg.marcas.forEach((valor, idx) => {
        const col = quadro.colunas[idx];
        if (col) { alvo.set(col.chave, valor); doQuadro.add(chaveCargo + "|" + col.chave); }
      });
    });
  });
  // tabelas "EPIS - <CARGO>": todo EPI listado é identificado no PDF; o que está
  // marcado como "Utilizado" vale como P e o que não está, como "não se aplica"
  let tabelaAnterior = null;
  (paginas || []).forEach(itens => {
    const tabelas = lerTabelasEpiPagina(itens, tabelaAnterior);
    tabelaAnterior = tabelas.length ? tabelas[tabelas.length - 1] : null;
    tabelas.forEach(t => {
      const chaveCargo = normChaveEpi(t.cargo);
      const alvo = marcas.get(chaveCargo) || new Map();
      t.epis.forEach(item => {
        const chave = incluirColuna(item.nome);
        if (!chave || doQuadro.has(chaveCargo + "|" + chave)) return;
        if (!alvo.has(chave) || item.usado) alvo.set(chave, item.usado ? "P" : "");
        if (item.usado) info.tabela = true;
      });
      if (alvo.size) marcas.set(chaveCargo, alvo);
    });
  });
  extrairListasEpiPorCargo(texto).forEach((nomes, chaveCargo) => {
    const alvo = marcas.get(chaveCargo) || new Map();
    nomes.forEach(nome => {
      const chave = incluirColuna(nome);
      // o quadro e a tabela têm prioridade: a lista só entra onde não há marca
      if (chave && !alvo.has(chave)) { alvo.set(chave, "P"); info.listas = true; }
    });
    if (alvo.size) marcas.set(chaveCargo, alvo);
  });
  const doc = String(texto || "");
  info.pcmso = /\bPCMSO\b/i.test(doc);
  info.pgr = /\bPGR\b|Programa de Gerenciamento de Riscos/i.test(doc);
  return { colunas, marcas, info };
}

/* Aplica ao projeto o que foi lido do PDF: as colunas do quadro passam a ser só
   os EPIs identificados no PDF (os que já existiam com o mesmo nome são
   reaproveitados) e as marcações são gravadas nos cargos de mesmo nome. */
function aplicarEpisDoPdf(dados, localizarCargo, opcoes) {
  const res = { colunas: 0, colunasNovas: 0, removidas: 0, marcacoes: 0, cargos: 0 };
  if (!dados || !dados.colunas.length) return res;
  const substituir = !!(opcoes && opcoes.substituir);
  garantirEpis();
  const porChave = new Map(state.epis.map(e => [normChaveEpi(e.nome), e]));
  const identificadas = dados.colunas.map(c => {
    const existente = porChave.get(c.chave);
    if (existente) return existente;
    res.colunasNovas++;
    return newEpi(c.nome);
  });
  if (substituir) {
    // os EPIs que não estão no PDF saem do quadro, com as suas marcações
    const mantidas = new Set(identificadas.map(e => e.id));
    const removidas = state.epis.filter(e => !mantidas.has(e.id));
    res.removidas = removidas.length;
    if (removidas.length) {
      const ids = new Set(removidas.map(e => e.id));
      (state.cargos || []).forEach(c => {
        if (c.epis) ids.forEach(id => { delete c.epis[id]; });
      });
    }
    state.epis = identificadas;
  } else {
    identificadas.forEach(e => { if (!state.epis.includes(e)) state.epis.push(e); });
  }
  res.colunas = dados.colunas.length;
  const porNome = new Map(state.epis.map(e => [normChaveEpi(e.nome), e]));
  dados.marcas.forEach((porEpi, chaveCargo) => {
    const alvos = localizarCargo(chaveCargo);
    if (!alvos.length) return;
    let marcou = false;
    porEpi.forEach((valor, chaveEpi) => {
      const epi = porNome.get(chaveEpi);
      if (!epi) return;
      alvos.forEach(c => {
        aplicarMarcaEpi(c, epi.id, valor);
        if (valor) { res.marcacoes++; marcou = true; }
      });
    });
    if (marcou) res.cargos++;
  });
  return res;
}

function mensagemImportacaoPdf(nCargos, res, info) {
  if (!nCargos && !res.colunas) {
    return "⚠ Texto extraído, mas nenhum cargo nem EPI identificado. Adicione os cargos manualmente.";
  }
  const inicio = nCargos ? "✓ Extraídos " + nCargos + " cargo(s)." : "⚠ Nenhum cargo identificado.";
  let ep;
  if (res.colunas) {
    ep = "EPIs do PDF: " + res.colunas + " coluna(s)" +
      (res.colunasNovas ? " (" + res.colunasNovas + " nova(s))" : "") +
      (res.marcacoes ? ", " + res.marcacoes + " marcação(ões) em " + res.cargos + " cargo(s)" : ", nenhuma marcação para os cargos atuais") + ".";
    if (res.removidas) ep += " " + res.removidas + " coluna(s) que não estão no PDF saíram do quadro.";
    if (info.tabela) ep += " EPIs da tabela por cargo foram marcados como P.";
    if (info.listas) ep += " Listas por cargo foram marcadas como P.";
    if (info.interpretouX) ep += " Marcas “X” foram interpretadas como P.";
  } else {
    ep = "Nenhum EPI encontrado no PDF.";
    if (info.pcmso && !info.pgr) ep += " O PCMSO não traz a lista de EPIs; ela costuma estar no PGR.";
    if (info.marcacoesAnteriores) ep += " As marcações de EPI anteriores foram zeradas; para manter tudo, importe todos os PDFs de uma só vez.";
  }
  return inicio + " " + ep + (nCargos ? " Revise e ajuste os campos." : "");
}

/* Campos de texto longo do quadro de cargos: textarea que cresce com o conteúdo,
   para o texto lido do PDF aparecer inteiro, sem rolagem dentro do campo. */
function ajustarAltura(el) {
  if (!el || el.tagName !== "TEXTAREA") return;
  el.style.height = "auto";
  el.style.height = Math.max(el.scrollHeight + 2, 30) + "px";
}
function ajustarAlturasCargo() {
  $$("#cargosList textarea").forEach(ajustarAltura);
}
/* Campos vazios (não preenchidos na leitura do PDF) ficam destacados. */
function classeCampoVazio(valor) {
  return String(valor ?? "").trim() ? "" : "campo-vazio";
}
function marcarCampoVazio(el) {
  if (el) el.classList.toggle("campo-vazio", !String(el.value || "").trim());
}

function renderCargos() {
  const list = $("#cargosList");
  const empty = $("#cargoEmpty");
  $("#cargoCount").textContent = state.cargos.length + " cargo(s)";
  empty.hidden = state.cargos.length > 0;
  list.innerHTML = "";
  state.cargos.forEach((c, idx) => {
    const card = document.createElement("div");
    card.className = "cargo-card";
    card.innerHTML = `
      <header>
        <h3>Cargo ${idx + 1}</h3>
        <button class="icon-btn" data-del-cargo="${c.id}">Remover</button>
      </header>
      <div class="form-grid">
        <div class="fg"><label>Cargo</label><input data-cargo="${c.id}" data-f="cargo" value="${esc(c.cargo)}" class="${classeCampoVazio(c.cargo)}"></div>
        <div class="fg"><label>CBO</label><input data-cargo="${c.id}" data-f="cbo" value="${esc(c.cbo || "")}" class="${classeCampoVazio(c.cbo)}"></div>
        <div class="fg"><label>Setor</label><input data-cargo="${c.id}" data-f="setor" value="${esc(c.setor)}" class="${classeCampoVazio(c.setor)}"></div>
        <div class="fg"><label>Local</label><input data-cargo="${c.id}" data-f="local" value="${esc(c.local)}" class="${classeCampoVazio(c.local)}"></div>
        <div class="fg"><label>Horário de trabalho</label><input data-cargo="${c.id}" data-f="horário" value="${esc(c.horário)}" class="${classeCampoVazio(c.horário)}"></div>
        <div class="fg"><label>Colaboradores — M</label><input type="number" data-cargo="${c.id}" data-f="numMasc" value="${c.numMasc}"></div>
        <div class="fg"><label>Colaboradores — F</label><input type="number" data-cargo="${c.id}" data-f="numFem" value="${c.numFem}"></div>
        <div class="fg" style="grid-column:1/-1"><label>Descrição do ambiente de trabalho</label><textarea data-cargo="${c.id}" data-f="descAmbiente" rows="2" class="${classeCampoVazio(c.descAmbiente)}">${esc(c.descAmbiente)}</textarea></div>
        <div class="fg" style="grid-column:1/-1"><label>Descrição das atividades</label><textarea data-cargo="${c.id}" data-f="descAtividades" rows="2" class="${classeCampoVazio(c.descAtividades)}">${esc(c.descAtividades)}</textarea></div>
      </div>
      <div class="cargo-sub">
        <h4>Riscos ocupacionais <span class="cargo-hint">campos em destaque estão vazios</span></h4>
        <div class="riscos-table-wrap">
          <table class="data riscos-data">
            <thead><tr>
              <th>Grupo</th><th>Perigo ou Fator de Risco</th><th>Lesões e Agravos</th><th>Cód. eSocial</th>
              <th>Fontes e Circunstâncias (Causas)</th><th>Controle Existentes</th><th>Meio de Absorção pelo Organismo</th>
              <th>Exposição</th><th>Quantificação</th><th>Probabilidade/Frequência</th>
              <th>Severidade/Gravidade</th><th>Nível e Classificação do Risco</th><th>Foco do Exame Clínico</th><th></th>
            </tr></thead>
            <tbody id="riscos-${c.id}"></tbody>
          </table>
        </div>
        <button class="icon-btn" data-add-risco="${c.id}">+ Risco</button>
      </div>
      <div class="cargo-sub">
        <h4>Exames</h4>
        <table class="data">
          <thead><tr>
            <th>Exame</th><th>Cód. Esocial</th><th>Admissão</th><th>Periódico</th>
            <th>Retorno</th><th>Mudança</th><th>Demissão</th><th></th>
          </tr></thead>
          <tbody id="exames-${c.id}"></tbody>
        </table>
        <button class="icon-btn" data-add-exame="${c.id}">+ Exame</button>
      </div>`;
    list.appendChild(card);
    renderRiscos(c);
    renderExames(c);
  });
  ajustarAlturasCargo();
  // bind cargo fields
  $$("[data-cargo]").forEach(inp => {
    inp.addEventListener("input", e => {
      const c = state.cargos.find(x => x.id === inp.dataset.cargo);
      if (!c) return;
      c[inp.dataset.f] = inp.type === "number" ? (+inp.value || 0) : inp.value;
      if (inp.tagName === "TEXTAREA") ajustarAltura(inp);
      marcarCampoVazio(inp);
      save();
      // o quadro de EPI usa nome do cargo e setor: acompanha a digitação
      if (["cargo", "função", "setor"].includes(inp.dataset.f)) renderQuadroEpi();
    });
  });
  $$("[data-del-cargo]").forEach(btn => btn.addEventListener("click", () => {
    state.cargos = state.cargos.filter(x => x.id !== btn.dataset.delCargo);
    renderCargos(); save();
  }));
  $$("[data-add-risco]").forEach(btn => btn.addEventListener("click", () => {
    const c = state.cargos.find(x => x.id === btn.dataset.addRisco);
    c.riscos.push(newRisco()); renderRiscos(c); save();
  }));
  $$("[data-add-exame]").forEach(btn => btn.addEventListener("click", () => {
    const c = state.cargos.find(x => x.id === btn.dataset.addExame);
    c.exames.push(newExame()); renderExames(c); save();
  }));
  renderQuadroEpi();
}
function renderRiscos(c) {
  const tb = $("#riscos-" + c.id);
  if (!tb) return;
  tb.innerHTML = "";
  riscosPorClassificacao(c.riscos).forEach(({ risco: r, indice: i }) => {
    const tr = document.createElement("tr");
    const meioAtual = r.meioAbsorcaoOrganismo || "";
    const meioManual = !!meioAtual && !MEIOS_ABSORCAO.includes(meioAtual);
    const quantificacaoAtual = r.quantificacao || "";
    const quantificacaoManual = !!quantificacaoAtual && !QUANTIFICACOES.includes(quantificacaoAtual);
    const focoAtual = r.focoExame || "";
    const focoManual = !!focoAtual && !FOCOS_EXAME_CLINICO.includes(focoAtual);
    const campoCurto = (campo, valor) =>
      `<input data-r="${c.id}:${i}" data-rf="${campo}" value="${esc(valor)}" class="${classeCampoVazio(valor)}">`;
    const campoLongo = (campo, valor) =>
      `<textarea data-r="${c.id}:${i}" data-rf="${campo}" rows="1" class="${classeCampoVazio(valor)}">${esc(valor)}</textarea>`;
    tr.innerHTML = `
      <td class="class-cell ${classCell(classificacaoDe(r))}"><select data-r="${c.id}:${i}" data-rf="classificacao" class="${classeCampoVazio(classificacaoDe(r))}">${classOptions(classificacaoDe(r))}</select></td>
      <td>${campoCurto("agente", r.agente)}</td>
      <td>${campoLongo("lesoesAgravos", r.lesoesAgravos)}</td>
      <td>${campoCurto("codigoEsical", r.codigoEsical)}</td>
      <td>${campoLongo("fontesCircunstancias", r.fontesCircunstancias)}</td>
      <td>${campoLongo("controlesExistentes", r.controlesExistentes)}</td>
      <td><select data-r="${c.id}:${i}" data-rf="meioAbsorcaoOrganismo" class="${classeCampoVazio(meioAtual)}" data-meio-select data-opcao-manual="${MEIO_ABSORCAO_MANUAL}" aria-label="Meio de Absorção pelo Organismo">${meioAbsorcaoOptions(meioAtual)}</select><input data-r="${c.id}:${i}" data-rf="meioAbsorcaoOrganismo" data-meio-manual data-entrada-manual aria-label="Meio de Absorção pelo Organismo (preenchimento manual)" value="${esc(meioManual ? meioAtual : "")}" placeholder="Digite o meio de absorção" style="${meioManual ? "" : "display:none"};margin-top:4px" ${meioManual ? "" : "disabled"}></td>
      <td>${campoCurto("tipoDeExposicao", r.tipoDeExposicao)}</td>
      <td><select data-r="${c.id}:${i}" data-rf="quantificacao" class="${classeCampoVazio(quantificacaoAtual)}" data-quantificacao-select data-opcao-manual="${QUANTIFICACAO_MANUAL}" aria-label="Quantificação">${quantificacaoOptions(quantificacaoAtual)}</select><input data-r="${c.id}:${i}" data-rf="quantificacao" data-quantificacao-manual data-entrada-manual aria-label="Quantificação (preenchimento manual)" value="${esc(quantificacaoManual ? quantificacaoAtual : "")}" placeholder="Digite a quantificação" style="${quantificacaoManual ? "" : "display:none"};margin-top:4px" ${quantificacaoManual ? "" : "disabled"}></td>
      <td>${campoCurto("probabilidadeFrequencia", r.probabilidadeFrequencia)}</td>
      <td>${campoCurto("severidadeGravidade", r.severidadeGravidade)}</td>
      <td>${campoCurto("nivelClassificacaoRisco", r.nivelClassificacaoRisco)}</td>
      <td><select data-r="${c.id}:${i}" data-rf="focoExame" class="${classeCampoVazio(focoAtual)}" data-foco-exame-select data-opcao-manual="${FOCO_EXAME_MANUAL}" aria-label="Foco do Exame Clínico">${focoExameOptions(focoAtual)}</select><input data-r="${c.id}:${i}" data-rf="focoExame" data-foco-exame-manual data-entrada-manual aria-label="Foco do Exame Clínico (preenchimento manual)" value="${esc(focoManual ? focoAtual : "")}" placeholder="Digite o foco do exame clínico" style="${focoManual ? "" : "display:none"};margin-top:4px" ${focoManual ? "" : "disabled"}></td>
      <td><button class="row-del" data-delr="${c.id}:${i}">×</button></td>`;
    tb.appendChild(tr);
  });
  $$(`[data-r^="${c.id}:"]`).forEach(inp => {
    if (inp.matches("select[data-opcao-manual]")) {
      inp.addEventListener("change", () => {
        const [cid, i] = inp.dataset.r.split(":");
        const cargo = state.cargos.find(x => x.id === cid);
        const risco = cargo.riscos[+i];
        const campo = inp.dataset.rf;
        const manual = inp.parentElement.querySelector("input[data-entrada-manual]");
        const preencherManualmente = inp.value === inp.dataset.opcaoManual;
        manual.disabled = !preencherManualmente;
        manual.style.display = preencherManualmente ? "" : "none";
        if (!preencherManualmente) manual.value = "";
        risco[campo] = preencherManualmente ? manual.value : inp.value;
        marcarCampoVazio(inp);
        save();
        if (preencherManualmente) manual.focus();
      });
      return;
    }
    const evento = inp.tagName === "SELECT" ? "change" : "input";
    inp.addEventListener(evento, () => {
      const [cid, i] = inp.dataset.r.split(":");
      const cargo = state.cargos.find(x => x.id === cid);
      const campo = inp.dataset.rf;
      cargo.riscos[+i][campo] = inp.value;
      if (inp.tagName === "TEXTAREA") ajustarAltura(inp);
      marcarCampoVazio(inp);
      if (campo === "classificacao") renderRiscos(cargo);
      save();
    });
  });
  $$(`[data-delr^="${c.id}:"]`).forEach(btn => btn.addEventListener("click", () => {
    const [cid, i] = btn.dataset.delr.split(":");
    state.cargos.find(x => x.id === cid).riscos.splice(+i, 1);
    renderRiscos(state.cargos.find(x => x.id === cid)); save();
  }));
  ajustarAlturasCargo();
}
function renderExames(c) {
  const tb = $("#exames-" + c.id);
  if (!tb) return;
  tb.innerHTML = "";
  c.exames.forEach((ex, i) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><input data-ex="${c.id}:${i}" data-ef="exame" value="${esc(ex.exame)}"></td>
      <td><input data-ex="${c.id}:${i}" data-ef="codigoEsical" value="${esc(ex.codigoEsical)}"></td>
      <td style="text-align:center"><input type="checkbox" data-ex="${c.id}:${i}" data-ef="admissao" ${ex.admissao?"checked":""}></td>
      <td style="text-align:center"><input type="checkbox" data-ex="${c.id}:${i}" data-ef="periodico" ${ex.periodico?"checked":""}></td>
      <td style="text-align:center"><input type="checkbox" data-ex="${c.id}:${i}" data-ef="retorno" ${ex.retorno?"checked":""}></td>
      <td style="text-align:center"><input type="checkbox" data-ex="${c.id}:${i}" data-ef="mudanca" ${ex.mudanca?"checked":""}></td>
      <td style="text-align:center"><input type="checkbox" data-ex="${c.id}:${i}" data-ef="demissao" ${ex.demissao?"checked":""}></td>
      <td><button class="row-del" data-delx="${c.id}:${i}">×</button></td>`;
    tb.appendChild(tr);
  });
  $$(`[data-ex^="${c.id}:"]`).forEach(inp => {
    const ev = inp.type === "checkbox" ? "change" : "input";
    inp.addEventListener(ev, e => {
      const [cid, i] = inp.dataset.ex.split(":");
      const cargo = state.cargos.find(x => x.id === cid);
      cargo.exames[+i][inp.dataset.ef] = inp.type === "checkbox" ? inp.checked : inp.value;
      save();
    });
  });
  $$(`[data-delx^="${c.id}:"]`).forEach(btn => btn.addEventListener("click", () => {
    const [cid, i] = btn.dataset.delx.split(":");
    state.cargos.find(x => x.id === cid).exames.splice(+i, 1);
    renderExames(state.cargos.find(x => x.id === cid)); save();
  }));
}

/* ---------------- Tab 3: quadro de distribuição de EPI ----------------
   Matriz cargos × EPIs. Cada célula alterna – (não se aplica) → P (permanente)
   → E (específico para determinadas atividades). No PGR (NR-01) a matriz vira
   o ANEXO I – QUADRO DE DISTRIBUIÇÃO DE EPI. As colunas não têm padrão: só
   aparecem os EPIs identificados no PDF importado (ou incluídos à mão). */
const EPI_MARCA_CICLO = ["", "P", "E"];
const EPI_MARCA_ROTULOS = {
  "": "Não se aplica",
  P: "Permanente",
  E: "Específico para determinadas atividades",
};
const SETOR_SEM_DEFINICAO = "SEM SETOR DEFINIDO";

function newEpi(nome) { return { id: uid(), nome: String(nome || "") }; }

/* Garante a estrutura em projetos salvos antes do quadro de EPI.
   Sem colunas por padrão: o quadro começa vazio e é preenchido pela importação
   de PDF ou manualmente. */
function garantirEpis() {
  if (!Array.isArray(state.epis)) state.epis = [];
  state.epis = state.epis
    .filter(e => e && typeof e === "object" && e.id)
    .map(e => ({ id: String(e.id), nome: String(e.nome || "") }));
  (state.cargos || []).forEach(c => {
    if (!c.epis || typeof c.epis !== "object" || Array.isArray(c.epis)) c.epis = {};
  });
}

function marcaEpi(c, epiId) {
  const v = c && c.epis ? c.epis[epiId] : "";
  return v === "P" || v === "E" ? v : "";
}

function aplicarMarcaEpi(c, epiId, valor) {
  if (!c.epis || typeof c.epis !== "object" || Array.isArray(c.epis)) c.epis = {};
  if (valor === "P" || valor === "E") c.epis[epiId] = valor;
  else delete c.epis[epiId];
}

function nomeCargoEpi(c) {
  return String((c && (c.cargo || c.função)) || "").trim() || "Cargo sem nome";
}

function chaveSetorEpi(c) {
  const limpo = String((c && c.setor) || "").trim().replace(/^setor\s+/i, "").replace(/\s+/g, " ");
  return limpo ? limpo.toUpperCase() : SETOR_SEM_DEFINICAO;
}

function rotuloSetorEpi(chave) {
  return chave === SETOR_SEM_DEFINICAO ? chave : "SETOR " + chave;
}

/* Agrupa os cargos por setor preservando a ordem em que aparecem. */
function gruposSetorEpi(cargos) {
  const grupos = [];
  const mapa = new Map();
  (cargos || []).forEach(c => {
    const chave = chaveSetorEpi(c);
    if (!mapa.has(chave)) {
      const grupo = { chave, cargos: [] };
      mapa.set(chave, grupo);
      grupos.push(grupo);
    }
    mapa.get(chave).cargos.push(c);
  });
  return grupos;
}

function rotuloCelulaEpi(c, e) {
  const marca = marcaEpi(c, e.id);
  return `${nomeCargoEpi(c)} — ${e.nome || "EPI sem nome"}: ${EPI_MARCA_ROTULOS[marca]}. Clique para alternar.`;
}

function celulaEpiHtml(c, e) {
  const marca = marcaEpi(c, e.id);
  const rotulo = rotuloCelulaEpi(c, e);
  return `<button type="button" class="epi-cell epi-${marca || "vazio"}" data-epi-cargo="${c.id}" data-epi-id="${e.id}" title="${esc(rotulo)}" aria-label="${esc(rotulo)}">${marca || "–"}</button>`;
}

/* Select de ação em lote: aplica uma marcação a um conjunto de células. */
function selectLoteEpi(atributos, rotulo) {
  return `<select class="epi-lote" ${atributos} title="${esc(rotulo)}" aria-label="${esc(rotulo)}">
    <option value="">Aplicar…</option>
    <option value="vazio">– Não se aplica</option>
    <option value="P">P Permanente</option>
    <option value="E">E Específico</option>
  </select>`;
}

function atualizarInfoEpi() {
  const info = $("#epiInfo");
  if (!info) return;
  const epis = state.epis || [];
  const total = state.cargos.length * epis.length;
  let preenchidas = 0;
  state.cargos.forEach(c => epis.forEach(e => { if (marcaEpi(c, e.id)) preenchidas++; }));
  info.textContent = total ? `Marcações preenchidas: ${preenchidas} de ${total}.` : "";
}

function renderQuadroEpi() {
  const tabela = $("#epiMatrix");
  if (!tabela) return;
  const epis = state.epis || [];
  const cargos = state.cargos || [];
  const vazio = $("#epiEmpty");
  const copiaDe = $("#epiCopiaDe");
  const copiaPara = $("#epiCopiaPara");

  // selects de cópia: preserva a seleção atual quando ela ainda existe
  const deAtual = copiaDe.value;
  const paraAtual = copiaPara.value;
  copiaDe.innerHTML = cargos.map(c => `<option value="${c.id}">${esc(nomeCargoEpi(c))}</option>`).join("");
  copiaPara.innerHTML = `<option value="__todos__">Todos os cargos</option>` +
    gruposSetorEpi(cargos).map(g => `<option value="${esc(g.chave)}">${esc(rotuloSetorEpi(g.chave))}</option>`).join("");
  if (cargos.some(c => c.id === deAtual)) copiaDe.value = deAtual;
  if (Array.from(copiaPara.options).some(o => o.value === paraAtual)) copiaPara.value = paraAtual;
  $("#btnCopiarEpi").disabled = !cargos.length;

  if (!cargos.length || !epis.length) {
    tabela.hidden = true;
    vazio.hidden = false;
    vazio.textContent = !cargos.length
      ? "Nenhum cargo cadastrado. Adicione ou importe os cargos acima para preencher o quadro."
      : "Nenhum EPI cadastrado. Use o campo “Novo EPI” para adicionar o primeiro.";
    atualizarInfoEpi();
    return;
  }
  tabela.hidden = false;
  vazio.hidden = true;
  // cada coluna de EPI mantém um mínimo legível; com muitas colunas a tabela rola na horizontal
  tabela.style.minWidth = Math.max(760, 250 + epis.length * 110) + "px";

  let h = `<thead><tr><th class="epi-th-funcoes">Funções</th>`;
  epis.forEach(e => {
    h += `<th class="epi-th-col"><div class="epi-th-edit">
      <input type="text" data-epi-nome="${e.id}" value="${esc(e.nome)}" placeholder="Nome do EPI" aria-label="Nome do EPI">
      <button type="button" class="row-del" data-epi-del="${e.id}" title="Remover este EPI" aria-label="Remover ${esc(e.nome || "EPI")}">×</button>
    </div></th>`;
  });
  h += `</tr><tr class="epi-th-lote"><th>Todos os cargos</th>`;
  epis.forEach(e => {
    h += `<th>${selectLoteEpi(`data-epi-lote-col="${e.id}"`, `Aplicar a todos os cargos — ${e.nome || "EPI"}`)}</th>`;
  });
  h += `</tr></thead><tbody>`;
  gruposSetorEpi(cargos).forEach(g => {
    const rotulo = rotuloSetorEpi(g.chave);
    h += `<tr class="epi-setor-row"><td class="epi-setor-nome"><span class="epi-setor-rotulo">${esc(rotulo)}</span>` +
      selectLoteEpi(`data-epi-lote-setor="${esc(g.chave)}"`, `Aplicar a todos os EPIs — ${rotulo}`) + `</td>`;
    epis.forEach(e => {
      h += `<td>${selectLoteEpi(`data-epi-lote-setor-col="${esc(g.chave)}" data-epi-id="${e.id}"`, `Aplicar ${e.nome || "EPI"} — ${rotulo}`)}</td>`;
    });
    h += `</tr>`;
    g.cargos.forEach(c => {
      h += `<tr><td class="epi-cargo-nome">${esc(nomeCargoEpi(c))}</td>`;
      epis.forEach(e => { h += `<td>${celulaEpiHtml(c, e)}</td>`; });
      h += `</tr>`;
    });
  });
  h += `</tbody>`;
  tabela.innerHTML = h;
  atualizarInfoEpi();
}

function adicionarEpi() {
  const inp = $("#epiNovoInput");
  const nome = (inp.value || "").trim();
  if (!nome) { toast("Informe o nome do EPI.", "err"); return; }
  if (state.epis.some(e => e.nome.trim().toLowerCase() === nome.toLowerCase())) {
    toast("Este EPI já está no quadro.", "err");
    return;
  }
  state.epis.push(newEpi(nome));
  inp.value = "";
  save();
  renderQuadroEpi();
  inp.focus();
}

function removerEpi(id) {
  const e = state.epis.find(x => x.id === id);
  if (!e) return;
  if (!confirm(`Remover o EPI "${e.nome || "sem nome"}" e todas as suas marcações?`)) return;
  state.epis = state.epis.filter(x => x.id !== id);
  state.cargos.forEach(c => { if (c.epis) delete c.epis[id]; });
  save();
  renderQuadroEpi();
}

function copiarMarcacoesEpi() {
  const origem = state.cargos.find(c => c.id === $("#epiCopiaDe").value);
  if (!origem) { toast("Selecione o cargo de origem.", "err"); return; }
  const destino = $("#epiCopiaPara").value;
  const alvos = (destino === "__todos__" ? state.cargos : state.cargos.filter(c => chaveSetorEpi(c) === destino))
    .filter(c => c !== origem);
  if (!alvos.length) { toast("Nenhum cargo de destino.", "err"); return; }
  alvos.forEach(c => {
    c.epis = {};
    state.epis.forEach(e => {
      const marca = marcaEpi(origem, e.id);
      if (marca) c.epis[e.id] = marca;
    });
  });
  save();
  renderQuadroEpi();
  toast(`Marcações copiadas para ${alvos.length} cargo(s).`, "ok");
}

function bindQuadroEpi() {
  const tabela = $("#epiMatrix");
  if (!tabela) return;
  tabela.addEventListener("click", ev => {
    const btnDel = ev.target.closest("[data-epi-del]");
    if (btnDel) { removerEpi(btnDel.dataset.epiDel); return; }
    const btn = ev.target.closest("[data-epi-cargo]");
    if (!btn) return;
    const c = state.cargos.find(x => x.id === btn.dataset.epiCargo);
    const e = state.epis.find(x => x.id === btn.dataset.epiId);
    if (!c || !e) return;
    const atual = marcaEpi(c, e.id);
    const proxima = EPI_MARCA_CICLO[(EPI_MARCA_CICLO.indexOf(atual) + 1) % EPI_MARCA_CICLO.length];
    aplicarMarcaEpi(c, e.id, proxima);
    save();
    // atualiza só a célula clicada: mantém foco, rolagem e selects de lote
    const marca = marcaEpi(c, e.id);
    const rotulo = rotuloCelulaEpi(c, e);
    btn.className = "epi-cell epi-" + (marca || "vazio");
    btn.textContent = marca || "–";
    btn.title = rotulo;
    btn.setAttribute("aria-label", rotulo);
    atualizarInfoEpi();
  });
  tabela.addEventListener("input", ev => {
    const inp = ev.target.closest("[data-epi-nome]");
    if (!inp) return;
    const e = state.epis.find(x => x.id === inp.dataset.epiNome);
    if (!e) return;
    e.nome = inp.value;
    save();
  });
  tabela.addEventListener("change", ev => {
    const sel = ev.target.closest(".epi-lote");
    if (!sel || !sel.value) return;
    const valor = sel.value;
    const d = sel.dataset;
    let alvos = state.cargos;
    let colunas = state.epis.map(e => e.id);
    let seletor;
    if (d.epiLoteCol) {
      colunas = [d.epiLoteCol];
      seletor = `[data-epi-lote-col="${CSS.escape(d.epiLoteCol)}"]`;
    } else if (d.epiLoteSetor) {
      alvos = state.cargos.filter(c => chaveSetorEpi(c) === d.epiLoteSetor);
      seletor = `[data-epi-lote-setor="${CSS.escape(d.epiLoteSetor)}"]`;
    } else if (d.epiLoteSetorCol) {
      alvos = state.cargos.filter(c => chaveSetorEpi(c) === d.epiLoteSetorCol);
      colunas = [d.epiId];
      seletor = `[data-epi-lote-setor-col="${CSS.escape(d.epiLoteSetorCol)}"][data-epi-id="${CSS.escape(d.epiId)}"]`;
    }
    alvos.forEach(c => colunas.forEach(id => aplicarMarcaEpi(c, id, valor)));
    save();
    renderQuadroEpi();
    const novoSelect = seletor && tabela.querySelector(seletor);
    if (novoSelect) novoSelect.focus();
    toast(`Marcação aplicada em ${alvos.length} cargo(s).`, "ok");
  });
  $("#btnAdicionarEpi").addEventListener("click", adicionarEpi);
  $("#epiNovoInput").addEventListener("keydown", ev => {
    if (ev.key === "Enter") { ev.preventDefault(); adicionarEpi(); }
  });
  $("#btnCopiarEpi").addEventListener("click", copiarMarcacoesEpi);
}

/* ---------------- Tab 4: plano de ação ---------------- */
function sincronizarResponsaveisEmpresa() {
  const responsavel = String(state.empresa.responsavel || "");
  if (Array.isArray(state.planoAcao)) {
    state.planoAcao.forEach(linha => {
      if (linha && typeof linha === "object") linha.responsavel = responsavel;
    });
  }
  if (Array.isArray(state.acoes)) {
    state.acoes.forEach(acao => {
      if (acao && typeof acao === "object") acao.responsavel = responsavel;
    });
  }
  return responsavel;
}

function novaLinhaPlanoAcao(dados = {}) {
  return {
    id: uid(),
    acao: dados.acao || "",
    meta: dados.meta || "",
    responsavel: String(state.empresa.responsavel || ""),
    prazo: dados.prazo || "",
  };
}
function linhasPlanoAcaoPadrao() {
  const meses = state.doc ? getMonths() : [];
  return state.acoes.map(a => novaLinhaPlanoAcao({
    acao: a.nome,
    meta: a.meta,
    responsavel: a.responsavel,
    prazo: (a.prazo || "").trim() || prazoPlanoAcao(a, meses),
  }));
}
function inicializarPlanoAcao() {
  if (state.doc === "pgr_nr01" && !Array.isArray(state.planoAcao)) {
    state.planoAcao = linhasPlanoAcaoPadrao();
  }
}
function garantirPlanoAcaoEditavel() {
  if (!Array.isArray(state.planoAcao)) state.planoAcao = linhasPlanoAcaoPadrao();
}
function renderPlanoAcao() {
  sincronizarResponsaveisEmpresa();
  const tb = $("#planoAcaoList");
  if (!tb) return;
  const linhas = Array.isArray(state.planoAcao) ? state.planoAcao : [];
  $("#planoAcaoCount").textContent = linhas.length + " linha(s)";
  $("#planoAcaoEmpty").hidden = linhas.length > 0;
  tb.innerHTML = linhas.map(linha => `<tr>
    <td><input data-pa="${linha.id}" data-paf="acao" value="${esc(linha.acao)}"></td>
    <td><input data-pa="${linha.id}" data-paf="meta" value="${esc(linha.meta)}"></td>
    <td><input data-pa="${linha.id}" data-paf="responsavel" value="${esc(linha.responsavel)}" readonly title="Sincronizado com o responsável preenchido no item 2"></td>
    <td><input data-pa="${linha.id}" data-paf="prazo" value="${esc(linha.prazo)}" placeholder="DD/MM/AAAA ou período"></td>
    <td><button class="row-del" data-del-plano="${linha.id}" title="Remover linha">×</button></td>
  </tr>`).join("");
  $$('[data-pa]').forEach(inp => {
    inp.addEventListener("input", () => {
      const linha = state.planoAcao.find(l => l.id === inp.dataset.pa);
      if (!linha) return;
      linha[inp.dataset.paf] = inp.value;
      save();
    });
  });
  $$('[data-del-plano]').forEach(btn => {
    btn.addEventListener("click", () => removerLinhaPlanoAcao(btn.dataset.delPlano));
  });
}
function adicionarLinhaPlanoAcao() {
  garantirPlanoAcaoEditavel();
  state.planoAcao.push(novaLinhaPlanoAcao());
  renderPlanoAcao();
  save();
}
function removerLinhaPlanoAcao(id) {
  if (!Array.isArray(state.planoAcao)) return;
  state.planoAcao = state.planoAcao.filter(linha => linha.id !== id);
  renderPlanoAcao();
  save();
}
$("#btnAdicionarPlanoAcao").addEventListener("click", adicionarLinhaPlanoAcao);

/* ---------------- Tab 5: cronograma ---------------- */
$("#vigenciaMeses").addEventListener("input", e => { renderCronograma(); save(); });
$("#cronoDataElab").addEventListener("input", e => {
  state.docInfo.dataElaboracao = e.target.value;
  $("#dataElaboracao").value = e.target.value;
  save(); renderCronograma();
});
$("#btnAdicionarAcao").addEventListener("click", () => {
  state.acoes.push(makeAcao(state.acoes.length + 1, "Nova ação"));
  renderCronograma(); save();
});

function makeAcao(item, nome) {
  const all = getMonths();
  return { id: uid(), item, nome, responsavel: String(state.empresa.responsavel || ""), modo: "fixo", meses: all.map(m => m.key), classificacao: "", estilo: "caixa" };
}

function getMonths() {
  const d = DOCS[state.doc];
  const meses = Math.max(1, +$("#vigenciaMeses").value || d.vigenciaMeses);
  const elab = state.docInfo.dataElaboracao || new Date().toISOString().slice(0, 10);
  const [y, m] = elab.split("-").map(Number);
  const out = [];
  for (let i = 0; i < meses; i++) {
    const dt = new Date(y, m - 1 + i, 1);
    out.push({ key: dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0"), label: MESES[dt.getMonth()] + " " + dt.getFullYear() });
  }
  return out;
}

function getVigencia() {
  const d = DOCS[state.doc];
  const meses = Math.max(1, +$("#vigenciaMeses").value || d.vigenciaMeses);
  const elab = state.docInfo.dataElaboracao || new Date().toISOString().slice(0, 10);
  const [y, m, dia] = elab.split("-").map(Number);
  const ini = new Date(y, m - 1, dia);
  const fim = new Date(y, m - 1 + meses, dia);
  fim.setDate(fim.getDate() - 1); // último dia da vigência
  return {
    inicio: fmt(ini), final: fmt(fim),
  };
}
function fmt(d) {
  return String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0") + "/" + d.getFullYear();
}

function renderCronograma() {
  sincronizarResponsaveisEmpresa();
  const meses = getMonths();
  const vig = getVigencia();
  $("#vigenciaInfo").textContent = "Vigência: " + vig.inicio + " À " + vig.final + " — " + meses.length + " meses";
  $("#cronoDataElab").value = state.docInfo.dataElaboracao || "";
  $("#vigenciaMeses").value = +$("#vigenciaMeses").value || DOCS[state.doc].vigenciaMeses;

  const list = $("#acoesList");
  list.innerHTML = "";
  $("#acaoCount").textContent = state.acoes.length + " ação(ões)";
  state.acoes.forEach(a => {
    const card = document.createElement("div");
    card.className = "acao-card";
    card.innerHTML = `
      <div class="acao-top">
        <div class="fg"><label>Item</label><input type="number" data-acao="${a.id}" data-af="item" value="${a.item}" style="max-width:80px"></div>
        <div class="fg"><label>Ação proposta</label><input data-acao="${a.id}" data-af="nome" value="${esc(a.nome)}"></div>
        <div class="fg" style="max-width:200px"><label>Responsável</label><input data-acao="${a.id}" data-af="responsavel" value="${esc(a.responsavel)}" readonly title="Sincronizado com o responsável preenchido no item 2"></div>
      </div>
      <div class="acao-top">
        <div class="mode-switch">
          <button data-mode="${a.id}" data-m="fixo" class="${a.modo==='fixo'?'active':''}">Previsto fixo (todos os meses)</button>
          <button data-modo-personalizar="${a.id}" class="${a.modo==='personalizado'?'active':''}">Personalizar meses</button>
        </div>
        <button class="icon-btn" data-del-acao="${a.id}">Remover</button>
      </div>`;
    list.appendChild(card);
  });
  $$("[data-acao]").forEach(inp => {
    inp.addEventListener("input", e => {
      const a = state.acoes.find(x => x.id === inp.dataset.acao);
      if (!a) return;
      a[inp.dataset.af] = inp.type === "number" ? (+inp.value || 0) : inp.value;
      save();
    });
  });
  $$("[data-mode]").forEach(btn => btn.addEventListener("click", () => {
    const a = state.acoes.find(x => x.id === btn.dataset.mode);
    if (!a) return;
    a.modo = btn.dataset.m;
    if (a.modo === "fixo") {
      a.meses = getMonths().map(m => m.key);
    }
    renderCronograma(); save();
  }));
  $$("[data-del-acao]").forEach(btn => btn.addEventListener("click", () => {
    state.acoes = state.acoes.filter(x => x.id !== btn.dataset.delAcao);
    renderCronograma(); save();
  }));
  renderCronoPreview();
}

function renderCronoPreview() {
  const meses = getMonths();
  const wrap = $("#cronoPreview");
  if (!meses.length) { wrap.innerHTML = "<p class='muted'>Defina a data de elaboração.</p>"; return; }
  let html = `<table class="crono-table"><thead><tr>
    <th>Item</th><th>Ações propostas</th><th>Responsável</th>`;
  meses.forEach(m => html += `<th>${m.label}</th>`);
  html += `</tr></thead><tbody>`;
  state.acoes.forEach(a => {
    const estilo = a.estilo || "caixa";
    html += `<tr><td>${a.item}</td><td class="acao-cell">${esc(a.nome)}</td><td>${esc(a.responsavel)}</td>`;
    meses.forEach(m => {
      const on = a.meses.includes(m.key);
      html += `<td>${on ? `<span class="mark ${estilo}"></span>` : ""}</td>`;
    });
    html += `</tr>`;
  });
  html += "</tbody></table>";
  wrap.innerHTML = html;
}

/* ---------------- Modal de personalização ---------------- */
let modalAcao = null;
$("#modalBackdrop").addEventListener("click", e => { if (e.target.id === "modalBackdrop") closeModal(); });
$("#modalClose").addEventListener("click", closeModal);
$("#modalCancel").addEventListener("click", closeModal);
$("#modalConfirm").addEventListener("click", confirmModal);

function openModal(acaoId) {
  const a = state.acoes.find(x => x.id === acaoId);
  if (!a) return;
  modalAcao = a;
  const meses = getMonths();
  $("#modalTitle").textContent = "Personalizar ação — " + (a.nome || "");
  const box = $("#modalMonths");
  box.innerHTML = "";
  const estilo = $('input[name="modalStyle"]:checked').value;
  meses.forEach(m => {
    const lbl = document.createElement("label");
    // Abre sempre desmarcado, para marcar apenas os meses desejados
    const checked = "";
    if (estilo === "circulo") {
      lbl.innerHTML = `<input type="checkbox" data-mk="${m.key}" ${checked}><span style="display:inline-block;width:16px;height:16px;border:2px solid #1f6feb;border-radius:50%;"></span>${m.label}`;
    } else {
      lbl.innerHTML = `<input type="checkbox" data-mk="${m.key}" ${checked}> ${m.label}`;
    }
    box.appendChild(lbl);
  });
  $$("input[name=modalStyle]").forEach(r => { r.onchange = () => openModal(acaoId); });
  $$("[data-mk]").forEach(i => i.addEventListener("change", updateMarkCount));
  updateMarkCount();
  const bd = $("#modalBackdrop");
  bd.hidden = false;
  bd.style.display = "flex"; // inline: prevalece sobre qualquer CSS (inclusive cacheado)
}
function closeModal() {
  const bd = $("#modalBackdrop");
  bd.hidden = true;
  bd.style.display = "none"; // fecha independente do CSS carregado
  modalAcao = null;
}
function updateMarkCount() {
  const n = $$("[data-mk]").filter(i => i.checked).length;
  $("#modalMarkCount").textContent = n;
}
function confirmModal() {
  if (!modalAcao) return;
  modalAcao.meses = $$("[data-mk]").filter(i => i.checked).map(i => i.dataset.mk);
  modalAcao.modo = "personalizado";
  modalAcao.estilo = $('input[name="modalStyle"]:checked').value;
  closeModal();
  renderCronograma(); save();
}
// Permite clicar direto no botão "Personalizar" da ação
document.addEventListener("click", e => {
  const btn = e.target.closest("[data-modo-personalizar]");
  if (btn) openModal(btn.dataset.modoPersonalizar);
});

/* ---------------- Tab 6: Anexos ---------------- */
const ANEXO_UPLOADS = {
  anexos: { input: "#anexoInput", msg: "#anexoMsg", limite: 10, nome: "Anexo X" },
  anexosArt: { input: "#anexoArtInput", msg: "#anexoArtMsg", limite: 2, nome: "Anexo XI – ART" },
};
Object.keys(ANEXO_UPLOADS).forEach(campo => {
  $(ANEXO_UPLOADS[campo].input).addEventListener("change", e => onAnexoUpload(e, campo));
});

function onAnexoUpload(e, campo = "anexos") {
  const config = ANEXO_UPLOADS[campo];
  const files = Array.from(e.target.files || []);
  const msg = $(config.msg);
  if (!files.length) return;
  if (!Array.isArray(state[campo])) state[campo] = [];
  const disponiveis = Math.max(0, config.limite - state[campo].length);
  const selecionados = files.slice(0, disponiveis);
  if (files.length > disponiveis) {
    toast(`Máximo de ${config.limite} imagens no ${config.nome}.`, "err");
  }
  if (!selecionados.length) {
    msg.textContent = `Limite de ${config.limite} imagens atingido.`;
    msg.className = "lookup-msg err";
    e.target.value = "";
    return;
  }
  msg.textContent = "Processando imagens…";
  msg.className = "lookup-msg";
  let pending = selecionados.length;
  selecionados.forEach(file => {
    const reader = new FileReader();
    reader.onload = () => {
      // comprime para manter o localStorage sob controle
      compressImage(reader.result, 1200, 0.72).then(dataUrl => {
        if (state[campo].length < config.limite) state[campo].push(dataUrl);
        if (--pending === 0) {
          renderAnexo(); save();
          msg.textContent = "✓ " + state[campo].length + " imagem(ns) adicionada(s).";
          msg.className = "lookup-msg ok";
        }
      });
    };
    reader.readAsDataURL(file);
  });
  e.target.value = "";
}
function compressImage(dataUrl, maxW, quality) {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;
      if (width > maxW) { height = Math.round(height * maxW / width); width = maxW; }
      const c = document.createElement("canvas");
      c.width = width; c.height = height;
      c.getContext("2d").drawImage(img, 0, 0, width, height);
      resolve(c.toDataURL("image/jpeg", quality));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}
function renderAnexoGrupo(campo, gridSeletor, emptySeletor, atributoExcluir, rotulo) {
  const imagens = Array.isArray(state[campo]) ? state[campo] : [];
  const grid = $(gridSeletor);
  const empty = $(emptySeletor);
  empty.hidden = imagens.length > 0;
  grid.innerHTML = "";
  imagens.forEach((src, i) => {
    const div = document.createElement("div");
    div.className = "anexo-item";
    div.innerHTML = `<button class="del" ${atributoExcluir}="${i}" aria-label="Excluir imagem ${i + 1}">×</button>
      <img src="${esc(src)}" alt="${esc(rotulo)} ${i + 1}"><div class="pos">Imagem ${i + 1}</div>`;
    grid.appendChild(div);
  });
  $$(`[${atributoExcluir}]`).forEach(btn => btn.addEventListener("click", () => {
    state[campo].splice(+btn.getAttribute(atributoExcluir), 1);
    renderAnexo(); save();
  }));
}
function renderAnexo() {
  renderAnexoGrupo("anexos", "#anexoGrid", "#anexoEmpty", "data-del-anexo", "Levantamento psicossocial");
  renderAnexoGrupo("anexosArt", "#anexoArtGrid", "#anexoArtEmpty", "data-del-anexo-art", "ART");
}

/* ---------------- Tab 7: gerar documento ---------------- */
$("#btnGerar").addEventListener("click", gerarDocumento);
$("#btnImprimir").addEventListener("click", () => window.print());

/* Resumo do quadro de EPI para a etapa 7: colunas e marcações preenchidas. */
function resumoQuadroEpi() {
  const epis = state.epis || [];
  const total = epis.length * state.cargos.length;
  if (!total) return epis.length ? `${epis.length} EPI(s) · sem cargos` : "não preenchido";
  let preenchidas = 0;
  state.cargos.forEach(c => epis.forEach(e => { if (marcaEpi(c, e.id)) preenchidas++; }));
  return `${epis.length} EPI(s) · ${preenchidas} de ${total} marcações`;
}

function renderResumo() {
  if (!state.doc) { $("#resumo").innerHTML = "<p class='muted'>Selecione um modelo na etapa 1.</p>"; return; }
  const d = DOCS[state.doc];
  const vig = getVigencia();
  $("#resumo").innerHTML = `
    <div class="item"><b>Documento</b>${esc(d.nome)}</div>
    <div class="item"><b>Empresa</b>${esc(state.empresa.razaoSocial || "—")}</div>
    <div class="item"><b>Unidade</b>${esc(state.empresa.unidade || "—")}</div>
    <div class="item"><b>Elaboração</b>${esc(state.docInfo.dataElaboracao || "—")}</div>
    <div class="item"><b>Vigência</b>${vig.inicio} À ${vig.final}</div>
    <div class="item"><b>Cargos</b>${state.cargos.length}</div>
    <div class="item"><b>Quadro de EPI</b>${esc(resumoQuadroEpi())}</div>
    <div class="item"><b>Ações no cronograma</b>${state.acoes.length}</div>
    <div class="item"><b>Imagens Anexo X</b>${state.anexos.length}</div>
    <div class="item"><b>Imagens Anexo XI – ART</b>${(state.anexosArt || []).length}</div>
    <div class="item"><b>Logo do cliente</b>${state.empresa.logo ? "✓ enviada" : "—"}</div>`;
  $("#btnImprimir").disabled = false;
}

/* Histórico de revisões da capa: lista a Rev. 00 (original) + as revisões
   adicionadas e permite incluir novas (Rev. 01, 02...) preservando os registros. */
function renderRevisoes() {
  const wrap = $("#revisoes");
  if (!wrap) return;
  const original = { rev: "00", data: fmtDate(state.docInfo.dataElaboracao), historico: "Elaboração." };
  const adicionadas = (state.revisoes || []).slice();
  const todos = [original].concat(adicionadas);
  wrap.innerHTML = todos.map((r, i) =>
    `<div class="rev-row ${i === 0 ? "rev-original" : ""}"><span class="rev-n">Rev. ${esc(r.rev)}</span><span class="rev-d">${esc(r.data)}</span><span class="rev-h">${esc(r.historico)}</span></div>`
  ).join("");
  // data padrão para nova revisão = hoje
  const dt = $("#revData");
  if (dt && !dt.value) dt.value = new Date().toISOString().slice(0, 10);
}

function adicionarRevisao() {
  const data = ($("#revData").value || "").trim();
  const historico = ($("#revMotivo").value || "").trim();
  if (!data) { toast("Informe a data da alteração.", "err"); return; }
  if (!historico) { toast("Informe o motivo da alteração.", "err"); return; }
  const rows = state.revisoes || [];
  // número da próxima revisão: máximo atual + 1, formatado com 2 dígitos
  const maxRev = rows.reduce((m, r) => Math.max(m, parseInt(r.rev || "0", 10) || 0), 0);
  const next = String(maxRev + 1).padStart(2, "0");
  rows.push({ rev: next, data: fmtDate(data), historico });
  state.revisoes = rows;
  save();
  $("#revMotivo").value = "";
  renderRevisoes();
  toast("Revisão " + next + " adicionada à capa.", "ok");
}

$("#btnAdicionarRev").addEventListener("click", adicionarRevisao);

/* Número da revisão atual (a mais recente do histórico). Rev. 00 quando não
   houver revisões adicionadas; senão o maior número registrado. */
function revAtual(st) {
  const rows = (st && st.revisoes) || [];
  if (!rows.length) return "00";
  const maxRev = rows.reduce((m, r) => Math.max(m, parseInt(r.rev || "0", 10) || 0), 0);
  return String(maxRev).padStart(2, "0");
}

/* ---------------- Cabeçalho e rodapé das páginas (guia de design) ---------------- */
function buildHeader(pageno, total, d, st) {
  const logoElab = '<img src="assets/logo.png" class="phead-logo" alt="Logo">';
  const logoCliente = st.empresa.logo ? `<img src="${st.empresa.logo}" class="phead-logo phead-logo-client" alt="Logo do cliente">` : "";
  const title = d.nome || "";
  const nomeEmp = st.empresa.razaoSocial || "";
  const ref = st.empresa.unidade || "";
  return `<div class="phead"><table class="phead-tbl"><tr>
    <td class="c-client">${logoCliente}</td>
    <td class="c-title"><div class="phead-doc">${esc(title)}</div><div class="phead-emp">${esc(nomeEmp)}</div>${ref ? `<div class="phead-unit">${esc(ref)}</div>` : ""}</td>
    <td class="c-pag">REV. ${revAtual(st)}<br>PÁGINA ${pageno} / ${total}</td>
    <td class="c-logo">${logoElab}</td>
  </tr></table></div>`;
}
function buildFooter(st, d) {
  const rodap3 = d && d.rodape3; // true: logo + 3 unidades + site | false: só logo + site
  const unidades = UNIDADES_RODAPE.map(u =>
    `<div class="u"><b>${esc(u.nome)}</b>${esc(u.tel)}<br>${esc(u.end)}</div>`
  ).join("");
  return `<div class="pfoot">
    <div class="pfoot-row">
      <div class="lg"><img src="assets/logo.png" alt="Grupo Performance"></div>
      <div class="unidades">${rodap3 ? unidades : ""}</div>
    </div>
    <div class="site">WWW.PERFORMANCEOCUPACIONAL.COM.BR</div>
  </div>`;
}

/* ---------------- P2: páginas cujo conteúdo não cabe na folha ---------------
   Alguns templates geram conteúdo mais alto que a folha A4 (tabelas achatadas,
   texto longo, tabelas de riscos amplas). Sem este passe, o excedente é cortado
   na impressão. Cada .page que excede é dividida em várias .page — texto cortado
   em limite de linha, tabelas cortadas por linhas com o cabeçalho repetido —
   antes da injeção de cabeçalho/rodapé, que então numera todas as folhas. */
const PAGINA_PULAR = /(^|\s)(cover|plano-acao-page|matriz-risco-page|matriz-classificacao-page|lista-presenca-page|epi-quadro-page|ficha-epi-page|anexo-imagem-page|anexo-psicossocial-page|anexo-v-page|formulario-page|divulgacao-page)(\s|$)/;

/* Altura fixa de cabeçalho+rodapé (logos forcados como em medirPaginaAnexo). */
function medirFixoPagina(d, st) {
  const probe = document.createElement("div");
  probe.className = "doc-print show";
  probe.setAttribute("aria-hidden", "true");
  probe.style.cssText = "position:absolute; left:-10000px; top:0; visibility:hidden; pointer-events:none;";
  probe.innerHTML = `<div class="page" style="height:auto; min-height:0">${buildHeader(1, 1, d, st)}${buildFooter(st, d)}</div>`;
  const pagina = probe.firstElementChild;
  pagina.querySelectorAll(".phead-logo").forEach(img => {
    if (img.complete && img.naturalWidth) return;
    img.style.height = img.classList.contains("phead-logo-client") ? "64px" : "52px";
  });
  document.body.appendChild(probe);
  const head = pagina.querySelector(".phead");
  const foot = pagina.querySelector(".pfoot");
  const altHead = head.getBoundingClientRect().height
    + (parseFloat(getComputedStyle(head).marginTop) || 0)
    + (parseFloat(getComputedStyle(head).marginBottom) || 0);
  const altFoot = foot.getBoundingClientRect().height
    + (parseFloat(getComputedStyle(foot).marginTop) || 0);
  probe.remove();
  return { altHead, altFoot };
}

/* Insets verticais da folha: borda + padding + a faixa tricolor do ::before
   (margin-top negativo igual ao padding puxa ela para o topo da página). */
function insetsPagina(page) {
  const cs = getComputedStyle(page);
  const antes = getComputedStyle(page, "::before");
  let topo = (parseFloat(cs.borderTopWidth) || 0) + (parseFloat(cs.paddingTop) || 0);
  if (antes.content && antes.content !== "none" && antes.content !== "normal") {
    topo += (parseFloat(antes.marginTop) || 0)
      + (parseFloat(antes.height) || 0)
      + (parseFloat(antes.marginBottom) || 0);
  }
  return { topo, base: parseFloat(cs.paddingBottom) || 0 };
}

/* Altura externa de um nó filho (margens incluídas). Nós de texto são medidos
   pela união dos retângulos das linhas; whitespace-only em flex não renderiza
   (0), em contexto de bloco cada \n preservado vira uma linha. */
function alturaDoNo(no, pai) {
  if (no.nodeType === Node.TEXT_NODE) {
    if (!no.data) return 0;
    const r = document.createRange();
    r.selectNodeContents(no);
    const rects = r.getClientRects();
    if (rects.length) {
      let top = Infinity, bottom = -Infinity;
      for (const rc of rects) {
        if (rc.top < top) top = rc.top;
        if (rc.bottom > bottom) bottom = rc.bottom;
      }
      return bottom - top;
    }
    if (pai) {
      const disp = getComputedStyle(pai).display;
      if (disp !== "flex" && disp !== "inline-flex" && disp !== "grid" && disp !== "inline-grid") {
        const quebras = (no.data.match(/\n/g) || []).length;
        const lh = parseFloat(getComputedStyle(pai).lineHeight);
        if (quebras && lh) return quebras * lh;
      }
    }
    return 0;
  }
  if (no.nodeType !== Node.ELEMENT_NODE) return 0;
  const r = no.getBoundingClientRect();
  const cs = getComputedStyle(no);
  return r.height + (parseFloat(cs.marginTop) || 0) + (parseFloat(cs.marginBottom) || 0);
}

/* Melhor ponto de corte de um nó de texto cuja parte caiba em maxAlt px:
   busca binária sobre as quebras de \n (corte limpo); se nenhuma linha
   completa couber, busca binária por caracteres (linha gigante única). */
function acharCorteTexto(no, maxAlt) {
  const dados = no.data;
  if (!dados || maxAlt <= 0) return 0;
  const r = document.createRange();
  const altAte = (off) => {
    if (off <= 0) return 0;
    r.setStart(no, 0);
    r.setEnd(no, off);
    const rects = r.getClientRects();
    if (!rects.length) return 0;
    let top = Infinity, bottom = -Infinity;
    for (const rc of rects) {
      if (rc.top < top) top = rc.top;
      if (rc.bottom > bottom) bottom = rc.bottom;
    }
    return bottom - top;
  };
  const cortes = [0];
  for (let i = 0; i < dados.length; i++) if (dados.charCodeAt(i) === 10) cortes.push(i + 1);
  let lo = 0, hi = cortes.length - 1, melhor = 0;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (altAte(cortes[mid]) <= maxAlt) { melhor = mid; lo = mid + 1; }
    else hi = mid - 1;
  }
  if (melhor > 0) return cortes[melhor];
  lo = 1; hi = dados.length; let melhorCar = 0;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (altAte(mid) <= maxAlt) { melhorCar = mid; lo = mid + 1; }
    else hi = mid - 1;
  }
  if (melhorCar > 0) {
    const esp = dados.lastIndexOf(" ", melhorCar - 1);
    if (esp > melhorCar - 80 && esp > 0) return esp + 1;
  }
  return melhorCar;
}

/* Divide uma tabela que não cabe em uma folha: a original fica com o primeiro
   grupo de linhas; clones (mesmos atributos, colgroup e thead) recebem os
   demais — o cabeçalho se repete em cada folha. */
function dividirTabela(t, disp) {
  if (!t.tBodies || t.tBodies.length !== 1) return null;
  const thead = t.tHead;
  const altCab = thead ? alturaDoNo(thead, t) : 0;
  if (altCab >= disp) return null;
  const tbody = t.tBodies[0];
  const linhas = Array.from(tbody.rows);
  if (linhas.length < 2) return null;
  if (tbody.querySelector("[rowspan]")) return null; // rowspan cruza o corte: não divide
  const alturas = linhas.map(r => alturaDoNo(r, tbody));
  const grupos = [[]];
  let alt = altCab;
  linhas.forEach((linha, i) => {
    if (alt + alturas[i] > disp && grupos[grupos.length - 1].length) {
      grupos.push([]);
      alt = altCab;
    }
    grupos[grupos.length - 1].push(linha);
    alt += alturas[i];
  });
  if (grupos.length <= 1) return null;
  linhas.forEach(r => r.remove());
  grupos[0].forEach(r => tbody.appendChild(r));
  const saida = [t];
  const cg = t.querySelector(":scope > colgroup");
  const pai = t.parentNode;
  let ref = t.nextSibling;
  for (let g = 1; g < grupos.length; g++) {
    const nova = t.cloneNode(false);
    if (cg) nova.appendChild(cg.cloneNode(true));
    if (thead) nova.appendChild(thead.cloneNode(true));
    const nt = document.createElement("tbody");
    grupos[g].forEach(r => nt.appendChild(r));
    nova.appendChild(nt);
    if (pai) { pai.insertBefore(nova, ref); ref = nova; } // anexa já: medição exige layout
    saida.push(nova);
  }
  return saida;
}

/* Título de item/seção (ex.: "10. HIERARQUIA...", "1) ELIMINAÇÃO..."). */
function ehTitulo(no) {
  if (!no || no.nodeType !== Node.ELEMENT_NODE) return false;
  if (no.classList.contains("def-title") || no.classList.contains("sub-title")) return true;
  const b = no.tagName === "B" ? no : no.querySelector(":scope > b");
  if (!b) return false;
  const t = (b.textContent || "").trim();
  return /^\d{1,2}\.\s/.test(t) || /^\d+\)\s/.test(t);
}

/* Atualiza o índice analítico (.idx-table) com a paginação real do documento
   gerado: cada linha passa a apontar para a primeira página onde o título do
   item aparece. Linhas sem correspondência encontrada mantêm o valor do modelo. */
function atualizarIndice(container) {
  const tabela = container.querySelector(".idx-table");
  if (!tabela) return;
  const norm = (s) => (s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().replace(/\s+/g, " ").trim();
  const porNumero = new Map();
  const paginas = Array.from(container.querySelectorAll(".page"))
    .filter((p) => p.closest(".page") === p);
  paginas.forEach((page, idx) => {
    const pageno = idx + 1;
    let texto = page.innerText || "";
    if (container.classList.contains("doc-pgr18")) {
      const content = page.cloneNode(true);
      content.querySelectorAll(".idx-table, .phead, .pfoot").forEach(n => n.remove());
      texto = content.textContent || "";
    }
    if ((idx >= 2 || container.classList.contains("doc-pgr18")) && /PLANILHA DE APRESENTAÇÃO DA EMPRESA ELABORADORA/.test(texto) && !porNumero.has("2")) porNumero.set("2", pageno);
    if ((idx >= 2 || container.classList.contains("doc-pgr18")) && /PLANILHA DE APRESENTAÇÃO DA EMPRESA/.test(texto) && !porNumero.has("1")) porNumero.set("1", pageno);
    if (!container.classList.contains("doc-pgr18") && /CARGO 1\b/.test(texto) && !porNumero.has("19")) porNumero.set("19", pageno);
    if (!container.classList.contains("doc-pgr18") && /Nenhum cargo registrado/.test(texto) && !porNumero.has("19")) porNumero.set("19", pageno);
    page.querySelectorAll("b").forEach((b) => {
      const m = norm(b.textContent).match(/^(\d{1,2})\.\s/);
      if (m && !porNumero.has(m[1])) porNumero.set(m[1], pageno);
    });
  });
  tabela.querySelectorAll("tbody tr").forEach((tr) => {
    const celNum = tr.querySelector(".idx-n");
    const celPag = tr.querySelector(".idx-p");
    if (!celNum || !celPag) return;
    const num = (celNum.textContent || "").replace(".", "").trim();
    const pag = porNumero.get(num);
    if (pag) celPag.textContent = String(pag);
  });
}

/* Empacota nós em grupos que cabem em disp px. Nós maiores que a folha são
   divididos (texto → corte; tabela → linhas; outros → recursão nos filhos). */
function agruparParaPaginas(nos, disp) {
  const grupos = [];
  let atual = [];
  let alt = 0;
  const fila = Array.from(nos);
  let passos = 0;
  while (fila.length && passos++ < 8000) {
    const no = fila[0];
    const h = alturaDoNo(no, no.parentNode);
    // título órfão: se o título + o próximo nó não cabem no resto da folha,
    // o título desce para a próxima página (não fica sozinho no fim).
    if (atual.length && ehTitulo(no)) {
      const prox = fila[1];
      let hProx = prox ? alturaDoNo(prox, prox.parentNode) : 0;
      if (no.closest(".doc-pgr18") && prox &&
          (prox.nodeType === Node.TEXT_NODE || prox.matches?.(".doc-p"))) {
        // A splittable paragraph only needs three accompanying lines, not its
        // entire height. Other templates retain their original pagination.
        const line = parseFloat(getComputedStyle(no.parentNode).lineHeight) || 17;
        hProx = Math.min(hProx, line * 3);
      }
      if (alt + h + hProx > disp) { grupos.push(atual); atual = []; alt = 0; continue; }
    }
    if (h <= disp - alt) {
      atual.push(no); alt += h; fila.shift(); continue;
    }
    // nó de texto que cabe numa folha vazia, mas não no resto desta: corta-o
    // para aproveitar o espaço que sobra (em vez de descer o texto inteiro
    // e deixar a folha meio vazia). O resto continua na próxima folha.
    if (no.nodeType === Node.TEXT_NODE && atual.length) {
      const corte = acharCorteTexto(no, disp - alt);
      if (corte > 0 && corte < no.data.length) {
        const resto = no.splitText(corte);
        atual.push(no);
        grupos.push(atual); atual = []; alt = 0;
        fila.shift(); fila.unshift(resto);
        continue;
      }
    }
    // elemento (tabela, lista, bloco) que cabe numa folha vazia, mas não no
    // resto desta: divide-o para aproveitar o espaço que sobra, em vez de
    // descer o elemento inteiro e deixar a folha meio vazia.
    if (no.nodeType === Node.ELEMENT_NODE && atual.length) {
      const dividido = no.closest(".doc-pgr18") && no.matches("table.pgr18-small-table") ? null
        : no.tagName === "TABLE" ? dividirTabela(no, disp - alt) : dividirFilhosDoElemento(no, disp - alt);
      if (dividido && dividido.length > 1) {
        fila.shift();
        for (let k = dividido.length - 1; k >= 0; k--) fila.unshift(dividido[k]);
        continue;
      }
    }
    if (h <= disp) {
      if (atual.length) { grupos.push(atual); atual = []; alt = 0; continue; }
      atual.push(no); alt += h; fila.shift(); continue;
    }
    if (atual.length) { grupos.push(atual); atual = []; alt = 0; continue; }
    // página vazia e o nó ainda não cabe: tenta dividir
    if (no.nodeType === Node.TEXT_NODE) {
      const corte = acharCorteTexto(no, disp);
      if (corte > 0 && corte < no.data.length) {
        const resto = no.splitText(corte);
        atual.push(no);
        grupos.push(atual); atual = []; alt = 0;
        fila.shift(); fila.unshift(resto);
        continue;
      }
      atual.push(no); alt += h; fila.shift(); continue;
    }
    if (no.nodeType === Node.ELEMENT_NODE) {
      const dividido = no.tagName === "TABLE" ? dividirTabela(no, disp) : dividirFilhosDoElemento(no, disp);
      if (dividido && dividido.length > 1) {
        fila.shift();
        for (let k = dividido.length - 1; k >= 0; k--) fila.unshift(dividido[k]);
        continue;
      }
      atual.push(no); alt += h; fila.shift(); continue;
    }
    atual.push(no); alt += h; fila.shift();
  }
  if (fila.length) { if (atual.length) grupos.push(atual); grupos.push(fila); }
  else if (atual.length) grupos.push(atual);
  // Remove grupos compostos apenas por nós de texto em branco (evita páginas vazias
  // causadas por quebras de linha residuais quando white-space: pre-wrap).
  const isWhitespaceOnly = (nos) => nos.length > 0 && nos.every(n => n.nodeType === Node.TEXT_NODE && !n.data.trim());
  const filtrados = grupos.filter(g => !isWhitespaceOnly(g));
  return filtrados.length ? filtrados : grupos;
}

/* Divide um elemento genérico (ex.: .bloco com tabela gigante) pelos filhos:
   o original fica com o primeiro grupo, clones da mesma classe com os demais. */
function dividirFilhosDoElemento(el, disp) {
  if (el.nodeType !== Node.ELEMENT_NODE) return null;
  const cs = getComputedStyle(el);
  const fixo = (parseFloat(cs.marginTop) || 0) + (parseFloat(cs.marginBottom) || 0)
    + (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0)
    + (parseFloat(cs.borderTopWidth) || 0) + (parseFloat(cs.borderBottomWidth) || 0);
  const interno = disp - fixo;
  if (interno <= 20) return null;
  const filhos = Array.from(el.childNodes);
  if (!filhos.length) return null;
  const grupos = agruparParaPaginas(filhos, interno);
  if (!grupos || grupos.length <= 1) return null;
  const g0 = new Set(grupos[0]);
  Array.from(el.childNodes).forEach(n => { if (!g0.has(n)) n.remove(); });
  grupos[0].forEach(n => el.appendChild(n));
  const pecas = [el];
  const pai = el.parentNode;
  let ref = el.nextSibling;
  for (let g = 1; g < grupos.length; g++) {
    const clone = el.cloneNode(false);
    grupos[g].forEach(n => clone.appendChild(n));
    if (pai) { pai.insertBefore(clone, ref); ref = clone; } // anexa já: medição exige layout
    pecas.push(clone);
  }
  return pecas;
}

/* Página original fica com o grupo 0; cada grupo seguinte vira uma nova .page
   (mesma classe → mesma folha/orientação) logo após a anterior. */
function reconstruirPagina(page, grupos) {
  if (!grupos || grupos.length <= 1) return;
  const g0 = new Set(grupos[0]);
  Array.from(page.childNodes).forEach(n => { if (!g0.has(n)) n.remove(); });
  grupos[0].forEach(n => page.appendChild(n));
  let anterior = page;
  for (let g = 1; g < grupos.length; g++) {
    const nova = page.cloneNode(false);
    grupos[g].forEach(n => nova.appendChild(n));
    anterior.parentNode.insertBefore(nova, anterior.nextSibling);
    anterior = nova;
  }
}

/* Passe principal: divide todas as .page (topo do documento) cujo conteúdo
   não cabe na folha. Roda com o documento já anexado (medição exige layout)
   e antes da injeção de cabeçalho/rodapé. */
/* NR-18 only: source .page blocks are sections, not mandatory sheets.
   Keep the existing measured splitter and final header/footer numbering. */
function prepararFluxoPgr18(container, d, st) {
  const fixo = medirFixoPagina(d, st);
  const pages = Array.from(container.children).filter(p => p.classList.contains("page"));
  for (const page of pages) {
    if (page.classList.contains("cover")) continue;
    // Turn anonymous pre-wrap paragraphs into independently measurable blocks.
    // Inline markup stays in the same paragraph; tables/explicit blocks stay intact.
    let par = null;
    const flush = () => { par = null; };
    for (const node of Array.from(page.childNodes)) {
      if (node.nodeType === Node.TEXT_NODE) {
        const parts = node.data.split(/\n\s*\n/);
        parts.forEach((part, i) => {
          if (i) flush();
          if (!part.trim()) {
            if (par && parts.length === 1) par.appendChild(document.createTextNode(" "));
            return;
          }
          if (!par) { par = document.createElement("div"); par.className = "doc-p pgr18-flow-paragraph"; page.insertBefore(par, node); }
          par.appendChild(document.createTextNode(part.replace(/\s+/g, " ")));
        });
        node.remove();
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        if (node.matches("b:not(.pgr18-section-title), strong, em, i, span, br, a")) {
          if (!par) { par = document.createElement("div"); par.className = "doc-p pgr18-flow-paragraph"; page.insertBefore(par, node); }
          par.appendChild(node);
        } else flush();
      }
    }
    page.querySelectorAll("table").forEach(table => {
      // Only small tables stay indivisible. Long tables use the existing row splitter.
      table.classList.toggle("pgr18-small-table", table.getBoundingClientRect().height <= 80 * MM_PX);
    });
  }
  let previous = null;
  for (const page of pages) {
    if (page.classList.contains("cover")) { previous = null; continue; }
    if (!previous) { previous = page; continue; }
    // Different page classes can carry landscape geometry or image/form layouts.
    // Never discard those classes by mixing incompatible sections.
    const shortPortrait = p => Array.from(p.classList).every(c =>
      ["page", "ficha-epi-page", "anexo-texto-page"].includes(c));
    const compatible = (previous.className === page.className ||
      (shortPortrait(previous) && shortPortrait(page))) && previous.style.cssText === page.style.cssText;
    const { topo, base } = insetsPagina(previous);
    const landscape = getComputedStyle(previous).width && previous.getBoundingClientRect().width > 250 * MM_PX;
    const available = (landscape ? 210 : 297) * MM_PX - topo - base - fixo.altHead - fixo.altFoot - 16;
    const used = Array.from(previous.childNodes).reduce((sum, n) => sum + alturaDoNo(n, previous), 0);
    const major = page.querySelector('.idx-table, .epi-anexo-titulo, .anexo-titulo') || /^\s*(?:\d+\.\s*)?ANEXO\b/i.test(page.textContent);
    let lastSheetUsed = used;
    if (compatible && major && used > available) {
      // Measure the actual last sheet, not a modulo approximation (titles,
      // indivisible rows and margins leave variable amounts of unused space).
      const probe = previous.cloneNode(true);
      previous.after(probe);
      const groups = agruparParaPaginas(probe.childNodes, available);
      lastSheetUsed = groups.length ? groups[groups.length - 1].reduce((sum, n) => sum + alturaDoNo(n, n.parentNode), 0) : 0;
      probe.remove();
    }
    if (compatible && !(major && lastSheetUsed > available * .6)) {
      page.classList.forEach(c => previous.classList.add(c));
      while (page.firstChild) previous.appendChild(page.firstChild);
      page.remove();
    } else previous = page;
  }
}

function paginarPaginasAltas(container, d, st) {
  if (d.template === "pgr_nr18") prepararFluxoPgr18(container, d, st);
  const fixo = medirFixoPagina(d, st);
  const paginas = Array.from(container.querySelectorAll(".page"))
    .filter(p => p.closest(".page") === p); // só páginas de topo (não aninhadas)
  for (const page of paginas) {
    if (d.template === "pgr_nr18" ? page.matches(".cover, .anexo-imagem-page, .anexo-v-page") : PAGINA_PULAR.test(page.className)) continue;
    if (page.style.height && page.style.height !== "auto" && d.template !== "pgr_nr18") continue;
    const paisagem = /cargo-riscos-ampla|plano-acao-page|matriz-risco-page|lista-presenca-page/.test(page.className);
    const folha = (paisagem ? 210 : 297) * MM_PX;
    const { topo, base } = insetsPagina(page);
    // Folga de segurança na paginação: o PGR NR-01 tem os itens 3-18 num fluxo
    // contínuo que o paginador precisa dividir, e a medição de nós de texto
    // subestima em ~1-2 linhas as quebras "\n\n" do modelo — sem ela a folha
    // estoura a A4 e o rodapé cai numa folha extra na impressão. Nos demais
    // modelos, que já nascem com quebras por página, mantém-se a folga original.
    const seguranca = d.template === "pgr_nr01" ? 48 : d.template === "pgr_nr18" ? 16 : 2;
    const disp = folha - topo - base - fixo.altHead - fixo.altFoot - seguranca;
    if (disp < 100) continue;
    let soma = 0;
    for (const n of page.childNodes) soma += alturaDoNo(n, page);
    const following = page.nextSibling;
    if (soma > disp) reconstruirPagina(page, agruparParaPaginas(page.childNodes, disp));
    if (d.template === "pgr_nr18") {
      let last = page;
      while (last.nextSibling && last.nextSibling !== following) last = last.nextSibling;
      if (last.nodeType === Node.ELEMENT_NODE) last.classList.add("pgr18-section-last");
    }
  }
}

function gerarDocumento() {
  if (!state.doc) { toast("Selecione um modelo primeiro.", "err"); return; }
  const d = DOCS[state.doc];
  const tpl = (window.TEMPLATES || {})[d.template];
  if (!tpl) { toast("Template não encontrado.", "err"); return; }
  const vig = getVigencia();

  // valores dos placeholders
  const rtec = respTecDados(); // responsável técnico selecionado (preset ou manual)
  const responsavelEmpresa = String(state.empresa.responsavel || "").trim();
  const vals = {
    NOME_EMPRESA: state.empresa.razaoSocial || "",
    UNIDADE: state.empresa.unidade || "",
    VIGENCIA_INICIO: vig.inicio,
    VIGENCIA_FINAL: vig.final,
    DATA_ELABORACAO: fmtDate(state.docInfo.dataElaboracao),
    DATA_ASSINATURA: fmtDate(state.docInfo.dataElaboracao),
    CIDADE: state.docInfo.cidadeAssinatura || state.empresa.cidade || "",
    UF: state.empresa.uf || "",
    RESPONSAVEL_EMPRESA: responsavelEmpresa,
    ELABORADOR: rtec.nome || "",
    RESP_NOME: rtec.nome || "",
    RESP_TITULO: rtec.titulo || "",
    RESP_REGISTRO: rtec.registro || "",
    RESP_CONTACT: rtec.contato || "",
    RESP_EXTRA: rtec.extra || "",
  };
  let html = tpl;
  Object.keys(vals).forEach(k => {
    html = html.split("{{" + k + "}}").join(esc(vals[k]));
  });
  // substitui a tag {{RAZAO_SOCIAL}} pelo nome real da empresa (razão social preenchida em Empresa & dados > Empresa ciente)
  html = html.split("{{RAZAO_SOCIAL}}").join(esc(state.empresa.razaoSocial || ""));
  // logo na capa do documento: usa a logo do cliente, se enviada; senão a logo da elaboradora
  const logoSrc = state.empresa.logo || "assets/logo.png";
  html = html.split("{{LOGO}}").join(`<img src="${logoSrc}" class="doc-logo" alt="Logo">`);
  // logo do cliente abaixo do nome da empresa na capa (apenas se enviada)
  html = html.split('<img class="cover-client" src="{{LOGO_IMG}}" alt="Logo do cliente">').join(
    state.empresa.logo ? `<img src="${state.empresa.logo}" class="cover-client" alt="Logo do cliente">` : ""
  );
  // marca a primeira página como capa + linha tricolor central (estilo do guia)
  html = html.replace('<div class="page">', '<div class="page cover"><div class="cover-line"></div>');
  // blocos
  html = html.split("{{BLOCK:empresa}}").join(blocoEmpresa(state.empresa));
  html = html.split("{{BLOCK:elaboradora}}").join(blocoElaboradora(state.elaboradora));
  html = html.split("{{BLOCK:elaboradoraTexto}}").join(blocoElaboradoraTexto());
  if (d.template === "pgr_nr01") {
    html = html.split("{{BLOCK:planoAcao}}").join(blocoPlanoAcao());
    html = html.split("{{BLOCK:quadroEpi}}").join(blocoQuadroEpi());
    html = html.split("{{BLOCK:fichaEpi}}").join(blocoFichaEpi());
    html = html.split("{{BLOCK:listaPresenca}}").join(blocoListaPresenca("divulgacao"));
    html = html.split("{{BLOCK:listaPresencaCapacitacao}}").join(blocoListaPresenca("capacitacao"));
    html = html.split("{{BLOCK:anexoV}}").join(blocoAnexoV());
    html = html.split("{{BLOCK:emergencia}}").join(blocoEmergencia());
    html = html.split("{{BLOCK:formulario}}").join(blocoFormulario());
    html = html.split("{{BLOCK:divulgacao}}").join(blocoDivulgacao());
    html = html.split("{{BLOCK:anexoXTexto}}").join(blocoAnexoXTexto());
  }
  html = html.split("{{BLOCK:cronograma}}").join(blocoCronograma());
  if (d.temCargos) html = html.split("{{BLOCK:cargos}}").join(blocoCargos(d));
  if (d.podeAnexo) {
    html = html.split("{{BLOCK:anexox}}").join(blocoAnexox());
    html = html.split("{{BLOCK:anexoxi}}").join(blocoAnexoxi());
    html = html.split("{{BLOCK:referenciaAnexoXI}}").join(blocoReferenciaAnexoXI());
  }
  html = html.split("{{BLOCK:revisoes}}").join(blocoRevisoes());
  // qualquer token restante
  html = html.replace(/\{\{[^}]+\}\}/g, "");

  const container = document.createElement("div");
  container.className = "doc-print show" + (d.template === "pgr_nr18" ? " doc-pgr18" : "");
  container.innerHTML = html;
  const oldDoc = document.querySelector(".doc-print.show");
  if (oldDoc && oldDoc !== container) oldDoc.remove();
  document.body.appendChild(container); // anexado antes de medir (P2 exige layout)
  paginarPaginasAltas(container, d, state); // divide páginas cujo conteúdo não cabe
  // injeta cabeçalho (tabela de 5 colunas) e rodapé em cada página (exceto a capa),
  // já com a numeração final (inclui as folhas criadas pelo passe P2)
  const pages = container.querySelectorAll(".page");
  const total = pages.length;
  pages.forEach((page, idx) => {
    if (idx === 0) return; // capa: não recebe cabeçalho/rodapé do guia
    const pageno = idx + 1;
    page.insertAdjacentHTML("afterbegin", buildHeader(pageno, total, d, state));
    page.insertAdjacentHTML("beforeend", buildFooter(state, d));
  });
  atualizarIndice(container); // índice analítico com a paginação final
  $("#btnImprimir").disabled = false;
  // scroll para o documento
  if (typeof container.scrollIntoView === "function") {
    container.scrollIntoView({ behavior: "smooth" });
  }
  toast("Documento gerado — use “Imprimir / Exportar PDF”.", "ok");
}

function fmtDate(d) {
  if (!d) return "";
  const [y, m, dd] = d.split("-");
  return dd + "/" + m + "/" + y;
}

function blocoEmpresa(e) {
  const total = (+e.numMasc || 0) + (+e.numFem || 0);
  const rows = [
    ["Razão Social", e.razaoSocial], ["Nome Fantasia", e.nomeFantasia],
    ["Ramo de Atividade", e.cnaeTexto], ["CNPJ", e.cnpj],
    ["Inscrição Estadual", e.inscEstadual], ["Endereço", [e.endereco, e.numero, e.complemento].filter(Boolean).join(", ")],
    ["Bairro", e.bairro], ["Cidade", e.cidade], ["Estado", e.uf], ["CEP", e.cep],
    ["Responsável", e.responsavel], ["Telefone", e.telefone], ["E-mail", e.email],
    ["Número de colaboradores", `Masculino: ${e.numMasc || 0} / Feminino: ${e.numFem || 0} / Total: ${total}`],
    ["Horário de trabalho", e.horario],
    ["Código da Atividade (CNAE)", e.cnaeCodigo], ["Grau de risco", e.grauRisco],
    ["Atividade Principal", e.cnaeTexto],
  ];
  return tableSimples(rows, "PLANILHA DE APRESENTAÇÃO DA EMPRESA", "planilha-empresa");
}
function blocoElaboradora() {
  const el = ELABORADORA_FIXA;
  const rows = [
    ["Razão Social", el.razaoSocial],
    ["Ramo de Atividade", el.cnaeTexto],
    ["CNPJ", el.cnpj],
    ["Inscrição Estadual", el.inscEstadual],
    ["Endereço", el.endereco],
    ["Bairro", el.bairro],
    ["Cidade", el.cidade],
    ["Estado", el.uf],
    ["CEP", el.cep],
    ["Responsável", el.responsavel],
    ["Telefone", el.telefone],
    ["E-mail", el.email],
    ["Código da Atividade (CNAE)", el.cnaeCodigo],
    ["Grau de risco", el.grauRisco],
  ].filter(([, v]) => v && String(v).trim()); // omite linhas vazias
  return tableSimples(rows, "PLANILHA DE APRESENTAÇÃO DA EMPRESA ELABORADORA", "planilha-elaboradora");
}
function blocoElaboradoraTexto() {
  const el = ELABORADORA_FIXA;
  return (
    `<div class="bloco">` +
    `<p class="elab-texto">Somos um grupo especializado nas áreas de Medicina, Segurança do Trabalho e eSocial, atuando no mercado de Medicina Ocupacional há mais de 12 anos. Atualmente gerenciando mais de 1.500 empresas com média total superior a 25 mil vidas ativas.</p>` +
    `<div class="elab-qr">` +
    `<div class="elab-qr-texto">` +
    `<p class="elab-texto"><b>Faça um orçamento conosco, temos soluções personalizadas para sua empresa.</b></p>` +
    `<p class="elab-texto">Avalie a nossa empresa e nos ajude a contribuir para a melhoria contínua para nossos clientes e parceiros:</p>` +
    `<p class="elab-texto"><a href="${esc(el.qr)}" target="_blank" rel="noopener">${esc(el.qr)}</a></p>` +
    `</div>` +
    `<img class="elab-qr-img" src="assets/qr-performance.png" alt="QR Code">` +
    `</div>` +
    `</div>`
  );
}
function tableSimples(rows, titulo, cls) {
  let h = `<div class="bloco ${cls || ""}"><h2 class="doc-h">${esc(titulo)}</h2><table class="doc-table"><tbody>`;
  rows.forEach(([k, v]) => { h += `<tr><th style="width:38%">${esc(k)}</th><td>${esc(v || "")}</td></tr>`; });
  return h + "</tbody></table></div>";
}

const CARGO_RISK_COLUMNS = [
  { campo:"classificacao", titulo:"Grupo", peso:8 },
  { campo:"agente", titulo:"Perigo ou Fator de Risco", peso:14 },
  { campo:"lesoesAgravos", titulo:"Lesões e Agravos", peso:14 },
  { campo:"codigoEsical", titulo:"Cód. eSocial", peso:8 },
  { campo:"fontesCircunstancias", titulo:"Fontes e Circunstâncias (Causas)", peso:16 },
  { campo:"controlesExistentes", titulo:"Controle Existentes", peso:14 },
  { campo:"meioAbsorcaoOrganismo", titulo:"Meio de Absorção pelo Organismo", peso:12 },
  { campo:"tipoDeExposicao", titulo:"Exposição", peso:10 },
  { campo:"quantificacao", titulo:"Quantificação", peso:9 },
  { campo:"probabilidadeFrequencia", titulo:"Probabilidade/Frequência", peso:11 },
  { campo:"severidadeGravidade", titulo:"Severidade/Gravidade", peso:11 },
  { campo:"nivelClassificacaoRisco", titulo:"Nível e Classificação do Risco", peso:12 },
  { campo:"focoExame", titulo:"Foco do Exame Clínico", peso:12 },
];
function valorColunaRisco(r, coluna) {
  return coluna.campo === "classificacao" ? classificacaoDe(r) : r[coluna.campo];
}
function colunasRiscosDocumento(riscos) {
  const lista = riscos || [];
  const preenchidas = CARGO_RISK_COLUMNS.filter(coluna =>
    lista.some(r => String(valorColunaRisco(r, coluna) ?? "").trim())
  );
  // Mesmo um risco totalmente novo mantém as duas colunas de identificação.
  return preenchidas.length ? preenchidas : CARGO_RISK_COLUMNS.slice(0, 2);
}

function blocoCargos(d) {
  if (!state.cargos.length) return `<div class="page"><div class="bloco"><p><em>Nenhum cargo registrado.</em></p></div></div>`;
  let h = "";
  state.cargos.forEach((c, i) => {
    const riscos = riscosPorClassificacao(c.riscos);
    const colunasRiscos = colunasRiscosDocumento(c.riscos);
    const paginaRiscosAmpla = riscos.length > 0 && colunasRiscos.length > 6;
    // PGR NR-18: o item 21 (memorial) começa na primeira página de cargos/riscos,
    // como no modelo — o título acompanha a tabela do primeiro cargo.
    const tituloMemorial = d && d.template === "pgr_nr18" && i === 0
      ? `<b class="pgr18-section-title pgr18-item21-title">21. MEMORIAL SOBRE CONDIÇÕES E MEIO AMBIENTE DE TRABALHO NAS ATIVIDADES E OPERAÇÕES (RISCOS DE ACIDENTES E DOENÇAS OCUPACIONAIS E SUAS RESPECTIVAS MEDIDAS PREVENTIVAS)</b>`
      : "";
    h += `<div class="page cargo-page${paginaRiscosAmpla ? " cargo-riscos-ampla" : ""}"><div class="bloco">${tituloMemorial}<h3 style="text-align:center">CARGO ${i + 1}</h3>`;
    h += `<table class="doc-table"><tbody>
      <tr><th style="width:30%">Cargo</th><td>${esc(c.cargo)}</td></tr>
      <tr><th>Setor</th><td>${esc(c.setor)}</td></tr>
      <tr><th>Local</th><td>${esc(c.local)}</td></tr>
      <tr><th>Nº de colaboradores</th><td>Masculino: ${c.numMasc || 0} / Feminino: ${c.numFem || 0}</td></tr>
      <tr><th>Horário de trabalho</th><td>${esc(c.horário)}</td></tr>
      <tr><th>Descrição do ambiente</th><td>${esc(c.descAmbiente)}</td></tr>
      <tr><th>Descrição das atividades</th><td>${esc(c.descAtividades)}</td></tr>
    </tbody></table>`;
    // riscos: reproduz os campos preenchidos no item 3, na mesma ordem.
    if (riscos.length) {
      const pesoTotal = colunasRiscos.reduce((total, coluna) => total + coluna.peso, 0);
      h += `<h4>Identificação dos riscos ocupacionais</h4>`;
      h += `<table class="doc-table cargo-riscos-table"><colgroup>`;
      colunasRiscos.forEach(coluna => {
        h += `<col style="width:${(coluna.peso / pesoTotal * 100).toFixed(2)}%">`;
      });
      h += `</colgroup><thead><tr>`;
      colunasRiscos.forEach(coluna => { h += `<th>${esc(coluna.titulo)}</th>`; });
      h += `</tr></thead><tbody>`;
      riscos.forEach(({ risco: r }) => {
        h += `<tr>`;
        colunasRiscos.forEach(coluna => {
          const valor = valorColunaRisco(r, coluna);
          if (coluna.campo === "classificacao") {
            const cls = classificacaoDe(r);
            h += `<td style="background:${classBg(cls)}; color:${cls ? "#fff" : "var(--txt)"}; font-weight:700; text-align:center">${esc(cls || "—")}</td>`;
          } else if (coluna.campo === "nivelClassificacaoRisco") {
            const estilo = estiloNivelRisco(valor);
            if (estilo) {
              h += `<td class="nivel-risco-cell ${estilo.classe}" style="background-color:${estilo.fundo}; color:${estilo.texto}; font-weight:700; text-align:center; -webkit-print-color-adjust:exact; print-color-adjust:exact">${esc(valor)}</td>`;
            } else {
              h += `<td>${esc(valor)}</td>`;
            }
          } else {
            h += `<td>${esc(valor)}</td>`;
          }
        });
        h += `</tr>`;
      });
      h += "</tbody></table>";
    }
    // exames
    if (c.exames.length) {
      h += `<h4>Exames a serem realizados</h4>`;
      h += `<table class="doc-table"><thead><tr><th>Exame</th><th>Cód. Esocial</th><th>Admissão</th><th>Periódico</th><th>Retorno</th><th>Mudança</th><th>Demissão</th></tr></thead><tbody>`;
      c.exames.forEach(ex => {
        const marca = (v) => v ? "X" : "";
        h += `<tr><td>${esc(ex.exame)}</td><td>${esc(ex.codigoEsical)}</td><td style="text-align:center">${marca(ex.admissao)}</td><td style="text-align:center">${marca(ex.periodico)}</td><td style="text-align:center">${marca(ex.retorno)}</td><td style="text-align:center">${marca(ex.mudanca)}</td><td style="text-align:center">${marca(ex.demissao)}</td></tr>`;
      });
      h += "</tbody></table>";
    }
    h += "</div></div>";
  });
  return h;
}

function blocoRelacaioRiscosExames() {
  if (!state.cargos.length) return `<div class="bloco"><p><em>Nenhum cargo registrado — não é possível gerar a relação de riscos x exames.</em></p></div>`;
  // 1. Coletar todos os riscos de todos os cargos e desduplicar por agente
  const riskMap = {}; // agente -> { exames: [], codigo, grupo, tipoRisco, tipoExposicao, foco }
  state.cargos.forEach(c => {
    (c.riscos || []).forEach(r => {
      const key = (r.agente || "").trim().toLowerCase();
      if (!key) return;
      if (!riskMap[key]) {
        riskMap[key] = {
          agente: (r.agente || "").trim(),
          codigo: r.codigoEsical || "",
          grupo: r.grupo || "",
          tipoRisco: r.tipoDeRisco || "",
          tipoExposicao: r.tipoDeExposicao || "",
          exames: [],
        };
      }
      // coletar exame correspondente (foco do exame ou casamento por código)
      let exame = (r.focoExame || "").trim();
      if (!exame) {
        const matched = (c.exames || []).find(ex => ex.codigoEsical && ex.codigoEsical === r.codigoEsical);
        if (matched) exame = matched.exame;
      } else {
        const matched = (c.exames || []).find(ex => ex.exame && ex.exame.toLowerCase().includes(exame.toLowerCase()));
        if (matched) exame = matched.exame;
      }
      if (exame) {
        const exKey = exame.toLowerCase();
        if (!riskMap[key].exames.some(e => e.toLowerCase() === exKey)) {
          riskMap[key].exames.push(exame);
        }
      }
    });
  });
  // 2. Montar a tabela no formato RISCO | EXAME (modelo PCMSO)
  const risks = Object.values(riskMap);
  if (risks.length === 0) {
    return `<div class="bloco"><p><em>Nenhum risco ocupacional identificado nos cargos registrados.</em></p></div>`;
  }
  let h = `<div class="bloco"><table class="doc-table"><thead><tr>`;
  h += `<th style="width:45%">RISCO</th>`;
  h += `<th style="width:55%">EXAME</th>`;
  h += `</tr></thead><tbody>`;
  risks.forEach(r => {
    const exameTexto = r.exames.length > 0 ? r.exames.join("; ") : `<span style="color:var(--erro-txt)">⚠ [REVISAR] Exame não identificado</span>`;
    h += `<tr><td>${esc(r.agente)}</td><td>${exameTexto}</td></tr>`;
  });
  h += `</tbody></table></div>`;
  return h;
}

function prazoPlanoAcao(a, meses) {
  const manual = (a.prazo || "").trim();
  if (manual) return manual;
  const marcados = meses.filter(m => (a.meses || []).includes(m.key));
  if (!marcados.length) return "";
  const primeiro = marcados[0].label;
  const ultimo = marcados[marcados.length - 1].label;
  return primeiro === ultimo ? primeiro : primeiro + " A " + ultimo;
}
function blocoPlanoAcao() {
  sincronizarResponsaveisEmpresa();
  const linhas = Array.isArray(state.planoAcao) ? state.planoAcao : linhasPlanoAcaoPadrao();
  let h = `<div class="bloco bloco-plano-acao"><table class="doc-table plano-acao-table"><colgroup>
    <col style="width:34%"><col style="width:30%"><col style="width:20%"><col style="width:16%">
    </colgroup><thead><tr><th>Ação</th><th>Meta</th><th>Responsável (Setor)</th><th>Prazo</th></tr></thead><tbody>`;
  if (!linhas.length) {
    h += `<tr><td colspan="4" style="text-align:center"><em>Nenhuma ação cadastrada.</em></td></tr>`;
  }
  linhas.forEach(linha => {
    h += `<tr><td>${esc(linha.acao)}</td><td>${esc(linha.meta)}</td><td>${esc(linha.responsavel)}</td><td>${esc(linha.prazo)}</td></tr>`;
  });
  h += `</tbody></table></div>`;
  return h;
}

function blocoCronograma() {
  sincronizarResponsaveisEmpresa();
  const meses = getMonths();
  const razao = state.empresa.razaoSocial || "Empresa Cliente";
  // mais de 24 meses (ex.: PGTR com 36): colunas de mês mais estreitas p/ o cabeçalho caber
  const denso = meses.length > 24 ? " cronograma-denso" : "";
  let h = `<div class="bloco bloco-cronograma"><table class="doc-table tabela-cronograma${denso}"><thead><tr>
    <th>Item</th><th>Ações propostas</th><th>Responsável</th>`;
  meses.forEach(m => h += `<th>${m.label}</th>`);
  h += `</tr></thead><tbody>`;
  state.acoes.forEach(a => {
    const estilo = a.estilo === "circulo" ? "circulo" : "caixa";
    h += `<tr><td>${a.item}</td><td>${esc(a.nome)}</td><td>${esc(a.responsavel)}</td>`;
    meses.forEach(m => {
      const on = a.meses.includes(m.key);
      h += `<td style="text-align:center">${on ? `<span class="cronograma-check ${estilo}"></span>` : ""}</td>`;
    });
    h += `</tr>`;
  });
  h += `</tbody></table><p class="cronograma-obs">Obs.: A execução do Cronograma de Atividades é de responsabilidade da empresa ${esc(razao)}.</p></div>`;
  return h;
}

function paginasAnexo(imagens, titulo, alt) {
  if (!Array.isArray(imagens) || !imagens.length) return "";
  return imagens.map((src, i) =>
    `<div class="page anexo-imagem-page"><div class="epi-anexo-titulo anexo-imagem-titulo">${esc(titulo)}</div>` +
    `<div class="anexo-imagem-conteudo"><img class="anexo-img" src="${esc(src)}" alt="${esc(alt)} ${i + 1}"></div></div>`
  ).join("");
}
const ANEXO_X_PSICO_TITULO = "ANEXO X – REGISTROS E INFORMAÇÕES RELATIVAS AO LEVANTAMENTO E MAPEAMENTO DOS FATORES PSICOSSOCIAIS RELACIONADOS AO TRABALHO COM PARTICIPAÇÃO DOS EMPREGADOS";
const PSICO_RESPOSTAS = ["Sempre", "Frequentemente", "Às vezes", "Raramente", "Nunca"];
const PSICO_FAIXA_CORES = ["#92D050", "#87B0E1", "#FFFF00", "#F79646", "#FF2525"];

function psicossocialTabelaRespostas() {
  return `<table class="psico-respostas"><thead><tr><th>Resposta</th><th>Pontuação</th></tr></thead><tbody>` +
    PSICO_RESPOSTAS.map((nome, i) => `<tr><td>${esc(nome)}</td><td>${i + 1}</td></tr>`).join("") + `</tbody></table>`;
}
function psicossocialRostos() {
  const arquivos = ["sempre", "frequentemente", "as-vezes", "raramente", "nunca"];
  return `<div class="psico-rostos" aria-label="Escala visual das expressões, da mais negativa à mais positiva">` +
    arquivos.map((nome, i) => `<img src="assets/psico-rosto-${nome}.png" alt="${esc(PSICO_RESPOSTAS[i])}" title="${esc(PSICO_RESPOSTAS[i])}">`).join("") + `</div>`;
}
function psicossocialTabelaPercentuais() {
  const formulas = [
    `(nº de respostas "Sempre" ÷ N total) × 100`,
    `(nº de respostas "Frequentemente" ÷ N total) × 100`,
    `(nº de respostas "Às vezes" ÷ N total) × 100`,
    `(nº de respostas "Raramente" ÷ N total) × 100`,
    `(nº de respostas "Nunca" ÷ N total) × 100`,
  ];
  return `<table class="psico-tabela psico-percentuais"><colgroup><col style="width:31%"><col style="width:69%"></colgroup><thead><tr><th>Alternativa</th><th>Fórmula</th></tr></thead><tbody>` +
    PSICO_RESPOSTAS.map((nome, i) => `<tr><td>% ${esc(nome)}</td><td>${formulas[i]}</td></tr>`).join("") + `</tbody></table>`;
}
function psicossocialTabelaPesos() {
  return `<table class="psico-tabela psico-pesos"><colgroup><col style="width:50%"><col style="width:50%"></colgroup><thead><tr><th>Alternativa</th><th>Peso</th></tr></thead><tbody>` +
    PSICO_RESPOSTAS.map((nome, i) => `<tr><td>${esc(nome)}</td><td>${i + 1}</td></tr>`).join("") + `</tbody></table>`;
}
function psicossocialTabelaClassificacao() {
  const rows = [
    ["4,01 a 5,00", "Muito Baixo", "Ambiente saudável, manter e reforçar ações"],
    ["3,01 a 4,00", "Baixo", "Situação sob controle, manter boas práticas"],
    ["2,01 a 3,00", "Moderado", "Atenção pontual e medidas preventivas"],
    ["1,51 a 2,00", "Alto", "Situação preocupante, ações corretivas imediatas"],
    ["1,00 a 1,50", "Crítico", "Risco elevado e difuso, exige intervenção urgente"],
  ];
  return `<table class="psico-tabela psico-classificacao"><colgroup><col style="width:24%"><col style="width:24%"><col style="width:52%"></colgroup><thead><tr><th>ICQ</th><th>Alternativas<br>agrupadas</th><th>Significado</th></tr></thead><tbody>` +
    rows.map((r, i) => `<tr><td class="psico-faixa" style="background-color:${PSICO_FAIXA_CORES[i]}">${esc(r[0])}</td><td>${esc(r[1])}</td><td class="psico-significado">${esc(r[2])}</td></tr>`).join("") + `</tbody></table>`;
}
function psicossocialTabelaAcoes() {
  const rows = [
    ["Crítico", "Intervenção sistêmica imediata. Auditoria de processos, apoio psicológico coletivo, revisão de políticas de gestão, comunicação institucional de crise."],
    ["Alto", "Plano de ação por dimensão. Capacitação de lideranças, revisão de carga e metas, implantação de canais de escuta, monitoramento mensal."],
    ["Moderado", "Ações preventivas focalizadas nas dimensões com ICQ mais elevado. Rodas de conversa, pesquisas de clima, campanhas de bem-estar."],
    ["Baixo", "Manutenção e reforço. Reconhecimento de boas práticas, comunicação positiva, avaliação semestral."],
    ["Muito Baixo", "Compartilhar práticas com outras áreas, manter monitoramento periódico, celebrar resultados."],
  ];
  return `<table class="psico-tabela psico-acoes"><colgroup><col style="width:31%"><col style="width:69%"></colgroup><thead><tr><th>NÍVEL</th><th>AÇÕES (RECOMENDAÇÃO)</th></tr></thead><tbody>` +
    rows.map(r => `<tr><td><b>${esc(r[0])}</b></td><td class="psico-acao-texto">${esc(r[1])}</td></tr>`).join("") + `</tbody></table>`;
}
function blocoAnexoXTexto() {
  return `<div class="page anexo-psicossocial-page psico-pagina-1"><div class="epi-anexo-titulo">${esc(ANEXO_X_PSICO_TITULO)}</div>
    <p class="psico-paragrafo">Foi realizada pesquisa anônima com o objetivo de entender melhor o ambiente de trabalho e identificar possíveis fatores que possam afetar o bem-estar mental e emocional dos colaboradores.</p>
    <p class="psico-paragrafo">Através deste levantamento / mapeamento foi realizado um estudo estatístico, reconhecimento de riscos e análise junto à empresa dos planos de ações pertinentes.</p>
    <p class="psico-paragrafo">O questionário apresentado aos colaboradores possui escala de pontuação entre os níveis:</p>
    <h3 class="psico-subtitulo">Escala de Respostas e Pontuação:</h3>
    ${psicossocialTabelaRespostas()}${psicossocialRostos()}
    <p class="psico-paragrafo psico-explicacao">Nesta escala de pontuação o Sempre possuirá peso de maior penosidade na percepção do colaborador e o Nunca possuirá peso de menor penosidade.</p>
    <p class="psico-paragrafo">Conforme apuração de respostas será definido o “Índice de Desempenho de Risco Psicossocial (IDRP)” para mapear a penosidade segundo a percepção dos colaboradores.</p>
  </div>
  <div class="page anexo-psicossocial-page psico-pagina-2">
    <h3 class="psico-titulo-secao">Cálculo do Índice de Desempenho de Risco Psicossocial – IDRP</h3>
    <p class="psico-paragrafo">Para cada questão respondida calcula-se o percentual de respondentes em cada alternativa:</p>
    ${psicossocialTabelaPercentuais()}
    <p class="psico-nota"><b>Obs.:</b> Nº total = Número total de respondentes válidos.</p>
    <h3 class="psico-titulo-secao psico-titulo-icq">Cálculo de Índice de Desempenho de Criticidade por Questão – ICQ</h3>
    <p class="psico-paragrafo">Fundamentação: Para atribuir um valor numérico único a cada questão, utiliza-se a média ponderada das respostas, considerando o peso de penosidade de cada alternativa:</p>
    ${psicossocialTabelaPesos()}
    <h3 class="psico-subtitulo psico-formula-titulo">Fórmula do ICQ</h3>
    <p class="psico-paragrafo psico-formula">IDCQ = (Peso 5 x % de respostas sempre) + (Peso 4 x % de respostas frequentemente) + (Peso 3 x % de respostas às vezes) + (Peso 2 x % de respostas raramente) + (Peso 1 x % de respostas nunca) / 100</p>
    <p class="psico-paragrafo psico-variacao">O IDCQ varia de 1,00 (todos responderam sempre) a 5,00 (todos responderam nunca).</p>
  </div>
  <div class="page anexo-psicossocial-page psico-pagina-3">
    <h3 class="psico-titulo-secao">Faixas de classificação do ICQ</h3>
    ${psicossocialTabelaClassificacao()}
    <h3 class="psico-titulo-central">AÇÕES PROPORCIONAIS POR NÍVEL DE RISCO</h3>
    ${psicossocialTabelaAcoes()}
    <p class="psico-nota psico-nota-final"><b>Obs.:</b> As ações citadas acima devem ser consideradas como referência proporcional a cada nível de risco identificado pelo método, havendo oportunidade também para inclusão de ações não citadas anteriormente.</p>
  </div>`;
}

function blocoAnexox() {
  return paginasAnexo(state.anexos, "ANEXO X – IMAGENS DO LEVANTAMENTO PSICOSSOCIAL", "Levantamento psicossocial");
}
function blocoAnexoxi() {
  return paginasAnexo(state.anexosArt, "ANEXO XI – ART", "ART");
}

/* ---------------- ANEXO I – quadro de distribuição de EPI (documento) ---------------- */
const EPI_COLUNAS_POR_PAGINA = 14;   // 60 mm (funções) + 9 mm por EPI cabem em uma A4
const EPI_MARGEM_SEGURANCA_MM = 3;
const MM_PX = 96 / 25.4;             // 1 mm em pixels CSS

function legendaQuadroEpiHtml() {
  return `<table class="epi-legenda">
    <thead><tr><th colspan="3">LEGENDA</th></tr></thead>
    <tbody>
      <tr><td rowspan="2" class="epi-legenda-na">NÃO SE APLICA</td><td class="epi-legenda-sigla-p">P</td><td class="epi-legenda-sigla-e">E</td></tr>
      <tr><td>PERMANENTE</td><td>ESPECÍFICO PARA DETERMINADAS ATIVIDADES</td></tr>
    </tbody>
  </table>`;
}

function cabecalhoQuadroEpiHtml(colunas) {
  return `<tr><th class="epi-funcoes">FUNÇÕES</th>` +
    colunas.map(e => `<th class="epi-col"><span>${esc(e.nome)}</span></th>`).join("") + `</tr>`;
}

function linhaQuadroEpiHtml(linha, colunas) {
  if (linha.setor) {
    return `<tr class="epi-setor"><td colspan="${colunas.length + 1}">${esc(linha.setor)}</td></tr>`;
  }
  return `<tr><td class="epi-cargo">${esc(nomeCargoEpi(linha.cargo))}</td>` +
    colunas.map(e => `<td class="epi-marca">${marcaEpi(linha.cargo, e.id) || "-"}</td>`).join("") + `</tr>`;
}

/* Mede no próprio navegador a altura de cada linha e o espaço livre da página.
   Assim a quebra em páginas não depende da fonte instalada nem do tamanho do texto. */
function medirQuadroEpi(d, colunas, linhas) {
  const probe = document.createElement("div");
  probe.className = "doc-print show"; // "show": o documento só é exibido com essa classe
  probe.setAttribute("aria-hidden", "true");
  probe.style.cssText = "position:absolute; left:-10000px; top:0; width:210mm; visibility:hidden; pointer-events:none;";
  probe.innerHTML = `<div class="page epi-quadro-page" style="min-height:0">` +
    buildHeader(1, 1, d, state) +
    `<div class="epi-anexo-titulo">ANEXO I – QUADRO DE DISTRIBUIÇÃO DE EPI</div>` +
    `<table class="epi-quadro-table"><thead>${cabecalhoQuadroEpiHtml(colunas)}</thead><tbody>` +
    linhas.map(linha => linhaQuadroEpiHtml(linha, colunas)).join("") +
    `</tbody></table>` + legendaQuadroEpiHtml() + buildFooter(state, d) + `</div>`;
  document.body.appendChild(probe);
  const pagina = probe.firstElementChild;
  const alturas = Array.from(pagina.querySelectorAll(".epi-quadro-table tbody tr")).map(tr => tr.getBoundingClientRect().height);
  const fixo = pagina.getBoundingClientRect().height - alturas.reduce((soma, altura) => soma + altura, 0);
  probe.remove();
  return {
    alturas,
    disponivel: 297 * MM_PX - fixo - EPI_MARGEM_SEGURANCA_MM * MM_PX,
  };
}

/* Divide as linhas em páginas sem deixar faixa de setor órfã no fim da página. */
function paginarLinhasEpi(linhas, medidas) {
  const paginas = [];
  let atual = [];
  let usado = 0;
  linhas.forEach((linha, i) => {
    const altura = medidas.alturas[i] || 0;
    if (atual.length && usado + altura > medidas.disponivel) {
      paginas.push(atual);
      atual = [];
      usado = 0;
    }
    atual.push(linha);
    usado += altura;
    const proxima = medidas.alturas[i + 1];
    if (linha.setor && atual.length > 1 && proxima !== undefined && usado + proxima > medidas.disponivel) {
      paginas.push(atual);
      atual = [];
      usado = 0;
    }
  });
  if (atual.length) paginas.push(atual);
  return paginas;
}

function paginaQuadroEpiHtml(colunas, linhas, sufixoTitulo) {
  return `<div class="page epi-quadro-page"><div class="epi-anexo-titulo">ANEXO I – QUADRO DE DISTRIBUIÇÃO DE EPI${sufixoTitulo}</div>` +
    `<table class="epi-quadro-table"><thead>${cabecalhoQuadroEpiHtml(colunas)}</thead><tbody>` +
    linhas.map(linha => linhaQuadroEpiHtml(linha, colunas)).join("") +
    `</tbody></table>${legendaQuadroEpiHtml()}</div>`;
}

function blocoQuadroEpi() {
  const d = DOCS[state.doc] || DOCS.pgr_nr01;
  const epis = (state.epis || []).filter(e => String(e.nome || "").trim());
  const cargos = state.cargos || [];
  if (!cargos.length || !epis.length) {
    const aviso = !cargos.length ? "Nenhum cargo registrado." : "Nenhum EPI cadastrado.";
    return `<div class="page epi-quadro-page"><div class="epi-anexo-titulo">ANEXO I – QUADRO DE DISTRIBUIÇÃO DE EPI</div><p><em>${aviso}</em></p></div>`;
  }
  const linhas = [];
  gruposSetorEpi(cargos).forEach(g => {
    linhas.push({ setor: rotuloSetorEpi(g.chave) });
    g.cargos.forEach(c => linhas.push({ cargo: c }));
  });
  let h = "";
  for (let i = 0; i < epis.length; i += EPI_COLUNAS_POR_PAGINA) {
    const colunas = epis.slice(i, i + EPI_COLUNAS_POR_PAGINA);
    const medidas = medirQuadroEpi(d, colunas, linhas);
    const paginas = paginarLinhasEpi(linhas, medidas);
    paginas.forEach((linhasPagina, idx) => {
      h += paginaQuadroEpiHtml(colunas, linhasPagina, i > 0 && idx === 0 ? " (continuação)" : "");
    });
  }
  return h;
}

/* ---------------- ANEXO II – ficha individual de controle de fornecimento de EPI ---------------- */
const FICHA_EPI_TEXTO = "Recebi o(s) Equipamento(s) Individual abaixo discriminados para serem usados no exercício de minhas funções, de acordo com a portaria nº 3214 - NR-06, tendo sido devidamente treinado para usar o mesmo. Estou ciente de que o uso incorreto ou não uso, implicará em insubordinação sujeita as sanções disciplinares conforme normas estabelecidas na CLT. A perda, destruição precoce, por mau uso ou falta de cuidado do EPI, fica a Empresa com o direito a efetuar o desconto em seu salário na forma estabelecida da art. 462 da CLT. Minhas assinaturas ou rubrica no local indicado nesta ficha conforme minha concordância.";
const FICHA_EPI_LINHAS_PADRAO = 24;
const FICHA_EPI_LINHAS_MIN = 10;
const FICHA_EPI_LINHAS_MAX = 40;
const FICHA_EPI_LINHA_MM = 6.5;      // altura mínima de cada linha em branco
const FICHA_EPI_LINHA_MAX_MM = 8;    // acima disso a linha não ajuda a escrever
const ANEXO_FOLGA_MM = 2;            // folga no fim da folha dos anexos em tabela

/* Ficha em A4 retrato: identificação, termo de recebimento e a lista de EPIs
   com linhas em branco para preenchimento manual (entrega, devolução e assinatura). */
function fichaEpiHtml(linhas, alturaLinhaMm) {
  const linhaVazia = '<tr class="ficha-epi-linha"><td></td><td></td><td></td><td></td><td></td><td></td></tr>';
  const estiloLinha = alturaLinhaMm ? ` style="--ficha-linha:${alturaLinhaMm.toFixed(2)}mm"` : "";
  return `<div class="page ficha-epi-page">
    <div class="epi-anexo-titulo">ANEXO II – FICHA DE EPI (MODELO)</div>
    <table class="ficha-epi"${estiloLinha}>
      <colgroup><col style="width:28%"><col style="width:10%"><col style="width:10%"><col style="width:14%"><col style="width:14%"><col style="width:24%"></colgroup>
      <tbody>
        <tr><th colspan="6" class="ficha-epi-titulo">FICHA INDIVIDUAL DE CONTROLE DE FORNECIMENTO DE EPI'S</th></tr>
        <tr class="ficha-epi-campos"><td colspan="3"><b>NOME:</b></td><td colspan="3"><b>FUNÇÃO:</b></td></tr>
        <tr><td colspan="6" class="ficha-epi-texto">${esc(FICHA_EPI_TEXTO)}</td></tr>
        <tr class="ficha-epi-campos"><td colspan="3"><b>Data:</b> _____/_____/_____</td><td colspan="3" class="ficha-epi-centro">Assinatura do Colaborador</td></tr>
        <tr class="ficha-epi-cabecalho"><th rowspan="2">TIPO DE EPI</th><th rowspan="2">CA</th><th rowspan="2">QUANT.</th><th colspan="2">DATA</th><th rowspan="2">ASSINATURA</th></tr>
        <tr class="ficha-epi-cabecalho"><th>ENTREGA</th><th>DEVOLUÇÃO</th></tr>
        ${linhaVazia.repeat(linhas)}
      </tbody>
    </table>
  </div>`;
}

/* Mede uma página de anexo com o cabeçalho e o rodapé reais da folha A4 retrato:
   devolve a altura de uma linha da tabela e o espaço livre (em px) que sobra
   para as linhas, já descontando a folga de segurança. */
function medirPaginaAnexo(d, html, seletorLinha, larguraMm = 210, alturaMm = 297) {
  const probe = document.createElement("div");
  probe.className = "doc-print show"; // "show": o documento só é exibido com essa classe
  probe.setAttribute("aria-hidden", "true");
  probe.style.cssText = `position:absolute; left:-10000px; top:0; width:${larguraMm}mm; visibility:hidden; pointer-events:none;`;
  probe.innerHTML = html;
  const pagina = probe.firstElementChild;
  pagina.style.height = "auto";
  pagina.style.minHeight = "0";
  pagina.insertAdjacentHTML("afterbegin", buildHeader(1, 1, d, state));
  pagina.insertAdjacentHTML("beforeend", buildFooter(state, d));
  // logo do cabeçalho ainda não carregada: usa a altura máxima do CSS para não
  // subestimar o cabeçalho; carregada, vale o tamanho real
  pagina.querySelectorAll(".phead-logo").forEach(img => {
    if (img.complete && img.naturalWidth) return;
    img.style.height = img.classList.contains("phead-logo-client") ? "64px" : "52px";
  });
  document.body.appendChild(probe);
  const linhas = pagina.querySelectorAll(seletorLinha);
  const alturaLinha = linhas.length ? linhas[0].getBoundingClientRect().height : 0;
  const fixo = pagina.getBoundingClientRect().height - linhas.length * alturaLinha;
  probe.remove();
  return { alturaLinha, livre: alturaMm * MM_PX - fixo - ANEXO_FOLGA_MM * MM_PX };
}

/* Quantas linhas em branco cabem na ficha e com que altura preenchem a folha. */
function medirFichaEpi(d) {
  const { alturaLinha, livre } = medirPaginaAnexo(d, fichaEpiHtml(2), ".ficha-epi-linha");
  if (!alturaLinha) return { linhas: FICHA_EPI_LINHAS_PADRAO, alturaMm: 0 };
  const total = Math.max(FICHA_EPI_LINHAS_MIN,
    Math.min(FICHA_EPI_LINHAS_MAX, Math.floor(livre / (FICHA_EPI_LINHA_MM * MM_PX))));
  const alturaMm = Math.min(FICHA_EPI_LINHA_MAX_MM, livre / total / MM_PX);
  return { linhas: total, alturaMm };
}

function blocoFichaEpi() {
  const d = DOCS[state.doc] || DOCS.pgr_nr01;
  let medida = { linhas: FICHA_EPI_LINHAS_PADRAO, alturaMm: 0 };
  try { medida = medirFichaEpi(d); } catch (e) { /* sem DOM: mantém o padrão */ }
  return fichaEpiHtml(medida.linhas, medida.alturaMm);
}

/* ---------------- ANEXO III e ANEXO IV – listas de presença (A4 paisagem) ---------------- */
const LISTA_PRESENCA_LINHA_MIN_MM = 5;   // abaixo disso não dá para escrever
const LISTA_PRESENCA_LINHA_MAX_MM = 9;
const LISTA_PRESENCA_INSTRUTOR = "Fica o Instrutor obrigado a observar no curso deste evento, técnicas e ou métodos que não gerem implicações que possam ser consideradas como agressões que atentem contra a honra e a dignidade humana.";
const LISTAS_PRESENCA = {
  divulgacao: {
    titulo: "ANEXO III – LISTA DE PRESENÇA PARA DIVULGAÇÃO DO PGR E PCMSO",
    evento: "Divulgação do PGR (Programa de Gerenciamento de Riscos) e PCMSO (Programa de Controle Médico de Saúde Ocupacional)",
    objetivo: "Divulgar e instruir o cliente na aplicação e instrução sobre os programas de prevenção considerados como base de referência na área de saúde e segurança ocupacional previstos na Portaria 3.214/78 em suas Normas Regulamentadoras nº 7 (PCMSO) e nº 1 (PGR).",
    conteudo: "NR 1 – Disposições Gerais; NR 7 - Programa de Controle Médico de Saúde Ocupacional.",
    linhas: 10
  },
  capacitacao: {
    titulo: "ANEXO IV – LISTA DE PRESENÇA PARA CAPACITAÇÃO",
    evento: "Capacitação e Treinamento dos colaboradores em conformidade com a Norma Regulamentadora Nº 1 (item 1.7)",
    objetivo: "Apresentação da empresa e sua infraestrutura; Informações sobre hierarquia da empresa; Orientação sobre atividades laborais que irá executar e processos de trabalho que envolvem a atividade; orientações sobre procedimentos de trabalho com o foco na segurança, saúde, qualidade e preservação do meio ambiente; Orientação em serviço (supervisão e orientações ao trabalhador no decorrer de sua experiência profissional na empresa ou até que haja aptidão do mesmo para execução de suas atividades).",
    conteudo: "NR 1 – Disposições Gerais (item 1.7).",
    linhas: 8
  }
};

/* Lista de presença em A4 paisagem, no layout do modelo: dados do evento, assinatura
   do instrutor e a relação de participantes com linhas numeradas em branco.
   A tabela usa uma grade de 30 colunas para respeitar as proporções do modelo:
   Evento/Entidade 16 (53,3%), Período e Carga Horária 8 cada (26,7%), lado direito 14
   (46,7%); na relação de participantes, Nº 2, Nome 9, CPF 6 e Assinaturas 13. */
function listaPresencaHtml(cfg, alturaLinhaMm) {
  const estiloLinha = alturaLinhaMm ? ` style="--lista-linha:${alturaLinhaMm.toFixed(2)}mm"` : "";
  const linhas = Array.from({ length: cfg.linhas }, (_, i) =>
    `<tr class="lista-presenca-linha"><td colspan="2" class="lista-presenca-num">${i + 1}.</td><td colspan="9"></td><td colspan="6"></td><td colspan="13"></td></tr>`).join("");
  return `<div class="page lista-presenca-page">
    <div class="epi-anexo-titulo">${esc(cfg.titulo)}</div>
    <table class="lista-presenca"${estiloLinha}>
      <colgroup>${"<col>".repeat(30)}</colgroup>
      <tbody>
        <tr><th colspan="30" class="lista-presenca-titulo">LISTA DE PRESENÇA</th></tr>
        <tr><td colspan="16"><b>Evento:</b> ${esc(cfg.evento)}</td><td colspan="14"><b>Nome do Instrutor (a):</b></td></tr>
        <tr class="lista-presenca-campos"><td colspan="8"><b>Período:</b></td><td colspan="8"><b>Carga Horária:</b></td><td colspan="14"><b>Assinatura do Instrutor (a):</b></td></tr>
        <tr class="lista-presenca-campos"><td colspan="16"><b>Entidade/Unidade:</b><br>${esc(state.empresa.razaoSocial || "")}</td><td colspan="14"><b>Local:</b></td></tr>
        <tr><td colspan="30" class="lista-presenca-texto"><b>Objetivo:</b> ${esc(cfg.objetivo)}</td></tr>
        <tr><td colspan="30" class="lista-presenca-texto"><b>Conteúdo:</b> ${esc(cfg.conteudo)}</td></tr>
        <tr><td colspan="30" class="lista-presenca-texto"><b>Fica o Instrutor</b> ${esc(LISTA_PRESENCA_INSTRUTOR.slice("Fica o Instrutor".length))}</td></tr>
        <tr class="lista-presenca-cabecalho"><th colspan="2" rowspan="3">Nº</th><th colspan="9" rowspan="3">Nome</th><th colspan="6" rowspan="3">CPF</th><th colspan="13">Assinaturas Participantes</th></tr>
        <tr class="lista-presenca-cabecalho"><th colspan="13">Horário:</th></tr>
        <tr class="lista-presenca-cabecalho"><th colspan="13">Dia:</th></tr>
        ${linhas}
      </tbody>
    </table>
  </div>`;
}

/* Altura que as linhas numeradas podem ter sem passar da folha A4 paisagem. */
function medirListaPresenca(d, cfg) {
  const { alturaLinha, livre } = medirPaginaAnexo(d, listaPresencaHtml(cfg, 0), ".lista-presenca-linha", 297, 210);
  if (!alturaLinha) return 0;
  return Math.max(LISTA_PRESENCA_LINHA_MIN_MM,
    Math.min(LISTA_PRESENCA_LINHA_MAX_MM, livre / cfg.linhas / MM_PX));
}

function blocoListaPresenca(chave) {
  const cfg = LISTAS_PRESENCA[chave];
  const d = DOCS[state.doc] || DOCS.pgr_nr01;
  let alturaMm = 0;
  try { alturaMm = medirListaPresenca(d, cfg); } catch (e) { /* sem DOM: mantém a altura do CSS */ }
  return listaPresencaHtml(cfg, alturaMm);
}

/* ---------------- ANEXO V – identificação do profissional elaborador do PGR ---------------- */
const ANEXO_V_TITULO = "ANEXO V – IDENTIFICAÇÃO DO PROFISSIONAL ELABORADOR DO PGR";
/* Documento de cada responsável fixo: imagem em assets/ e CPF (consta no documento). */
const ANEXO_V_DOCS = {
  peterson: { cpf: "345.383.038-52", imagens: ["assets/resp-peterson.png"] },
  robson: { cpf: "051.721.676-09", imagens: ["assets/resp-robson.png"] },
};
const ANEXO_V_PLACEHOLDER = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

function anexoVImagens() {
  if (state.docInfo.respTec === "manual") return garantirRespDocs().map(d => d.dataUrl).filter(Boolean);
  const doc = ANEXO_V_DOCS[state.docInfo.respTec];
  return doc ? doc.imagens : [];
}

/* Tabela com os dados do responsável selecionado (preset ou manual). */
function anexoVTabela() {
  const r = respTecDados();
  const doc = ANEXO_V_DOCS[state.docInfo.respTec] || {};
  const linhas = [["Nome", r.nome], ["Título / Profissão", r.titulo], ["Registro", r.registro]];
  if (doc.cpf && !/CPF/i.test(r.extra || "")) linhas.push(["CPF", doc.cpf]); // evita repetir o CPF já citado em "Outros registros"
  linhas.push(["Contato", r.contato]);
  if (r.extra) linhas.push(["Outros registros", r.extra]);
  return `<table class="anexo-resp"><tbody>` +
    `<tr><th colspan="2" class="anexo-resp-titulo">DADOS DO PROFISSIONAL ELABORADOR</th></tr>` +
    linhas.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v || "—")}</td></tr>`).join("") +
    `</tbody></table>`;
}

/* Imagem centralizada na largura da página; maxMm limita a altura para não passar da folha. */
function anexoVImagemHtml(src, maxMm, alturaFixaMm) {
  const estilos = [];
  if (maxMm) estilos.push(`--doc-img-max:${maxMm.toFixed(1)}mm`);
  if (alturaFixaMm) estilos.push(`height:${alturaFixaMm}mm`);
  const estilo = estilos.length ? ` style="${estilos.join(";")}"` : "";
  return `<img class="anexo-doc-img" src="${src}" alt="Documento do responsável técnico"${estilo}>`;
}

/* Primeira página: título, tabela de dados e a primeira imagem. */
function anexoVPrimeiraPagina(imagens, maxMm, alturaFixaMm) {
  const conteudo = imagens.length
    ? anexoVImagemHtml(imagens[0], maxMm, alturaFixaMm)
    : `<p class="anexo-v-vazio">Nenhum documento do responsável técnico foi anexado.</p>`;
  return `<div class="page anexo-v-page">
    <div class="epi-anexo-titulo">${ANEXO_V_TITULO}</div>
    ${anexoVTabela()}
    ${conteudo}
  </div>`;
}

/* Páginas seguintes: uma imagem por página. */
function anexoVPaginaImagem(src, maxMm, alturaFixaMm) {
  return `<div class="page anexo-v-page">${anexoVImagemHtml(src, maxMm, alturaFixaMm)}</div>`;
}

/* Altura (em mm) que sobra para a imagem depois do cabeçalho, do título, da tabela e do rodapé. */
function medirAnexoV(d, html) {
  const { alturaLinha, livre } = medirPaginaAnexo(d, html, "img.anexo-doc-img");
  if (!alturaLinha) return 0;
  return Math.max(20, livre / MM_PX);
}

function blocoAnexoV() {
  const d = DOCS[state.doc] || DOCS.pgr_nr01;
  const imagens = anexoVImagens();
  let maxPrimeira = 0, maxPagina = 0;
  try {
    if (imagens.length) {
      maxPrimeira = medirAnexoV(d, anexoVPrimeiraPagina([ANEXO_V_PLACEHOLDER], 0, 10));
      if (imagens.length > 1) maxPagina = medirAnexoV(d, anexoVPaginaImagem(ANEXO_V_PLACEHOLDER, 0, 10));
    }
  } catch (e) { /* sem DOM: mantém a altura padrão do CSS */ }
  return anexoVPrimeiraPagina(imagens, maxPrimeira) +
    imagens.slice(1).map(src => anexoVPaginaImagem(src, maxPagina)).join("");
}

/* ---------------- ANEXO VI – procedimentos em cenários de emergências ---------------- */
/* Telefones de emergência de alcance regional/nacional. */
const EMERGENCIA_CONTATOS = [
  { nome: "Hospital João XXIII (24 horas)", endereco: "Av. Prof. Alfredo Alencar, 400 – Centro – Belo Horizonte / MG", telefone: "(31) 3239-9200" },
  { nome: "Corpo de Bombeiros Militar", telefone: "193" },
  { nome: "CEMIG", telefone: "116 ou (99) 08003-10196" },
  { nome: "FEAM (Fundação Estadual do Meio Ambiente)", endereco: "Rua Espírito Santo, 495 – Centro – Belo Horizonte / MG", telefone: "(31) 3228-7700 / 3228-7831" },
  { nome: "CEATOX (Centro de Assistência Toxicológica)", telefone: "0800 0148 110" },
  { nome: "Defesa Civil", telefone: "199" },
  { nome: "Polícia Militar", telefone: "190" },
  { nome: "Polícia Civil", telefone: "197" },
];

/* Tabela de contatos de emergência com as cores da tabela do cronograma (doc-table).
   O nome e o telefone do responsável/preposto vêm dos dados da empresa cliente. */
function blocoEmergencia() {
  const nome = (state.empresa.responsavel || "").trim();
  const telefone = (state.empresa.telefone || "").trim();
  const linhas = EMERGENCIA_CONTATOS.map(c =>
    `<tr><td><b>${esc(c.nome)}</b>${c.endereco ? `<br><span class="emergencia-end">${esc(c.endereco)}</span>` : ""}</td><td>${esc(c.telefone)}</td></tr>`).join("");
  return `<table class="doc-table emergencia-table"><colgroup><col style="width:60%"><col style="width:40%"></colgroup>
    <thead>
      <tr><th colspan="2">CONTATO DA EMPRESA PARA EMERGÊNCIA:</th></tr>
      <tr><th>EMPREGADO/FUNÇÃO</th><th>TELEFONES DE EMERGÊNCIA</th></tr>
    </thead>
    <tbody>
      <tr class="emergencia-destaque"><td><b>Nome do Responsável ou Preposto:</b> ${esc(nome)}</td><td>${esc(telefone)}</td></tr>
      <tr><th colspan="2" class="emergencia-secao">HOSPITAIS E PRONTO ATENDIMENTO CONVENIADO PARA ATENDIMENTOS ÀS EMERGÊNCIAS</th></tr>
      ${linhas}
    </tbody></table>`;
}

/* ---------------- ANEXO VII – formulário de contribuição dos empregados ---------------- */
const FORMULARIO_TITULO = "ANEXO VII – FORMULÁRIO DE CONTRIBUIÇÃO DOS EMPREGADOS QUANTO A PERCEPÇÃO DE RISCOS, IMPLANTAÇÃO DAS MEDIDAS DE PREVENÇÃO";
const FORMULARIO_TEXTO_1 = "Todo trabalhador da <b>{{RAZAO_SOCIAL}}</b> pode contribuir com sua percepção de riscos e/ou sugerir medidas de prevenção conforme seu conhecimento pessoal de modo que as informações serão analisadas pelo SESMT (Serviço Especializado em Engenharia de Segurança e em Medicina do Trabalho) ou na ausência do mesmo será analisado pela administração responsável pela empresa no estabelecimento.";
const FORMULARIO_TEXTO_2 = "O formulário que estará disponível na empresa para contribuição de informações quanto a percepção de riscos e/ou medidas de prevenção, cujo qual deverá ser entregue ao SESMT ou administração da empresa no estabelecimento.";
const FORMULARIO_LINHAS = ["NOME DA EMPRESA", "CNPJ DA EMPRESA", "NOME DO EMPREGADO", "DATA", "LOCALIDADE / OBRA"];
const FORMULARIO_CAMPOS = ["IDENTIFICAÇÃO DE RISCOS (PERCEPÇÃO DE RISCOS)", "IMPLANTAÇÃO DE MEDIDAS DE PREVENÇÃO E FORMULÁRIO"];

/* Tabela do formulário: linhas pequenas de 7 mm e dois campos grandes para escrita.
   alturaCampoMm é a altura de cada campo grande; alturaFixaMm (usada só na medição)
   fixa a altura das células para calcular quanto sobra da folha. */
function formularioTabelaHtml(alturaCampoMm, alturaFixaMm) {
  const estiloTabela = alturaCampoMm ? ` style="--form-campo:${alturaCampoMm.toFixed(1)}mm"` : "";
  const estiloCampo = alturaFixaMm ? ` style="height:${alturaFixaMm}mm"` : "";
  const linhas = FORMULARIO_LINHAS.map(r => `<tr class="formulario-linha"><td>${r}</td><td></td></tr>`).join("");
  const campos = FORMULARIO_CAMPOS.map(c => `<tr class="formulario-campo"><td${estiloCampo}>${c}</td><td${estiloCampo}></td></tr>`).join("");
  return `<table class="formulario"${estiloTabela}><colgroup><col style="width:50%"><col style="width:50%"></colgroup><tbody>
    <tr><th colspan="2" class="formulario-titulo">FORMULÁRIO DE CONTRIBUIÇÃO DOS EMPREGADOS QUANTO A PERCEPÇÃO DE RISCOS, IMPLANTAÇÃO DAS MEDIDAS DE PREVENÇÃO</th></tr>
    ${linhas}
    ${campos}
  </tbody></table>`;
}

/* Página do anexo: título em negrito, os dois parágrafos e a tabela na mesma folha. */
function formularioPaginaHtml(alturaCampoMm, alturaFixaMm) {
  const razao = esc(state.empresa.razaoSocial || "");
  return `<div class="page formulario-page">
    <div class="epi-anexo-titulo">${FORMULARIO_TITULO}</div>
    <div class="doc-p">${FORMULARIO_TEXTO_1.split("{{RAZAO_SOCIAL}}").join(razao)}</div>
    <div class="doc-p">${FORMULARIO_TEXTO_2}</div>
    ${formularioTabelaHtml(alturaCampoMm, alturaFixaMm)}
  </div>`;
}

/* Altura (em mm) de cada campo grande: o que sobra da folha depois do texto e da tabela. */
function medirFormulario(d) {
  const { alturaLinha, livre } = medirPaginaAnexo(d, formularioPaginaHtml(0, 10), "tr.formulario-campo");
  if (!alturaLinha) return 0;
  return Math.max(20, livre / FORMULARIO_CAMPOS.length / MM_PX);
}

function blocoFormulario() {
  const d = DOCS[state.doc] || DOCS.pgr_nr01;
  let alturaMm = 0;
  try { alturaMm = medirFormulario(d); } catch (e) { /* sem DOM: mantém a altura do CSS */ }
  return formularioPaginaHtml(alturaMm);
}

/* ---------- ANEXO VIII – divulgação do inventário de riscos (lista de assinatura) ---------- */
const DIVULGACAO_TITULO = "ANEXO VIII – DIVULGAÇÃO DO INVENTÁRIO DE RISCOS E AS MEDIDAS DE PREVENÇÃO DO PLANO DE AÇÃO DO PGR.";
const DIVULGACAO_DATA = "___ / ____ / ______ - DDS – Diálogo Diário de Segurança";
const DIVULGACAO_ASSUNTO = "DIVULGAÇÃO DO INVENTÁRIO DE RISCOS E AS MEDIDAS DE PREVENÇÃO DO PLANO DE AÇÃO DO PGR (PROGRAMA DE GERENCIAMENTO DE RISCOS)";
const DIVULGACAO_TEXTO = "Comunicar aos trabalhadores sobre os riscos consolidados no inventário de riscos e as medidas de prevenção do plano de ação do PGR (Programa de Gerenciamento de Riscos).";
const DIVULGACAO_CAMPOS = ["Palestrante:", "Convidados:"];
const DIVULGACAO_NOTA = "Caso tenha alguma dúvida ou pergunta sobre o tema, solicitar ao palestrante antes de assinar;";
const DIVULGACAO_COLUNAS = ["NOME", "RG / CPF", "ASSINATURA"];
const DIVULGACAO_LARGURAS = [41.4, 25.3, 33.3];   // %: NOME | RG / CPF | ASSINATURA (proporções do modelo)
const DIVULGACAO_LINHAS = 21;                    // linhas de assinatura
const DIVULGACAO_LINHA_MM = 6;                   // altura desejada de cada linha

function divulgacaoTabelaHtml(alturaLinhaMm) {
  const estilo = alturaLinhaMm ? ` style="--divulgacao-linha:${alturaLinhaMm.toFixed(2)}mm"` : "";
  const linhas = Array.from({ length: DIVULGACAO_LINHAS }, () => `<tr class="divulgacao-linha"><td></td><td></td><td></td></tr>`).join("");
  return `<table class="divulgacao"${estilo}><colgroup>${DIVULGACAO_LARGURAS.map(w => `<col style="width:${w}%">`).join("")}</colgroup><thead><tr>${DIVULGACAO_COLUNAS.map(c => `<th>${c}</th>`).join("")}</tr></thead><tbody>${linhas}</tbody></table>`;
}
function divulgacaoPaginaHtml(alturaLinhaMm) {
  const razao = esc(state.empresa.razaoSocial || "");
  return `<div class="page divulgacao-page">
    <div class="epi-anexo-titulo">${DIVULGACAO_TITULO}</div>
    <div class="divulgacao-centro">${razao}</div>
    <div class="divulgacao-centro">${DIVULGACAO_DATA}</div>
    <div class="divulgacao-centro divulgacao-assunto">${DIVULGACAO_ASSUNTO}</div>
    <div class="doc-p">${DIVULGACAO_TEXTO}</div>
    ${DIVULGACAO_CAMPOS.map(c => `<div class="divulgacao-campo">${c}</div>`).join("")}
    <div class="divulgacao-centro divulgacao-nota">${DIVULGACAO_NOTA}</div>
    ${divulgacaoTabelaHtml(alturaLinhaMm)}
  </div>`;
}
function medirDivulgacao(d) {
  const { alturaLinha, livre } = medirPaginaAnexo(d, divulgacaoPaginaHtml(0), "tr.divulgacao-linha");
  if (!alturaLinha) return 0;
  return Math.max(4, Math.min(DIVULGACAO_LINHA_MM, livre / DIVULGACAO_LINHAS / MM_PX));
}
function blocoDivulgacao() {
  const d = DOCS[state.doc] || DOCS.pgr_nr01;
  let alturaMm = 0;
  try { alturaMm = medirDivulgacao(d); } catch (e) { /* sem DOM: mantém a altura do CSS */ }
  return divulgacaoPaginaHtml(alturaMm);
}

function blocoReferenciaAnexoXI() {
  return Array.isArray(state.anexosArt) && state.anexosArt.length ? "\n\nANEXO XI – ART" : "";
}

/* Histórico de revisões da capa: Rev. 00 (elaboração) + revisões adicionadas
   durante a vigência do documento. Registros anteriores são preservados. */
function blocoRevisoes() {
  const rtec = respTecDados();
  const elaborado = rtec.nome || "";
  // linha original Rev. 00 (elaboração) sempre presente
  const original = { rev: "00", data: fmtDate(state.docInfo.dataElaboracao), historico: "Elaboração.", elaborado };
  const adicionadas = (state.revisoes || []).map(r => Object.assign({ elaborado }, r));
  return [original].concat(adicionadas).map(r =>
    `<tr><td>${esc(r.rev)}</td><td>${esc(r.data)}</td><td>${esc(r.historico)}</td><td>${esc(r.elaborado || elaborado)}</td></tr>`
  ).join("");
}

/* ---------------- Exportar / importar / limpar ---------------- */
$("#btnExportar").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "projeto_" + (state.doc || "documento") + ".json";
  a.click();
  toast("Projeto exportado.", "ok");
});
$("#fileImport").addEventListener("change", e => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const s = JSON.parse(reader.result);
      if (!Object.prototype.hasOwnProperty.call(s, "planoAcao")) state.planoAcao = null;
      // projeto exportado antes do quadro de EPI: sem colunas (o PDF as traz)
      if (!Array.isArray(s.epis)) s.epis = [];
      state = Object.assign(state, s);
      garantirEpis();
      garantirRespDocs();
      aplicarDescricaoAmbientePadrao();
      fillForms();
      if (state.doc) selectDoc(state.doc);
      renderCargos(); renderPlanoAcao(); renderCronograma(); renderAnexo();
      save();
      toast("Projeto importado.", "ok");
    } catch (err) { toast("Arquivo inválido.", "err"); }
  };
  reader.readAsText(file);
  e.target.value = "";
});
$("#btnLimpar").addEventListener("click", () => {
  if (!confirm("Limpar todos os dados do projeto? Esta ação não pode ser desfeita.")) return;
  localStorage.removeItem(STORE_KEY);
  state = {
    doc: null, empresa: {razaoSocial:"",nomeFantasia:"",cnpj:"",inscEstadual:"",endereco:"",numero:"",complemento:"",bairro:"",cidade:"",uf:"",cep:"",responsavel:"",telefone:"",email:"",numMasc:0,numFem:0,horario:"",cnaeCodigo:"",cnaeTexto:"",grauRisco:"",unidade:""},
    docInfo: {dataElaboracao:"",cidadeAssinatura:"",respTec:"",respNome:"",respTitulo:"",respRegistro:"",respContato:"",respExtra:"",respDocs:[]},
    elaboradora: {razaoSocial:"",cnpj:"",endereco:"",cidade:"",responsavel:"",telefone:"",email:""},
    cargos: [], epis: [], planoAcao: null, acoes: [], anexos: [], anexosArt: [],
  };
  $$(".doc-card").forEach(c => c.classList.remove("selected"));
  $("#modeloInfo").hidden = true;
  fillForms(); renderResponsavelTecnico(); renderCargos(); renderPlanoAcao(); renderCronograma(); renderAnexo(); renderResumo(); renderRevisoes();
  $("#btnImprimir").disabled = true;
  const dc = document.querySelector(".doc-print.show"); if (dc) dc.remove();
  toast("Dados limpos.", "ok");
});

/* ---------------- Init ---------------- */
function init() {
  load();
  garantirEpis(); // antes de qualquer save(): define as colunas de EPI do projeto
  bindForms();
  bindQuadroEpi();
  fillForms();
  $("#vigenciaMeses").value = state.doc ? DOCS[state.doc].vigenciaMeses : 24;
  if (state.doc) {
    selectDoc(state.doc);
    $$(".doc-card").forEach(c => c.classList.toggle("selected", c.dataset.doc === state.doc));
  } else {
    renderResponsavelTecnico();
  }
  renderCargos();
  renderPlanoAcao();
  renderCronograma();
  renderAnexo();
}
init();

})();
