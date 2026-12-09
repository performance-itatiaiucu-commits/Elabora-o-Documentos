# Elabora-o-Documentos

Aplicação web estática para preencher e gerar documentos de saúde e segurança do trabalho: PGR (NR-01 e NR-18), PGTR (NR-31) e PCMSO.

## Começar a usar

### Requisitos

- Python 3 (para iniciar o servidor local; sem pacotes extras).
- Navegador atualizado. A impressão e a exportação para PDF foram avaliadas no Chromium/Chrome.
- Internet apenas para a consulta opcional de CNPJ. O preenchimento, a geração e a impressão funcionam sem essa consulta.

### Executar

Na pasta do projeto:

```bash
python3 serve.py
```

Abra <http://localhost:8000>. O servidor escuta em todas as interfaces na porta 8000 e envia cabeçalhos para evitar cache durante o desenvolvimento. Para encerrar, use `Ctrl+C`.

Também é possível publicar os arquivos em um servidor estático. Não há etapa de instalação ou compilação para usar a aplicação.

### Fluxo básico

1. Escolha o tipo de documento.
2. Preencha os dados da empresa e as demais seções (cargos, riscos, exames, plano de ação, cronograma e anexos).
3. Gere o documento e confira o resultado antes de imprimir.
4. Use **Imprimir / Exportar PDF** e escolha “Salvar como PDF” no diálogo do navegador. O documento configura páginas A4 em retrato ou paisagem conforme o conteúdo.
5. Use **Exportar projeto** para criar uma cópia JSON de segurança ou para transferir o trabalho. Para retomar, importe esse arquivo no navegador.

Os dados do projeto ficam no armazenamento local (`localStorage`) do navegador, não em uma conta ou servidor do projeto. Limpar os dados do navegador pode apagá-los: exporte cópias JSON regularmente e guarde-as em local seguro. O arquivo exportado pode conter dados empresariais e pessoais; trate-o como informação sensível. A consulta opcional de CNPJ envia o número informado aos serviços externos usados pelo aplicativo (BrasilAPI e CNPJá); confira as políticas desses serviços antes de usá-la.

## Desenvolvimento

Não há dependências npm. Para validar alterações:

```bash
python3 -m unittest discover -s tests
node --check app.js
node --check templates.js
```

O gerador de `templates.js` pode ser usado após editar um dos modelos `.txt`:

```bash
python3 build_templates.py       # regenera templates.js
python3 build_templates.py --check  # apenas verifica se está sincronizado
```

O script resolve os caminhos a partir da sua própria localização, então pode ser chamado de qualquer diretório. Regere `templates.js` sempre que alterar `pcmso.txt`, `pgr_nr01.txt`, `pgr_nr18.txt` ou `pgtr_nr31.txt`, e inclua os arquivos de origem e o arquivo gerado na mesma alteração. O HTML carrega `templates.js`; editar somente o `.txt` não altera o conteúdo servido.

### Estrutura principal

| Arquivo/pasta | Responsabilidade |
|---|---|
| `index.html` | Interface principal e ponto de entrada. |
| `app.js` | Lógica da aplicação, formulários, estado, geração dos documentos, importação/exportação e impressão. |
| `styles.css` | Interface e regras de apresentação/impressão. |
| `pcmso.txt`, `pgr_nr01.txt`, `pgr_nr18.txt`, `pgtr_nr31.txt` | Modelos-fonte dos documentos; blocos especiais são interpretados pela aplicação. |
| `templates.js` | Artefato gerado a partir dos quatro modelos-fonte, carregado pelo navegador. |
| `build_templates.py` | Regenera ou verifica o artefato dos modelos. |
| `js/pdf.min.js`, `js/pdf.worker.min.js` | Biblioteca PDF distribuída localmente. |
| `assets/` | Imagens e demais recursos usados na interface e nos documentos. |
| `serve.py` | Servidor local simples, com cache desativado para facilitar a validação. |
| `AVALIACAO-IMPRESSAO.md` | Diagnóstico e evidências da avaliação de impressão/PDF; consulte antes de alterar paginação. |
| `preview-*.html`, `conferencia-item18.html`, `avaliacao-evidencias/` | Páginas e evidências auxiliares de revisão visual/impressão; não são a entrada normal do aplicativo. |
| `tests/` | Verificações automatizadas sem dependências de terceiros. |

### Cuidados ao alterar

- **Modelos:** edite o `.txt` de origem e regenere `templates.js`. Preserve a estrutura de páginas e os marcadores/blocos existentes.
- **Impressão:** teste os quatro tipos de documento, em especial cronogramas e conteúdo longo, em retrato e paisagem. Consulte `AVALIACAO-IMPRESSAO.md`; não valide apenas a aparência na tela.
- **Cache do navegador:** os recursos CSS e JS da página usam sufixos `?v=` no `index.html`. Ao publicar mudanças em um desses arquivos, atualize o sufixo correspondente para evitar que clientes reutilizem uma versão antiga.
- **Estado salvo:** mudanças no formato dos dados precisam continuar aceitando projetos JSON já exportados. Se necessário, faça migração compatível no carregamento/importação.
- **Dados:** não inclua projetos reais, dados pessoais ou exportações JSON nos commits/testes. Use dados fictícios ao validar.

## Observações e próximos passos técnicos

O projeto é intencionalmente estático e atualmente concentra a lógica principal em `app.js`. Isso mantém a publicação simples, mas torna mudanças grandes mais arriscadas. Para evoluir com segurança, prefira alterações pequenas e verificáveis; como melhoria futura, a lógica pode ser separada em módulos (estado/armazenamento, formulários, geração e impressão), acompanhada por testes de regressão de documentos. Não foi feita uma migração estrutural ampla para preservar o comportamento atual.
