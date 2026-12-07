# Avaliação da formatação para impressão — PGR / PGTR / PCMSO

**Data:** 2026-12-07
**Escopo:** saída de impressão/PDF do gerador (`index.html` → `btnImprimir` → `window.print()`, e exportação via PDF)
**Resultado em uma frase:** a avaliação original encontrou **dois mecanismos de falha** (páginas que estouram a altura A4 e são divididas ao meio entre folhas; elementos mais largos que A4 que fazem o Chrome reduzir o documento inteiro para ⅔) e **uma perda real de conteúdo** (o cronograma do PGR-NR18 e do PGTR é cortado na direita, perdendo meses inteiros) — **todos corrigidos e verificados em regressão (ver Seção 0)**.

---

## 0. Pós-correção — implementação e regressão (2026-12-07)

Todas as correções priorizadas (P1–P6 da Seção 7) foram implementadas e a regressão completa passou:

| Verificação | Pré-correção | **Pós-correção** |
|---|---|---|
| `measure.js` — páginas com problema | pgr01 14/47 · pgr18 68/155 · pcmso 21/28 · pgtr 39/48 | **0 com problema nos 4 documentos** (67 / 300 / 64 / 147 páginas lógicas) |
| Folhas PDF vs. páginas lógicas | 411 folhas vs. 278 lógicas (+133 continuações órfãs) | **delta 0 nos 4**: 67/67, 300/300, 64/64, 147/147 |
| Folhas sem cabeçalho (`headercheck.js`) | 133 (+1 capa) | **somente a capa (1)** em cada documento |
| Páginas lógicas multi-folha (`spancheck.js`) | até 8 folhas por página | **`paginasMulti=0`**; sequência 2..N sem buracos nem repetições |
| Escala do PDF (histograma de fontes) | pgr18/pgtr: **6,87 pt** dominante (piso ⅔) | **10,3 pt dominante nos 4** (47 %/64 % em pgr18/pgtr) |
| Overflow horizontal (gatilho do shrink) | culprits 1164/1266/1764 px | **0 páginas com overflow** nos 4 documentos |
| Meses do cronograma | pgr18 **17/24** · pgtr **17/36** · pgr01 24/24 · pcmso 12/12 | **24/24, 36/36, 24/24, 12/12 — completos** |
| Caudas de conteúdo (`contentcheck.js`) | todos os tails presentes (falso positivo da capa) | idem — **nenhuma perda vertical** |

### O que foi implementado

- **P1 — cronograma em página própria** (`.plano-acao-page`): `pgr_nr18.txt`, `pgtr_nr31.txt`, `pcmso.txt` — a tabela deixa de transbordar e de disparar o shrink; com `meses > 24` a classe `cronograma-denso` comprime colunas (`styles.css`).
- **P2 — divisor de páginas altas** (`paginarPaginasAltas` em `app.js`): mede cada `.page` (insets da tira `.page::before`, `.phead`/`.pfoot` reais) e divide conteúdo em novas `.page` com cabeçalho/rodapé próprios; divide tabelas por linha (`dividirTabela`) e texto por `\n` (`acharCorteTexto`). Corrigido bug de **nós destacados** (partes inseridas no DOM antes de medir).
- **P3 — reconstrução de páginas achatadas**: *adiada* (ver Seção 7.3) — o P2 já isola essas páginas em folhas próprias sem perda.
- **P4 — `{{BLOCK:cargos}}` no nível do documento** em `pgr_nr18.txt` (o bloco gera suas próprias `.page`; antes era injetado dentro de uma página aberta, +7476 px).
- **P5 — `cargo-riscos-ampla` em paisagem** já tratada pelo P2 (páginas de altura fixa com `folha=210mm`).
- **P6 — bump de cache**: `styles.css?v=90`, `templates.js?v=94`, `app.js?v=111`.

### Defeito extra encontrado e corrigido (pré-existente)

