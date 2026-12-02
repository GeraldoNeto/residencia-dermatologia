# Brief: terceira busca (profunda) pelas provas das especializações em Dermatologia do RJ (01/12/2026)

Duas rodadas já foram feitas e **não acharam nenhum caderno de prova**. Leia antes, para não repetir:
- `estudo-rj/coleta.json` (resumo por instituição) e `estudo-rj/editais/<inst>.json` (campos de busca e lacunas);
- `estudo-rj/BRIEF-PROVAS.md` (formato dos arquivos, tabela de assuntos) e `estudo-rj/BRIEF-FONTES-NAO-OFICIAIS.md` (regras de autenticidade e de conferência com gabarito).

Esta rodada só vale se usar **ângulos que as outras não usaram**. Cada frente tem o seu; não refaça buscas genéricas no Google por "prova pós dermato X".

## Instituições (pasta/arquivo)
- `uerj`: Especialização em Dermatologia FCM/UERJ no HUPE (CEPUERJ S00302). 50 questões (35 Clínica Médica + 15 Dermatologia) desde 2021; antes, só Clínica Médica. Gabaritos oficiais: 2021, 2024, 2025, 2026.
- `hcap`: Pós em Dermatologia do Instituto Carlos Chagas (ICC) no Hospital Central Aristarcho Pessoa (Bombeiros). 55 questões.
- `azulay`: Instituto de Dermatologia Prof. Rubem David Azulay (IDPRDA), Santa Casa RJ. 25 Clínica Médica + 25 Dermatologia. Gabaritos oficiais: 2015 a 2022 e 2024 a 2026. Enunciado conhecido de 2 questões de 2015 em `estudo-rj/provas/azulay/2015/prova.md`.
- `pgrj`: Policlínica Geral do Rio de Janeiro (Prof. Omar Lupi). 5 Clínica Médica + 25 Dermatologia.
- `hce`: Hospital Central do Exército (FMP/UNIFASE). 30 Clínica Médica + 10 Inglês.
- Também valem, se aparecerem: `ufrj` (HUCFF) e `uff` (HUAP), que estão na lista da usuária.
- Não confundir com a **residência médica** das mesmas instituições (UERJ, HCE, HCAP, UFRJ, UFF): é outra prova.

## Regras (todas valem)
- **Sem login, sem conta, sem pagamento, sem contornar CAPTCHA ou bloqueio.** Não digite dado pessoal em formulário nenhum (nem e-mail para "baixar grátis"). Conteúdo atrás de login ou pago: só registre onde está.
- **Navegador:** use WebSearch, WebFetch e curl. **Não use** as ferramentas `mcp__claude-in-chrome__*`, `mcp__Control_Chrome__*` nem `mcp__computer-use__*` (é o Chrome pessoal do usuário, com contas logadas). Se precisar mesmo de um navegador, use só o embutido (`mcp__Claude_Browser__*`), numa aba nova sua (`tabs_create`), sempre passando o `tabId`, e feche-a no fim.
- **Downloads:** o usuário pediu para baixar o que for achado. Baixe só documentos (PDF, DOC/DOCX, imagem, texto, HTML). Cada um vai para `estudo-rj/provas/<inst>/<ano>/original/`, com a fonte no nome. Nunca execute nada baixado; não baixe .exe, .zip, .rar ou instalador.
- **Autenticidade:** tudo fora do site oficial é `"selo": "secundaria"`, com `fonte_prova` e `onde_achou`. Se houver gabarito oficial do ano, compare as letras e grave `conferencia_gabarito` (90 % ou mais iguais = `"confere com o gabarito oficial"`). Sem gabarito: `"não conferida"`.
- **Achou prova ou questões com enunciado?** Converta para `estudo-rj/provas/<inst>/<ano>/prova.md` e classifique em `estudo-rj/classificacao/<inst>-<ano>.json` conforme os outros dois briefs (questões soltas: `"parcial": true` e `fonte_questao`). Outras frentes rodam ao mesmo tempo: releia o arquivo antes de gravar e **junte, nunca sobrescreva**.
- **Temas lembrados:** se achar relato público dizendo o que caiu numa prova (post de aprovado, vídeo de correção, aula aberta de cursinho), não é prova, mas registre em `estudo-rj/temas-lembrados/<sua-frente>.json` como lista de `{"inst", "ano", "disciplina", "tema", "fonte", "tipo_fonte", "trecho"}` (trecho curto, até 15 palavras). Use `ano: null` se o relato não disser o ano.
- **Privacidade:** nunca grave nome de candidato. Perfil de curso ou professor pode.
- **Honestidade:** não invente questão, ano, fonte nem tema. Não achou = diga onde procurou.
- Não mexa fora de `estudo-rj/`, não faça commit nem push, não atualize o cofre Obsidian, não rode `analise.js`.

## Relatório final (sua resposta)
1. O que achou e baixou: instituição, ano, o que é (prova inteira, questões soltas, gabarito), fonte, caminho do arquivo, resultado da conferência.
2. Temas lembrados gravados: quantos, de que fontes.
3. Onde há material atrás de login ou pago (nome e endereço).
4. O que procurou e não deu nada (lista curta, só o que é novo nesta rodada).
