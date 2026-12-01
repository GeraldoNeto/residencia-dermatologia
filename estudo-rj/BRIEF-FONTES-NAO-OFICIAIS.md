# Brief: provas anteriores em fontes não oficiais (01/12/2026)

A busca oficial (sites das instituições, SBD-RJ, Internet Archive) não achou nenhum caderno de prova das cinco especializações em Dermatologia do RJ. Os achados estão em `estudo-rj/coleta.json` e `estudo-rj/editais/<inst>.json`. Agora a busca vai a fontes não oficiais. Siga também `estudo-rj/BRIEF-PROVAS.md` (formato dos arquivos, tabela de assuntos, conversão para Markdown).

## Onde procurar (amplie à vontade)
- **Sites de concursos e provas:** PCI Concursos, Qconcursos, Questões Estratégicas, Gran Questões, Tec Concursos, "provas de residência" (provasderesidencia, residenciamedica.net etc.).
- **Plataformas de questões de medicina:** MedCof, Medway, Estratégia MED, Sanar, Aristo, MedCel, Hardwork, Eu Médico Residente, JJ Medicina, Medgrupo, Afya.
- **Cursinhos e professores que preparam para pós em Dermatologia no RJ:** IPM Educação, cursos "pós dermato", "Dermato RJ", perfis e sites de dermatologistas que dão aula para essas provas (às vezes publicam "prova comentada", "questões da prova de 20xx", "correção").
- **Repositórios de documentos:** Passei Direto, Studocu, Scribd, Docero, Doceru, xDocs, PDF Coffee, Academia.edu, Issuu, SlideShare, Yumpu, Google Drive/Docs públicos (busca `site:drive.google.com`, `site:docs.google.com`), Dropbox/OneDrive públicos.
- **Fóruns e comunidades:** Reddit (r/medicina, r/residenciamedica, r/brasil), Brainly, Quora, fóruns de estudantes, blogs, Medium, Tumblr; páginas abertas de grupos.
- **Vídeos:** YouTube ("correção prova pós dermato Azulay/UERJ/Policlínica/HCE/Carlos Chagas"); a descrição ou o vídeo às vezes trazem as questões. Registre o link; não transcreva vídeo inteiro.
- **Buscadores:** combine nome da instituição, "pós-graduação em dermatologia", "prova", "questões", "gabarito", ano, "PDF"; use também os nomes antigos (Faculdade de Medicina de Petrópolis/FMP no HCE; PUC-Rio no Azulay; Instituto Carlos Chagas/ICC no HCAP; "Prof. Omar Lupi" na Policlínica).

## Regras
- **Nada pago, nada com login.** Não crie conta, não faça login, não pague, não use material de cursinho vazado ou atrás de paywall, não contorne bloqueio ou CAPTCHA. Grupo fechado (Facebook, Telegram, WhatsApp, Instagram privado): só registre que existe e onde, para a usuária pedir.
- **Só documentos e páginas.** Baixe apenas PDF, DOCX, imagem ou texto. Nunca execute nada baixado. Cada download vai para `estudo-rj/provas/<inst>/<ano>/original/` com o nome indicando a fonte.
- **Autenticidade:**
  - Toda prova achada fora do site oficial recebe `"selo": "secundaria"`. Grave `fonte_prova` (endereço exato) e `onde_achou` (nome do site).
  - Se a instituição tem gabarito oficial daquele ano, compare as letras. Gabaritos oficiais: UERJ 2021, 2024, 2025 e 2026; Azulay 2021, 2022, 2024, 2025 e 2026. Estão em `estudo-rj/classificacao/<inst>-<ano>.json` e `estudo-rj/provas/azulay/<ano>/gabarito.md`.
  - Grave `"conferencia_gabarito": {"iguais": n, "diferentes": n, "total": n}`. Com 90 % ou mais de letras iguais, a prova é dada como autêntica (`"autenticidade": "confere com o gabarito oficial"`). Abaixo disso, registre a divergência e não classifique.
  - Sem gabarito oficial: `"autenticidade": "não conferida"`.
  - O Azulay afirma que não reconhece provas antigas como autênticas, então cópia do Azulay sem conferência de gabarito fica com esse aviso.
- **Questões soltas valem.** Se não achar a prova inteira, mas achar questões identificadas como "Pós Dermato <instituição> <ano>" num site de questões, grave-as em `estudo-rj/classificacao/<inst>-<ano>.json`, com `"parcial": true` e a fonte de cada questão (`fonte_questao`). Use a mesma tabela de assuntos.
- **Arquivo que já existe.** UERJ e Azulay já têm `classificacao/<inst>-<ano>.json` só com o gabarito. Se achar a prova desse ano, complete o mesmo arquivo: preencha disciplina, assunto, subassunto, nível e imagem de cada questão, mude `prova_disponivel` para `true` e acrescente `fonte_prova`, `selo` e a conferência. Mantenha o gabarito oficial.
- **Privacidade.** Nunca grave nome de candidato.
- **Honestidade.** Não invente questão, ano ou fonte. Se não achar, diga onde procurou.

## Relatório final (sua resposta)
- **Por instituição e ano:** o que achou, onde, se é a prova inteira ou só questões soltas, e o resultado da conferência com o gabarito.
- **Fontes fechadas:** grupos e comunidades que exigem login, com nome e endereço, para a usuária pedir.
- **Fontes que não deram nada:** lista curta.