O `pgtr_nr31.txt` tinha **3 textos órfãos entre páginas** (profundidade 0 no template, `depth_final = −3`): `ANEXO II – AVALIAÇÕES…`, `ANEXO XII – TABELA DE DEFINIÇÕES…` e `INSERIR GRAFICO DOS FATORES PSICOSSOCIAIS`. Cada um ficava entre `</div>` e o próximo `<div class="page">` — faltava a **abertura** `<div class="page">` (o `</div>` seguinte existia e fechava a página que nunca foi aberta). No PDF cada texto órfão ia parar em **uma folha própria, sem cabeçalho nem rodapé** (foi o caso das folhas 90/137/146 na primeira regressão). Correção: reinseridas3 aberturas — `depth_final = 0`, **0 textos órfãos**, e os documentos passaram a ter folhas = páginas lógicas exatamente.

Evidências pós-correção: `avaliacao-evidencias/pos-fix-pgtr-folha90-anexoii-com-cabecalho.png` (a antiga folha órfã, agora com `PÁGINA 90/147` + rodapé), `pos-fix-pgtr-folha91-inventario.png`, `relatorio-pos-fix.json`.

---

## 1. Resumo executivo

| # | Problema | Onde aparece | Gravidade |
|---|----------|--------------|-----------|
| **A** | Páginas lógicas mais altas que 297 mm são divididas em 2–8 folhas; a continuação **não tem cabeçalho nem número de página**, e o corte acontece no meio de uma frase/tabela | Todos os 4 documentos: **133 folhas de continuação** num total de 411 folhas | Alta (é o "cortando" visível) |
| **B** | Qualquer elemento mais largo que a folha faz o Chrome aplicar **shrink-to-fit com piso em ⅔** no documento **inteiro** — texto cai de 10,3 pt para 6,87 pt | `pgr_nr18` e `pgtr_nr31` (escala 0,667); `pgr_nr01` e `pcmso` OK (escala 1,0) | Alta (miúdio global + diagnóstico errado de "cabe") |
| **C** | **Perda de conteúdo:** colunas do cronograma cortadas na borda direita da folha | `pgr_nr18`: **7 de 24 meses ausentes** do PDF; `pgtr_nr31`: **19 de 36 meses ausentes** | Crítica (dado do documento some) |

Os três mecanismos se reforçam: o cronograma largo (C) é o que dispara a escala ⅔ (B), e a escala ⅔ ainda não é suficiente para o cronograma couber, então as colunas são cortadas de verdade (C). As páginas altas (A) são independentes e ocorrem nos quatro documentos.

---

## 2. Como foi avaliado

- **Harness headless** em `/tmp/qa-print` (puppeteer-core + Chromium v158 + pdfjs-dist), receita de lançamento com `LD_LIBRARY_PATH=/tmp/al2023/lib` e `FONTCONFIG_PATH=/tmp/fonts`.
- Geração real da página: seed em `localStorage` (`pcmso_pgr_app_v1`), clique em `#btnGerar`, espera de `document.fonts.ready`, exportação por `page.pdf({preferCSSPageSize:true})`.
- **4 PDFs de referência:** `out/pgr_nr01.pdf` (61 folhas), `out/pgr_nr18.pdf` (208), `out/pgtr_nr31.pdf` (90), `out/pcmso.pdf` (52).
- Medições: alturas de página na tela vs. media print (`printmeasure.js`), varredura de folhas com pdfjs (`spancheck.js`, `headercheck.js`, `seqcheck.js`), busca de elementos largos (`widefind2.js`), sondas de escala do `page.pdf()` (`scaleprobe*.js`), render de folhas para PNG (`rendersheets.js`).
- Evidências visuais copiadas para **`avaliacao-evidencias/`** (5 PNGs + `relatorio-medicao.json`).

---

## 3. Problema A — páginas altas demais são divididas ao meio

### 3.1 Mecanismo

