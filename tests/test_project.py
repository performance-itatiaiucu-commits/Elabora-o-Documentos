"""Regressions simples para os artefatos estáticos do projeto."""
import re
import subprocess
import sys
import unittest
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]


class ProjectIntegrityTests(unittest.TestCase):
    def test_templates_are_current(self):
        result = subprocess.run(
            [sys.executable, str(ROOT / "build_templates.py"), "--check"],
            cwd=ROOT.parent,
            check=False,
            capture_output=True,
            text=True,
        )
        self.assertEqual(result.returncode, 0, result.stderr or result.stdout)
        self.assertIn("sincronizado", result.stdout)

    def test_pgr18_pages_are_not_nested(self):
        """Regressão: páginas dentro de páginas empilham folhas na impressão
        (ex.: itens 13/14 e 15/16 renderizados na mesma folha)."""
        template = (ROOT / "pgr_nr18.txt").read_text(encoding="utf-8")
        profundidade = 0
        aninhadas = []
        for numero, linha in enumerate(template.split("\n"), 1):
            if 'class="page' in linha and profundidade != 0:
                aninhadas.append(numero)
            profundidade += linha.count("<div") - linha.count("</div>")
        self.assertEqual(aninhadas, [], f"páginas aninhadas nas linhas {aninhadas}")
        self.assertEqual(profundidade, 0, "divs <div>/</div> desbalanceadas")

    def test_pgr18_psychosocial_paragraphs_on_previous_page(self):
        template = (ROOT / "pgr_nr18.txt").read_text(encoding="utf-8")
        paginas = template.split('<div class="page">')
        pagina = next(p for p in paginas if 'O QUE SÃO RISCOS PSICOSSOCIAIS NO TRABALHO:' in p)
        self.assertIn('Os fatores psicossociais são aqueles aspectos', pagina)
        self.assertIn('Atividades: Se relacionam diretamente', pagina)
        self.assertNotIn('Gestão: São aqueles que envolvem', pagina)
        self.assertIn('</div>\n<div class="page">\nGestão: São aqueles que envolvem', template)

    def test_pgr18_responsibilities_on_listing_page(self):
        template = (ROOT / "pgr_nr18.txt").read_text(encoding="utf-8")
        paginas = template.split('<div class="page">')
        pagina = next(p for p in paginas if 'LISTAGEM EXEMPLIFICATIVA DE FATORES' in p)
        for trecho in ('RESPONSABILIDADES DA EMPRESA:', 'IDENTIFICAÇÃO DOS FATORES PSICOSSOCIAIS:',
                       'Entrevistas diagnósticas:', 'percepções e experiências no ambiente de trabalho.'):
            self.assertIn(trecho, pagina)
        # O primeiro parágrafo é um nó independente: o paginador não precisa
        # reservar também a altura de Entrevistas ao manter o título acompanhado.
        self.assertIn('conhecer o ambiente laboral.</div>\n\nEntrevistas diagnósticas:', pagina)
        for trecho in ('Será aplicado Formulário Anônimo',
                       'Conceitos sobre Pesquisa de Clima Organizacional',
                       'A Pesquisa de Identificação dos Riscos Psicossociais foca'):
            self.assertIn(trecho, pagina)
        self.assertNotIn('</div>\n<div class="page">\nSerá aplicado Formulário Anônimo', template)

    def test_pgr18_worker_involvement_section_joins_previous_page(self):
        template = (ROOT / "pgr_nr18.txt").read_text(encoding="utf-8")
        pagina = next(p for p in template.split('<div class="page">')
                      if 'Será aplicado Formulário Anônimo' in p)
        for trecho in ('ESTRATÉGIAS PARA AMPLIAR OS RESULTADOS',
                       '• Grupos de discussão', '• Workshops interativos', '• Pesquisas anônimas',
                       'Aplicação de instrumentos de avaliação psicossocial:',
                       'Análise de dados e indicadores de saúde:', 'estabelecer ações baseada em dados.',
                       'QUAL A IMPORTÂNCIA DO ENVOLVIMENTO',
                       'Cardoso (2015) enfatiza que', 'Entender o trabalho real auxilia'):
            self.assertIn(trecho, pagina)
        # A margem do subtítulo fornece uma única linha de respiro: não deve haver
        # quebras extras entre o título e o primeiro parágrafo.
        self.assertIn(
            'estabelecer ações baseada em dados.</div>\n'
            '<div class="sub-title">QUAL A IMPORTÂNCIA DO ENVOLVIMENTO DOS TRABALHADORES NA IDENTIFICAÇÃO DOS RISCOS?</div>'
            'Envolver os trabalhadores no processo de identificação dos riscos',
            pagina,
        )

    def test_pgr18_has_explicit_title_and_list_levels(self):
        template = (ROOT / "pgr_nr18.txt").read_text(encoding="utf-8")
        self.assertIn('class="pgr18-section-title"', template)
        self.assertIn("pgr18-list-parent", template)
        self.assertIn("pgr18-list-child", template)
        self.assertIn('class="pgr18-section-title pgr18-item4-title"', template)
        self.assertIn('<b class="pgr18-section-title pgr18-item5-title">5. DESCRIÇÃO DE ATIVIDADES</b>A descrição das atividades', template)
        self.assertIn('class="pgr18-section-title pgr18-item6-title"', template)
        self.assertIn('<b class="pgr18-section-title pgr18-item7-title">7. INTRODUÇÃO</b><div class="doc-p">Com base na Norma Regulamentadora', template)
        self.assertIn('10. ATRIBUIÇÕES E RESPONSABILIDADE</b>\nA organização da obra deve:', template)
        # Os dois grupos indicados usam margem explícita, sem linhas extras.
        for titulo in ('Engenheiro de Obra:', 'Mestres e Encarregados:'):
            self.assertIn(
                '</div><div class="doc-p pgr18-gap-before">' + titulo + '</div>\n<div class="pgr18-list-item',
                template,
            )
        # Uma linha nos dois intervalos indicados na página de metas/item 12.
        for texto in ('PRIORIDADES', 'O PGR deve conter, no mínimo, os seguintes documentos:'):
            self.assertIn('</div><div class="doc-p pgr18-gap-before">' + texto + '</div>', template)
        # Item 10: linhas de abertura coladas às listas (respiro de 1 linha só entre grupos)
        self.assertIn('A organização da obra deve:\n<div class="pgr18-list-item', template)
        self.assertIn('Departamento de Segurança do Trabalho da Empresa:\n<div class="pgr18-list-item', template)
        self.assertIn('nos quais devem constar:</div>\n<div class="pgr18-list-item', template)
        self.assertIn('</div><div class="doc-p pgr18-gap-before">As tarefas a serem executadas', template)
        self.assertIn('<b class="pgr18-section-title">9. OBJETIVO</b>\nTem o objetivo de estabelecer diretrizes', template)
        self.assertIn('<b class="pgr18-section-title">13. RISCOS AMBIENTAIS</b>\nPara fins da NR-9', template)
        self.assertIn('Vírus, entre outros.</td>\n</tr>\n</tbody></table>\n\n<b class="pgr18-section-title">14. CATEGORIA DOS RISCOS</b>', template)
        # Renumeração conforme o índice analítico: o psicossocial entra como 16 e
        # os itens seguintes acompanham (17 ESTRATÉGIA ... 47 RESPONSÁVEL TÉCNICO).
        self.assertIn('<b class="pgr18-section-title">45. CRONOGRAMA DAS ATIVIDADES / AÇÕES DO PGR</b>{{BLOCK:cronograma}}', template)
        self.assertIn('<b class="pgr18-section-title">48. ANEXOS</b>\n\n<b>ANEXO I ', template)
        numeros = [int(n) for n in re.findall(r'class="pgr18-section-title[^"]*">(\d{1,2})\.', template)]
        self.assertEqual(numeros, sorted(set(numeros)), 'títulos do PGR fora de ordem ou repetidos')
        # o item 21 (MEMORIAL) é gerado pelo bloco de cargos, por isso não tem título na fonte
        self.assertEqual(numeros, [n for n in range(3, 49) if n != 21], 'sequência de itens divergente do índice')
        indices = [int(n) for n in re.findall(r'<td class="idx-n">(\d{1,2})\.</td>', template)]
        self.assertEqual(indices, list(range(1, 49)))
        # o item 21 (memorial) é emitido junto do bloco de cargos: título no app.js
        app = (ROOT / "app.js").read_text(encoding="utf-8")
        self.assertIn('21. MEMORIAL SOBRE CONDIÇÕES E MEIO AMBIENTE DE TRABALHO', app)
        self.assertIn('d.template === "pgr_nr18" && i === 0', app)
        # Itens 11 e 12 seguem o PDF modelo: 11 (textos + lista a-e), página de
        # METAS/PRIORIDADES, e 12 (lista a-i + documentos mínimos), nesta ordem.
        marcos = [
            '<b class="pgr18-section-title pgr18-item11-title">11. PROGRAMA DE GERENCIAMENTO DE RISCOS (PGR)</b>',
            'PROGRAMA DE GERENCIAMENTO DE RISCOS (PGR)</b>\nO PGR deve ser elaborado por profissional legalmente habilitado',
            'a) projeto da área de vivência do canteiro de obras',
            'e) relação dos Equipamentos de Proteção Individual (EPI)',
            'O PGR deve estar atualizado de acordo com a etapa em que se encontra o canteiro de obras.',
            '<div class="page">\nMETAS\n\n<div class="pgr18-list-item',
            'Eliminação dos acidentes do trabalho',
            'PRIORIDADES</div><div class="doc-p pgr18-gap-before">As ações e medidas de controles',
            '<b class="pgr18-section-title pgr18-item12-title">12. ESTRATÉGIA PARA IMPLANTAÇÃO DO PGR</b>',
            'a) Nome do coordenador pela implantação do PGR',
            'i) Divulgação periódica do PGR, junto aos funcionários',
            'O PGR deve conter, no mínimo, os seguintes documentos:',
            'a) inventário de riscos; e',
            'b) plano de ação.</div><div class="doc-p pgr18-gap-before">Os documentos integrantes do PGR devem ser elaborados',
            'Os documentos integrantes do PGR devem estar sempre disponíveis'
            ' aos trabalhadores interessados ou seus representantes e à Inspeção do Trabalho.</div>\n</div>',
        ]
        posicoes = [template.find(m) for m in marcos]
        self.assertNotIn(-1, posicoes, list(zip(marcos, posicoes)))
        self.assertEqual(posicoes, sorted(posicoes), list(zip(marcos, posicoes)))

        self.assertRegex(
            template,
            r'(?s)dispositivos de proteção coletivos\.</div>\n<div class="pgr18-list-item pgr18-list-parent">• Usar obrigatoriamente'
            r'.*?durante os treinamentos\.</div>\n</div>\n<div class="page">\nDepartamento de Segurança do Trabalho',
        )
        self.assertIn('</div>\n</div>\n<div class="page">\n<div class="def-title def-title-gap"', template)
        self.assertRegex(
            template,
            r'(?s)EQUIPARAM-SE.*?5\. Doença do trabalho.*?</div>\n\n<b>Adicional de Insalubridade:</b>',
        )
        self.assertRegex(
            template,
            r'(?s)<b>Adicional de Insalubridade:</b>.*?</div>\n<div class="page">\n<b>Adicional de Periculosidade:</b>',
        )
        self.assertRegex(
            template,
            r'(?s)<b>Empregado:</b>.*?<b>Empregador:</b>.*?como empregados\.\n</div>\n<div class="page">\n<b>Estabelecimento:</b>',
        )
        self.assertRegex(
            template,
            r'(?s)Pneumoconiose:</b>.*?\n\n<b>PPP:</b>.*?</div>\n<div class="page">\n<b>PGR:</b>.*?<b>PCMSO:</b>',
        )
        self.assertIn('<div class="pgr18-list-group">', template)
        styles = (ROOT / "styles.css").read_text(encoding="utf-8")
        self.assertIn(".pgr18-item3-title + .doc-p", styles)
        self.assertRegex(styles, r"pgr18-item3-title \+ \.doc-p\s*\{\s*margin-top:\s*1\.32em")
        self.assertRegex(styles, r"pgr18-item4-title\s*\{\s*margin:\s*1\.32em 0")
        self.assertRegex(styles, r"pgr18-item5-title\s*\{\s*margin:\s*1\.32em 0")
        self.assertRegex(styles, r"pgr18-item6-title\s*\{\s*margin:\s*1\.32em 0")
        self.assertRegex(styles, r"pgr18-item7-title\s*\{\s*margin:\s*1\.32em 0")
        self.assertRegex(styles, r"pgr18-item11-title\s*\{\s*margin:\s*1\.32em 0 0")
        self.assertRegex(styles, r"pgr18-item12-title\s*\{\s*[^}]*margin:\s*1\.32em 0")
        # item 16: uma linha de espaço depois do título
        self.assertIn('<b class="pgr18-section-title pgr18-item16-title">16. GERENCIAMENTO DOS FATORES PSICOSSOCIAIS NO TRABALHO</b>', template)
        self.assertRegex(styles, r"pgr18-item16-title\s*\{\s*margin:\s*0 0 1\.32em")
        # item 16: todos os parágrafos, do "A empresa ..." em diante, separados por
        # uma linha em branco (o .doc-p tem margem 0, então a classe repõe o respiro)
        for inicio in (
            'A empresa <b>{{RAZAO_SOCIAL}}</b> possui o compromisso',
            'O gerenciamento de riscos ocupacionais abrange',
            'A organização considera as condições de trabalho',
            'Sobre a probabilidade de ocorrência das lesões',
            'Os agravos a saúde relacionados aos fatores psicossociais',
            'Importante: Os fatores psicossociais',
            'É importante identificar que na avaliação',
            'Será implementado o “Plano de Prevenção',
        ):
            if inicio.startswith('A empresa'):
                self.assertIn('<div class="doc-p">' + inicio, template)
            else:
                self.assertIn('<div class="doc-p pgr18-gap-before">' + inicio, template)
        self.assertRegex(styles, r"pgr18-gap-before\s*\{\s*margin-top:\s*1\.32em")
        self.assertIn(
            'situações de assédio (inclusive do público externo).<div class="sub-title">LISTAGEM EXEMPLIFICATIVA DE FATORES DE RISCO PSICOSSOCIAIS',
            template,
        )
        self.assertIn(
            '<div class="sub-title">RESPONSABILIDADES DA EMPRESA:</div>É obrigação do empregador',
            template,
        )
        self.assertIn(
            'identificação, controle e monitoramento dos mesmos.<div class="sub-title">IDENTIFICAÇÃO DOS FATORES PSICOSSOCIAIS:</div><div class="doc-p">Identificar os fatores de riscos psicossociais',
            template,
        )
        for trecho in (
            'DOS FATORES PSICOSSOCIAIS NO TRABALHO:</div>Podem ser utilizados',
            '</div><div class="doc-p pgr18-gap-before">Aplicação de instrumentos de avaliação psicossocial:',
            '</div><div class="doc-p pgr18-gap-before">Análise de dados e indicadores de saúde:',
            'estabelecer ações baseada em dados.</div>\n<div class="sub-title">QUAL A IMPORTÂNCIA DO ENVOLVIMENTO DOS TRABALHADORES NA IDENTIFICAÇÃO DOS RISCOS?</div>Envolver os trabalhadores',
        ):
            self.assertIn(trecho, template)
        # Nos subtítulos indicados, só a margem define a linha antes/depois.
        for antes, titulo, depois in (
            ('ambientes anteriores.', 'CONCEITOS DA ORGANIZAÇÃO INTERNACIONAL DO TRABALHO (OIT, 1984)', 'O dano a integridade'),
            ('ao adoecimento em si.', 'IMPORTÂNCIA E O FORTALECIMENTO DA CULTURA ORGANIZACIONAL:', 'A gestão dos riscos psicossociais'),
            ('reconhecimento das conquistas dos colaboradores.', 'O QUE SÃO RISCOS PSICOSSOCIAIS NO TRABALHO:', 'Os riscos psicossociais são aqueles fatores'),
        ):
            self.assertIn(antes + '<div class="sub-title">' + titulo + '</div>' + depois, template)
        # subtítulo seguinte ao item 16: texto a uma linha do subtítulo (a margem de
        # 1,32em do .sub-title, sem a quebra de linha extra do template)
        self.assertIn(
            '<div class="sub-title">FATORES DE RISCO PSICOSSOCIAL NO TRABALHO – POSITIVOS E NEGATIVOS</div>A interação de elementos',
            template,
        )
        self.assertRegex(
            template,
            r'obras\.<b class="pgr18-section-title pgr18-item6-title">6\. CONSIDERAÇÕES PRELIMINARES</b>Este PGR, sendo',
        )
        self.assertRegex(
            template,
            r'<b class="pgr18-section-title pgr18-item3-title">3\. OBJETIVO</b>\n\n<div class="doc-p">O Programa de Gerenciamento de Riscos',
        )
        self.assertIn('</b>, através de ações', template)
        self.assertIn(
            'do trabalho.<br>Atender às exigências contidas na NR-1, bem como os procedimentos da Contratante.</div>',
            template,
        )

    def test_index_local_references_exist(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        references = re.findall(r'''(?:src|href)=["']([^"']+)["']''', html)
        missing = []
        for reference in references:
            parsed = urlsplit(reference)
            if parsed.scheme or parsed.netloc or not parsed.path:
                continue
            target = ROOT / parsed.path
            if not target.is_file():
                missing.append(reference)
        self.assertEqual(missing, [], f"Referências locais inexistentes: {missing}")


if __name__ == "__main__":
    unittest.main()
