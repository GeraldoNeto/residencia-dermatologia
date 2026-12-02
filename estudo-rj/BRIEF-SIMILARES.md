# Brief: provas parecidas para a preparação em Dermatologia (02/12/2026)

## Contexto
A candidata vai prestar as cinco especializações (pós-graduação credenciada pela SBD) em Dermatologia do RJ: UERJ (06/01/2027), HCAP/Instituto Carlos Chagas (11/01), Azulay/Santa Casa (15/01), Policlínica Geral do RJ (29/01) e HCE/UNIFASE (02/02). Essas são as **provas de referência**. Nenhuma delas publica caderno de questões (três buscas confirmaram). A única prova inteira de uma seleção parecida é a **UFF 2026** (50 questões, só Dermatologia).

Leia antes de começar:
- `estudo-rj/perfil-referencia.json`: formato de cada prova de referência, a banca, os temas dos editais, as 50 questões da UFF 2026 classificadas e os relatos de aprovadas.
- `estudo-rj/BRIEF-PROVAS.md`: tabela fixa de disciplinas e assuntos. Use **exatamente** esses nomes.

O objetivo agora é achar **outras provas, com caderno e gabarito públicos**, que treinem o mesmo conteúdo, e medir o que elas cobram em Dermatologia.

## O que gravar para cada prova encontrada
Um arquivo `estudo-rj/similares/<frente>-<instituicao>-<ano>.json` (crie a pasta), assim:

```json
{
  "id": "pos-ufmg-2025",
  "frente": "pos",
  "instituicao": "Nome oficial",
  "uf": "MG",
  "banca": "quem elaborou e aplicou a prova (ex.: COPEVE, VUNESP, FGV, banca própria do serviço)",
  "ano": 2025,
  "tipo": "pos-dermatologia | ted-sbd | residencia-acesso-direto | outra",
  "especialidade": "Dermatologia (pós credenciada SBD) | Acesso direto | Título de especialista",
  "total_questoes": 100,
  "fonte_prova": "endereço direto do PDF",
  "fonte_gabarito": "endereço direto do PDF",
  "gabarito_tipo": "definitivo | preliminar | sem indicação",
  "gabarito_definitivo_url": null,
  "selo": "oficial | secundaria",
  "onde_achou": "site",
  "conferencia_gabarito": null,
  "arquivos_locais": ["estudo-rj/provas-similares/<id>/..."],
  "questoes_derm": [
    {"n": 12, "assunto": "Hanseníase", "subassunto": "Reação tipo 2: tratamento", "cobranca": "conduta", "imagem": false, "nivel": "medio", "gabarito": "C", "anulada": false}
  ],
  "outras_disciplinas": {"Clínica Médica": 40, "Pediatria": 20},
  "estilo": "2 a 4 frases suas: como a banca pergunta (caso clínico longo x pergunta direta, uso de imagem, epônimos, pegadinhas, número de alternativas, se cobra detalhe de livro-texto ou raciocínio clínico)",
  "obs": null
}
```

- `cobranca`: uma de `diagnostico`, `diagnostico-diferencial`, `conduta-tratamento`, `farmacologia`, `fisiopatologia-imunologia`, `histopatologia`, `semiologia-epônimo`, `epidemiologia`, `exame-complementar`, `procedimento-cirurgia`.
- `nivel`: `facil` (memorização direta), `medio`, `dificil` (detalhe pouco usual ou raciocínio em 2+ passos).
- **Questões de Dermatologia** são as que exigem conhecimento dermatológico de fato, mesmo dentro de Clínica Médica, Pediatria ou Infectologia: hanseníase, farmacodermia grave, lesão de pele de lúpus, sífilis secundária, escabiose, micose, câncer de pele, dermatite atópica etc. Uma questão de sepse que só cita "rash" não conta. Na dúvida, inclua com `obs`.
- **Questões do mesmo conhecimento da UFF 2026:** se uma questão cobra o mesmo ponto que alguma das 50 da UFF (veja `questoes_classificadas` no perfil), anote `"igual_uff": <número da questão UFF>`.
- Copie o enunciado só como **resumo seu de até 15 palavras** no `subassunto`; nunca o texto da questão.
- Baixe a prova e o gabarito para `estudo-rj/provas-similares/<id>/` (só PDF, DOC/DOCX, imagem ou HTML; nunca execute nada; não baixe .zip, .rar ou .exe).

## Regras
- Use WebSearch, WebFetch e curl. **Não use** o Chrome do usuário (`mcp__claude-in-chrome__*`, `mcp__Control_Chrome__*`, `mcp__computer-use__*`). Se precisar de navegador, só o embutido (`mcp__Claude_Browser__*`), numa aba sua (`tabs_create`), passando `tabId`, e feche no fim.
- Sem login, sem cadastro, sem pagamento, sem contornar CAPTCHA ou bloqueio. Não preencha formulário com dado pessoal.
- **Gabarito:** diga sempre se é preliminar ou definitivo. Se achar os dois, guarde os dois e use o definitivo. Se o definitivo anulou ou trocou alguma questão de Dermatologia, registre.
- **Nunca grave nome de candidato.**
- **Nunca invente** prova, ano, questão, gabarito, link ou percentual. Não calcule "similaridade": quem calcula sou eu, depois, a partir das classificações. Seu trabalho é achar, baixar, conferir e classificar.
- Não mexa fora de `estudo-rj/similares/` e `estudo-rj/provas-similares/`, não faça commit nem push, não atualize o cofre Obsidian.
- Priorize qualidade: uma prova bem classificada vale mais que cinco só listadas. Se o tempo não der para classificar todas, liste as restantes no relatório com os links.

## Relatório final (sua resposta)
1. Tabela: instituição, banca, ano, tipo, total de questões, questões de Dermatologia, link da prova, link do gabarito (preliminar/definitivo), arquivo JSON.
2. Perfil de cada banca encontrada: como cobra Dermatologia, nível, padrões que se repetem entre anos ou entre instituições da mesma banca.
3. Temas de Dermatologia que mais apareceram na sua frente, com contagem real.
4. Provas listadas e não classificadas, com links. Fontes fechadas ou pagas (nome e endereço). O que não deu nada.