`styles.css` define `.page { width:210mm; min-height:297mm; … }` e, no `@media print`, `.page { break-after: page }`. **`min-height` não é um teto**: quando o conteúdo excede 297 mm, ele vaza para a folha seguinte **dentro do mesmo div**. O cabeçalho (`.phead`, "PÁGINA x/y") e o rodapé (`.pfoot`) são filhos do div — o cabeçalho aparece só na primeira folha do bloco, o rodapé só na última. Resultado:

- folha do meio do corte: **sem cabeçalho, sem número**;
- o corte acontece onde o conteúdo estiver naquele instante (meio de frase, meio de tabela);
- `gerarDocumento()` (app.js:3049) **nunca mede alturas** — não há divisão inteligente.

### 3.2 Números por documento (medição final, `spancheck.js`)

| Documento | Folhas PDF | Páginas lógicas | Páginas que estouram | Folhas de continuação (sem cabeçalho) | Distribuição de folhas por página | Piores páginas |
|---|---|---|---|---|---|---|
| `pgr_nr01` | 61 | 47 | 14 | 14 (+1 capa) | 14 × 2 folhas | p6, p7, p8, p9, p15 = 2 |
| `pgr_nr18` | 208 | 155 | 30 | 53 (+1 capa) | 23×2, 3×3, 1×5, 1×7, 2×8 | **p92=8, p93=8, p91=7**, p43=5 |
| `pgtr_nr31` | 90 | 48 | 26 | 42 (+1 capa) | 16×2, 5×3, 4×4, 1×5 | **p38=5**, p37/p39/p40/p48=4 |
| `pcmso` | 52 | 28 | 21 | 24 (+1 capa) | 18×2, 3×3 | p12, p23, p26 = 3 |
| **Total** | **411** | **278** | **91** | **133** | — | — |

Consistência verificada: soma dos spans + capa = nº de folhas nos 4 documentos; nenhum número de página ausente (1 = capa, sem cabeçalho por design); nenhuma folha com 2+ cabeçalhos.

### 3.3 Anatomia do corte — exemplo real (`pgr_nr01`, folhas 6–10)

| Folha | Cabeçalho | Conteúdo |
|---|---|---|
| 6 | `PÁGINA 6/47` | texto completo + **início do rodapé** (endereços) — `folha06-…png` |
| 7 | **nenhum** | **só a URL do rodapé** — página órfã quase em branco (`folha07-…png`) |
| 8 | `PÁGINA 7/47` | termina **no meio** da entrada "FUNDACENTRO:" (`folha08-…png`) |
| 9 | **nenhum** | continuação ("Fundação Jorge Duprat…") + rodapé completo |
| 10 | `PÁGINA 8/47` | normal |

O conteúdo **nunca se perde** na vertical (verificado: todos os 155 "tails" de página estão presentes em algum ponto dos PDFs) — mas a leitura impressa parece cortada e as folhas continuação parecem páginas "a menos".

### 3.4 Causas raiz por categoria (páginas com excesso > 10 px na tela; `categorize.js`)

Extrapolando: `pgr_nr01` 14/47 · `pgr_nr18` **68/155** · `pcmso` 21/28 · `pgtr_nr31` **39/48**.

1. **Tabelas "achatadas"** — células extraídas de PDF viram texto com `white-space: pre-wrap`, **um pedaço por linha**, inflando a página a valores absurdo (p93 do pgr18: 1459 chars / 643 quebras de linha → 11 637 px de altura ≈ 10 folhas sozinho). Páginas: pgr18 pp. 37, 85–87, **91–93**, 102, 103, 105, 107, 110, 112, 114, 116, 117, 122; pgtr pp. 34, 37–42, 47.
2. **Páginas aninhadas por `{{BLOCK:cargos}}`** — o bloco é injetado com um `.page` já aberto (pgr18 p27: +7 476 px, 6 páginas filhas).
3. **`cargo-riscos-ampla` em retrato** excede a altura mesmo em paisagem parcial (pgr18 pp. 29/30/32/33 ≈ +90–110 mm; pgr01 pp. 20–24).
4. **`cronograma-retrato` alto demais** (pcmso p27 +677 px, pgtr p36 +1 390 px, pgr18 p104).
5. Texto legítimo que simplesmente não cabe em uma folha A4 (resto das páginas).

