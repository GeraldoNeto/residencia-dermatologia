# Brief: provas anteriores das especializações em Dermatologia do RJ (01/12/2026)

Objetivo: juntar as provas de seleção dos últimos anos (ideal 2021–2026, ou o maior período disponível), convertê-las para Markdown e classificar cada questão com a MESMA tabela de assuntos abaixo, para que os resultados das 5 instituições possam ser somados.

## Regras
- Fonte: prefira a oficial (site da instituição, da banca, da SBD-RJ). Repositório de cursinho ou site de provas só se não houver oficial, e então marque `"selo": "secundaria"` e diga onde achou. Nunca invente questão, gabarito ou ano. Sem prova encontrada = registre a lacuna e siga.
- Gabarito: use o oficial (definitivo, após recursos, se houver). Questão anulada: `"anulada": true`. Sem gabarito: `"gabarito": null`.
- Nunca grave nome de candidato (listas de resultado trazem nomes: não copie).
- Downloads: cada arquivo baixado vai para `estudo-rj/provas/<inst>/<ano>/original/` (crie as pastas). Não execute nada baixado.
- Conversão: `estudo-rj/provas/<inst>/<ano>/prova.md` com enunciado e alternativas completos, na ordem, com a letra do gabarito ao fim de cada questão (`**Gabarito: C**`). Imagem relevante (foto clínica, ECG, tabela): descreva em uma linha entre colchetes `[Imagem: ...]` e, se der, extraia o arquivo para a mesma pasta e referencie. Use a skill `docling` ou `anthropic-skills:pdf` para converter PDF/DOCX.
- Edital do conteúdo programático: se o edital (atual ou antigo) listar temas/bibliografia, grave em `estudo-rj/editais/<inst>.json` como `{"inst","fonte","ano_edital","disciplinas":[{"nome","temas":[...],"bibliografia":[...]}],"formato_por_ano":[{"ano","questoes","por_disciplina":{"Clínica Médica":n,"Dermatologia":n,"Inglês":n},"duracao","observacao"}]}`.

## Saída da classificação: `estudo-rj/classificacao/<inst>-<ano>.json`
```json
{"inst": "uerj", "ano": 2026, "ingresso": 2026, "fonte_prova": "url", "fonte_gabarito": "url", "selo": "oficial",
 "total": 50, "por_disciplina": {"Clínica Médica": 35, "Dermatologia": 15},
 "questoes": [{"n": 1, "disciplina": "Clínica Médica", "assunto": "Cardiologia", "subassunto": "Insuficiência cardíaca: tratamento", "gabarito": "C", "anulada": false, "imagem": false, "nivel": "medio"}]}
```
- `ano` = ano em que a prova foi aplicada; `ingresso` = ano de entrada da turma.
- `nivel`: "facil" | "medio" | "dificil" (sua avaliação: memorização direta = fácil; raciocínio clínico com 2+ passos ou detalhe pouco usual = difícil).
- `subassunto`: frase curta e padronizada (o tema, não a pergunta), ex.: "Pênfigo vulgar: diagnóstico", "Hanseníase: classificação operacional".

## Tabela de assuntos (use exatamente estes nomes de disciplina e assunto)
**Clínica Médica:** Cardiologia · Pneumologia · Gastroenterologia e Hepatologia · Nefrologia e Distúrbios hidroeletrolíticos · Endocrinologia e Metabologia · Reumatologia · Hematologia · Infectologia · Neurologia · Emergência e Terapia intensiva · Oncologia clínica · Geriatria · Psiquiatria · Farmacologia e Outros
**Dermatologia:** Semiologia e Lesões elementares · Dermatopatologia e Exames complementares · Eczemas e Dermatites · Psoríase e Erupções eritematoescamosas · Acne, Rosácea e Anexos glandulares · Cabelos e Unhas · Discromias · Urticária, Reações a drogas e Farmacodermias · Doenças bolhosas autoimunes · Colagenoses e Vasculites cutâneas · Infecções bacterianas · Micoses superficiais e profundas · Hanseníase · Leishmaniose e Doenças tropicais · Infecções virais e IST · Dermatozoonoses · Tumores benignos e Lesões pré-malignas · Câncer de pele não melanoma · Melanoma · Linfomas cutâneos e Outros tumores malignos · Genodermatoses e Dermatologia pediátrica · Manifestações cutâneas de doenças sistêmicas · Terapêutica dermatológica e Cirurgia · Fotobiologia e Cosmiatria
**Inglês:** Compreensão de texto
**Outras:** se a prova cobrar outra área (ex.: Cirurgia, Pediatria), use o nome da grande área como disciplina e o tema como assunto.

## Relatório final (sua resposta)
Por ano: achou ou não, fonte e selo, nº de questões, gabarito oficial sim/não, anuladas. Mudanças de formato ao longo dos anos. Lacunas. Não resuma as questões em texto corrido.