As páginas de altura fixa em paisagem (`plano-acao-page`, pgr01 pp. 26/28/29/34/35) estão **limpas** (0 px de excesso) — o padrão a seguir.

---

## 4. Problema B — shrink-to-fit do Chrome: documento inteiro em ⅔

### 4.1 Mecanismo (confirmado por sondas)

O `page.pdf()`/print-to-PDF do Chrome calcula uma escala quando **qualquer** elemento ultrapassa a largura da folha:

```
escala = máx( 2/3 , 794px / aresta-direita-do-conteúdo )
```

Sondas (`scaleprobe*.js`, corpo de referência 10,3 pt):

| Largura do elemento | Escala aplicada | Fonte resultante |
|---|---|---|
| cabe (controle) | 1,000 | 10,30 pt |
| 900 px | 0,843 | 8,68 pt |
| 1100 px | 0,695 | 7,16 pt |
| ≥ ~1191 px | **0,667 (piso)** | **6,87 pt** |
| `scale:1` explícito | não evita | — |
| `<table>` largo sozinho | não dispara (só div/margem negativa) | — |

O piso ⅔ é duro: conteúdo de 3000 px também sai em 0,667 — e o que passa do que cabe na escala ⅔ é **cortado** (leva ao Problema C).

### 4.2 Efeito por documento

| Documento | Escala efetiva | Fonte do corpo no PDF | Culpado do overflow horizontal |
|---|---|---|---|
| `pgr_nr01` | 1,0 | **10,3 pt** (normal) | nenhum |
| `pcmso` | 1,0 | **10,3 pt** (normal) | nenhum |
| `pgr_nr18` | **0,667** | 6,87 pt | p27 `.cargo-riscos-ampla` aninhada (1164 px) + p104 `tabela-cronograma` (1266 px) |
| `pgtr_nr31` | **0,667** | 6,87 pt | p36 `tabela-cronograma` (**1764 px**) |

Isso também explica a divergência entre previsão e real: previsão em escala de tela para `pgr_nr18` era ~281 folhas, saíram 208 — porque tudo foi reduzido a ⅔.

### 4.3 Observação sobre `window.print()`

O botão "Imprimir / Exportar PDF" chama `window.print()` (app.js:2946). **O preview interativo do diálogo não foi testado aqui** (só o caminho `page.pdf()`); vale confirmar se o diálogo mostra o mesmo encolhimento ou mantém 100% com corte — em qualquer caso, **as correções da Seção 6 eliminam a causa raiz e valem para os dois caminhos**.

---

## 5. Problema C — perda real de conteúdo no cronograma (crítico)

O cronograma gera **uma coluna de mês** (`blocoCronograma()`, app.js:3363; nº de meses = `getMonths()`, app.js:2700, default 24/36 conforme `vigenciaMeses` do modelo). Em A4 **retrato** a tabela não cabe:

| Documento | Meses esperados | Meses presentes no PDF final | **Ausentes** |
|---|---|---|---|
| `pgr_nr01` | 24 | 24 ✓ | — (cronograma em página paisagem) |
| `pcmso` | 12 | 12 ✓ | — (cabe em retrato) |
| `pgr_nr18` | 24 | **17** | **JUN/2027 … DEZ/2027 (7 meses)** |
| `pgtr_nr31` | 36 | **17** | **JUN/2027 … DEZ/2028 (19 meses)** |

Evidências visuais (colunas cortadas na borda direita da folha):

- `avaliacao-evidencias/folha139-pgr18-cronograma-cortado.png` — pgr18, termina em "MAI 2027" cortado;
- `avaliacao-evidencias/folha51-pgtr-cronograma-cortado.png` — pgtr, mesmo ponto de corte.

Ou seja: **o usuário perde metade do cronograma do PGTR sem perceber**, porque a página "cabe" após o encolhimento ⅔ e só a direita some.

---

## 6. O que está correto (não mexer)

- Folhas todas **A4 verdadeiras** (595×842 pt / paisagem 842×595) — `pagesize.js`.
- **Numeração sem buracos**: todos os números 2..max presentes; capa (1) sem cabeçalho por design; nenhuma folha com 2 cabeçalhos (`seqcheck.js`).
- **Nenhuma perda vertical de conteúdo**: todos os tails de página encontrados (`contentcheck.js`).
- Páginas de altura fixa em paisagem (plano de ação, anexos largos): 0 px de excesso.
- `@page` com nomes retrato/paisagem funcionando (4 regras, styles.css:423–428).

---

## 7. Recomendações priorizadas — **TODAS IMPLEMENTADAS** (ver Seção 0)

| Prio | Correção | Onde | Efeito | Status |
|---|---|---|---|---|
| **1** | **Cronograma em página própria `.plano-acao-page`** (padrão do pgr_nr01) + `cronograma-denso` quando `meses>24` | `blocoCronograma()` app.js; `pgr_nr18.txt`, `pgtr_nr31.txt`, `pcmso.txt`; `styles.css` | Elimina C (perda de meses) **e** B (escala volta a 1,0 → 10,3 pt) | ✅ meses completos, 10,3 pt |
| **2** | **Dividir páginas altas em várias `.page` com cabeçalho/rodapé próprios** (medição real + divisão de tabelas/texto) | `paginarPaginasAltas` em `app.js` (antes de `buildFooter`) | Elimina A nas páginas de texto legítimo | ✅ `paginasMulti=0` |
| **3** | **Tabelas achatadas → tratadas pelo divisor** (reconstrução fiel *adiada*, P3) | P2 corta por `\n` sem perda (todos os tails presentes) | Corta as piores alturas (p93 etc.) | ✅ por P2 / P3 adiada |
| **4** | **Fechar o `.page` antes de `{{BLOCK:cargos}}`** | `pgr_nr18.txt` | Resolve p27 (+7476 px) e overflow de 1164 px | ✅ |
| **5** | Paginar `cargo-riscos-ampla` (altura fixa 210 mm no divisor) | `paginarPaginasAltas` (`folha=210mm` para classes paisagem) | Resolve pp. 29–33 do pgr18 e 20–24 do pgr01 | ✅ |
| **6** | Bump de cache ao alterar CSS/JS | `index.html` (v=90/94/111) | Evita cache velho no cliente | ✅ |

Regressão executada após as correções: `node measure.js` (0 problemas × 4), `spancheck.js`/`headercheck.js` (delta 0, só capa sem cabeçalho), `contentcheck.js` (tails presentes), auditoria de meses (24/24, 36/36), histograma de fontes no PDF (10,3 pt dominante).

---

## 8. Reprodução

```bash
# servidor (já em execução): python3 serve.py  →  http://127.0.0.1:8000
cd /tmp/qa-print
node measure.js                     # gera os 4 PDFs + relatorio.json (espera: 0 com problema, folhas == lógicas)
node spancheck.js                   # folhas, cabeçalhos, multi-folha (espera: paginasMulti=0)
node headercheck.js out/pgtr_nr31.pdf   # só a capa sem cabeçalho
node contentcheck.js pgtr_nr31      # caudas de conteúdo presentes
node audit.js                       # meses do cronograma + fontes (espera: 24/24, 36/36, 12/12)
node rendersheets.js out/pgtr_nr31.pdf 90   # folha ANEXO II agora com cabeçalho
```

Harness completo descrito na memória da sessão; receita de lançamento do Chromium na Seção 2.
