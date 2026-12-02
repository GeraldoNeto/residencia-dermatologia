// Compara as provas parecidas (estudo-rj/similares/*.json) com as provas de referência e gera:
//   estudo-rj/similares-dados.json   dados para a página (sem texto de questão)
//   estudo-rj/provas-parecidas.md    tabela comparativa, ranking, temas por categoria e perfil das bancas
// Uso: node estudo-rj/similares.js
// Toda medida sai do que foi classificado; nada é estimado.
const fs = require('fs'), path = require('path');
const R = (...p) => path.join(__dirname, ...p);
const ler = f => JSON.parse(fs.readFileSync(f, 'utf8'));

const ref = ler(R('perfil-referencia.json'));
const DIR = process.env.SIMILARES || R('similares');
const provas = fs.existsSync(DIR) ? fs.readdirSync(DIR).filter(f => f.endsWith('.json')).map(f => ({arquivo: f, ...ler(path.join(DIR, f))})) : [];

// ---------- categorias pedidas pela usuária, a partir da tabela de assuntos ----------
const CATEG = {
  'Dermatologia clínica e doenças inflamatórias': ['Eczemas e Dermatites', 'Psoríase e Erupções eritematoescamosas', 'Acne, Rosácea e Anexos glandulares', 'Urticária, Reações a drogas e Farmacodermias', 'Discromias'],
  'Dermatologia infecciosa e parasitária': ['Infecções bacterianas', 'Micoses superficiais e profundas', 'Leishmaniose e Doenças tropicais', 'Infecções virais e IST', 'Dermatozoonoses'],
  'Hanseníase e doenças granulomatosas': ['Hanseníase'],
  'Dermatoses autoimunes e bolhosas': ['Doenças bolhosas autoimunes', 'Colagenoses e Vasculites cutâneas'],
  'Tumores cutâneos e câncer de pele': ['Tumores benignos e Lesões pré-malignas', 'Câncer de pele não melanoma', 'Melanoma', 'Linfomas cutâneos e Outros tumores malignos'],
  'Dermatologia pediátrica e genodermatoses': ['Genodermatoses e Dermatologia pediátrica'],
  'Doenças dos cabelos e unhas': ['Cabelos e Unhas'],
  'Manifestações cutâneas de doenças sistêmicas': ['Manifestações cutâneas de doenças sistêmicas'],
  'Dermatopatologia e exames complementares': ['Dermatopatologia e Exames complementares'],
  'Semiologia e lesões elementares': ['Semiologia e Lesões elementares'],
  'Terapêutica, cirurgia e procedimentos': ['Terapêutica dermatológica e Cirurgia'],
  'Fotobiologia e cosmiatria': ['Fotobiologia e Cosmiatria'],
};
const catDe = {}; for (const [c, l] of Object.entries(CATEG)) for (const a of l) catDe[a] = c;
const ASSUNTOS_DERM = Object.values(CATEG).flat();
const COBRANCA = {'diagnostico': 'Diagnóstico', 'diagnostico-diferencial': 'Diagnóstico diferencial', 'conduta-tratamento': 'Conduta e tratamento', 'farmacologia': 'Farmacologia',
  'fisiopatologia-imunologia': 'Fisiopatologia e imunologia', 'histopatologia': 'Histopatologia', 'semiologia-epônimo': 'Semiologia e epônimos', 'epidemiologia': 'Epidemiologia',
  'exame-complementar': 'Exame complementar', 'procedimento-cirurgia': 'Procedimento e cirurgia'};

// ---------- referência ----------
const uffDist = ref.uff_2026.distribuicao_assuntos; // assunto -> nº de questões (50)
// temas de Dermatologia listados nos editais das provas de referência que cobram Dermatologia
const editaisDerm = Object.entries(ref.temas_do_edital).filter(([k, l]) => !k.startsWith('_') && Array.isArray(l) && l.some(a => ASSUNTOS_DERM.includes(a)));
const noEdital = a => editaisDerm.filter(([, l]) => l.includes(a)).length; // em quantos editais o assunto aparece

const vet = dist => ASSUNTOS_DERM.map(a => dist[a] || 0);
const cos = (u, v) => { let d = 0, nu = 0, nv = 0; u.forEach((x, i) => { d += x * v[i]; nu += x * x; nv += v[i] * v[i]; }); return nu && nv ? d / Math.sqrt(nu * nv) : 0; };
const vUff = vet(uffDist);

// nome curto para tabelas (o nome oficial completo fica no JSON de cada prova)
const CURTO = {'pos-uepa': 'UEPA, pós em Dermatologia (Belém)', 'pos-unitau': 'UNITAU, aperfeiçoamento em Dermatologia (Taubaté)', 'pos-ceder': 'CEDER, pós em Dermatologia (Recife)',
  'bancas-uff-medico-dermatologia': 'UFF, concurso de médico dermatologista', 'ted-sbd': 'SBD, Título de Especialista (TED)', 'acesso-usprp': 'USP Ribeirão Preto, residência',
  'acesso-sesgo': 'SES-GO, residência', 'acesso-psupa': 'PSU-PA, residência', 'acesso-huem': 'HUEM Mackenzie, residência', 'bancas-uerj-prereq-cm': 'UERJ, pré-requisito de Clínica Médica',
  'acesso-psuba': 'PSU-BA, residência', 'bancas-ufrj': 'UFRJ, residência', 'acesso-unesp': 'Unesp Botucatu, residência', 'acesso-hcpa': 'HCPA, residência', 'acesso-fmusp': 'FMUSP, residência',
  'acesso-unicamp': 'UNICAMP, residência', 'acesso-pucsp': 'PUC-SP, residência', 'acesso-enare': 'ENARE, residência', 'bancas-uerj': 'UERJ, residência', 'acesso-ufcspa': 'UFCSPA/Santa Casa POA, residência',
  'acesso-sesrj': 'SES-RJ, residência', 'acesso-sussp': 'SUS-SP, residência', 'acesso-enamed': 'Enamed (INEP)', 'acesso-famema': 'FAMEMA, residência', 'acesso-uerj': 'UERJ, residência',
  'acesso-sirio': 'Sírio-Libanês, residência', 'acesso-psumg': 'PSU-MG, residência', 'acesso-unifesp': 'UNIFESP, residência', 'bancas-uff': 'UFF, residência', 'acesso-amp': 'AMP (Paraná), residência', 'acesso-suspe': 'SUS-PE, residência'};
const curto = (id, inst) => CURTO[String(id).replace(/-\d{4}$/, '')] || String(inst || id).split(/[:,(]/)[0].trim();
const TIPO_ROT = {'pos-dermatologia': 'Pós em Dermatologia (SBD)', 'concurso-dermatologia': 'Concurso para dermatologista', 'ted-sbd': 'Título de especialista (SBD)', 'residencia-acesso-direto': 'Residência, acesso direto', 'outra': 'Outra'};
const TIPO_ORD = {'pos-dermatologia': 3, 'concurso-dermatologia': 2, 'ted-sbd': 2, 'residencia-acesso-direto': 1, 'outra': 0};

// ---------- medidas por prova ----------
const linhas = [];
for (const p of provas) {
  const qs = (p.questoes_derm || []).filter(q => q && q.assunto && !q.anulada);
  const anuladas = (p.questoes_derm || []).filter(q => q && q.anulada).length;
  const dist = {}; for (const q of qs) dist[q.assunto] = (dist[q.assunto] || 0) + 1;
  const n = qs.length;
  // cobertura: fração das questões de Dermatologia cujo assunto está em pelo menos 3 dos editais de referência
  const cobertas = qs.filter(q => noEdital(q.assunto) >= Math.min(3, editaisDerm.length)).length;
  const semelUff = n >= 5 ? cos(vet(dist), vUff) : null; // com menos de 5 questões a comparação de distribuição não diz nada
  const iguais = qs.filter(q => q.igual_uff != null).length;
  const cobr = {}; for (const q of qs) if (q.cobranca) cobr[q.cobranca] = (cobr[q.cobranca] || 0) + 1;
  const niv = {}; for (const q of qs) if (q.nivel) niv[q.nivel] = (niv[q.nivel] || 0) + 1;
  const definitivo = /definitivo/i.test(p.gabarito_tipo || '') || !!p.gabarito_definitivo_url;
  const idp = p.id || p.arquivo.replace('.json', '');
  linhas.push({id: idp, frente: p.frente, instituicao: curto(idp, p.instituicao), instituicao_oficial: p.instituicao, uf: curto(idp, p.instituicao).includes('(') ? null : (p.uf || null), banca: p.banca || null, ano: p.ano, tipo: p.tipo,
    total: p.total_questoes ?? null, n, anuladas, dist, cobertura: n ? cobertas / n : null, semelUff, iguais, cobr, niv,
    fonte_prova: p.fonte_prova || null, fonte_gabarito: p.gabarito_definitivo_url || p.fonte_gabarito || null, gabarito_preliminar: definitivo && p.gabarito_definitivo_url && p.fonte_gabarito && p.fonte_gabarito !== p.gabarito_definitivo_url ? p.fonte_gabarito : null,
    gabarito_tipo: definitivo ? 'definitivo' : (p.gabarito_definitivo_url || p.fonte_gabarito) ? (p.gabarito_tipo || 'sem indicação') : 'sem gabarito', selo: p.selo || null, estilo: p.estilo || null, obs: p.obs || null,
    temas: Object.entries(dist).sort((a, b) => b[1] - a[1]).map(([a, k]) => `${a} (${k})`)});
}

// ---------- ranking ----------
// Critérios, nesta ordem de importância (todos medidos):
// 1. tipo de prova (pós em Dermatologia > título de especialista > acesso direto): é o que mais define o estilo e o público;
// 2. semelhança da distribuição de assuntos com a UFF 2026 (cosseno, 0 a 1; só com 5+ questões);
// 3. cobertura dos temas dos editais de referência;
// 4. número de questões de Dermatologia (mais questões = mais treino);
// 5. atualidade (ano);
// 6. disponibilidade (caderno + gabarito definitivo).
// Pontuação = soma ponderada de cada critério normalizado de 0 a 1. Os pesos estão aqui, à vista.
const PESOS = {tipo: 0.30, semelhanca: 0.20, cobertura: 0.15, quantidade: 0.15, atualidade: 0.10, disponibilidade: 0.10};
const anoMax = Math.max(...linhas.map(l => l.ano || 0), 2026), anoMin = Math.min(...linhas.map(l => l.ano || anoMax), anoMax);
const nMax = Math.max(...linhas.map(l => l.n), 1);
for (const l of linhas) {
  const c = {
    // o crédito do tipo só vale inteiro com 10+ questões de Dermatologia: prova de pós com 2 questões não treina como pós
    tipo: (TIPO_ORD[l.tipo] ?? 0) / 3 * Math.min(1, l.n / 10),
    semelhanca: l.semelUff ?? 0,
    cobertura: l.cobertura ?? 0,
    quantidade: Math.log1p(l.n) / Math.log1p(nMax),
    atualidade: anoMax === anoMin ? 1 : ((l.ano || anoMin) - anoMin) / (anoMax - anoMin),
    disponibilidade: (l.fonte_prova ? 0.5 : 0) + (l.gabarito_tipo === 'definitivo' ? 0.5 : l.fonte_gabarito ? 0.3 : 0),
  };
  l.criterios = c;
  l.pontuacao = Object.entries(PESOS).reduce((t, [k, w]) => t + w * c[k], 0);
  // grau de semelhança: só com base no que foi medido
  l.grau = l.n < 3 ? 'pouca Dermatologia para comparar'
    : l.tipo === 'pos-dermatologia' && (l.semelUff ?? 0) >= 0.6 ? 'alta'
    : (l.tipo === 'pos-dermatologia' || l.tipo === 'ted-sbd' || l.tipo === 'concurso-dermatologia') && (l.semelUff ?? 0) >= 0.4 ? 'média'
    : l.tipo === 'residencia-acesso-direto' && l.n >= 5 && (l.cobertura ?? 0) >= 0.7 ? 'média'
    : 'baixa';
}
linhas.sort((a, b) => b.pontuacao - a.pontuacao);
// provas sem nenhuma questão de Dermatologia ficam fora do ranking (listadas à parte)
const semDerm = linhas.filter(l => l.n === 0); for (const l of semDerm) linhas.splice(linhas.indexOf(l), 1);

// ---------- temas de todas as provas parecidas ----------
const porAssunto = {}, porCateg = {}, porCobr = {}, subs = {};
for (const l of linhas) for (const [a, k] of Object.entries(l.dist)) {
  porAssunto[a] = porAssunto[a] || {n: 0, provas: new Set(), tipos: new Set()};
  porAssunto[a].n += k; porAssunto[a].provas.add(l.id); porAssunto[a].tipos.add(l.tipo);
  const c = catDe[a] || 'Outros'; porCateg[c] = (porCateg[c] || 0) + k;
}
for (const p of provas) for (const q of (p.questoes_derm || [])) {
  if (!q || !q.assunto || q.anulada) continue;
  if (q.cobranca) porCobr[q.cobranca] = (porCobr[q.cobranca] || 0) + 1;
  if (q.subassunto) { const k = q.assunto + ' | ' + q.subassunto.replace(/:.*$/, '').trim(); (subs[k] ||= {n: 0, provas: new Set()}); subs[k].n++; subs[k].provas.add(p.id); }
}
const totQ = linhas.reduce((t, l) => t + l.n, 0);
// assuntos que se repetem em provas de tipos diferentes (todas as bancas acham importantes)
const transversais = Object.entries(porAssunto).filter(([, v]) => v.tipos.size >= 2 && v.provas.size >= 3).sort((a, b) => b[1].provas.size - a[1].provas.size || b[1].n - a[1].n);
// subtemas que se repetem em 3 ou mais provas
const subsRep = Object.entries(subs).filter(([, v]) => v.provas.size >= 3).sort((a, b) => b[1].provas.size - a[1].provas.size || b[1].n - a[1].n);
// assuntos que caem nas parecidas mas que a UFF 2026 não cobrou (podem passar despercebidos)
const despercebidos = Object.entries(porAssunto).filter(([a, v]) => !uffDist[a] && v.provas.size >= 2).sort((a, b) => b[1].n - a[1].n);

// ---------- saída para a página ----------
const pct = (x, d = 0) => x == null ? '—' : (100 * x).toFixed(d).replace('.', ',') + ' %';
const dados = {
  gerado_em: new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10),
  pesos: PESOS, total_provas: linhas.length, total_questoes: totQ,
  sem_derm: semDerm.map(l => ({id: l.id, instituicao: l.instituicao, ano: l.ano, tipo_rot: TIPO_ROT[l.tipo] || l.tipo, total: l.total, fonte_prova: l.fonte_prova, fonte_gabarito: l.fonte_gabarito, obs: l.obs})),
  provas: linhas.map(l => ({id: l.id, instituicao: l.instituicao, uf: l.uf, banca: l.banca, ano: l.ano, tipo: l.tipo, tipo_rot: TIPO_ROT[l.tipo] || l.tipo, total: l.total, n: l.n, anuladas: l.anuladas,
    temas: l.temas.slice(0, 6), semelUff: l.semelUff == null ? null : +l.semelUff.toFixed(2), cobertura: l.cobertura == null ? null : +l.cobertura.toFixed(2), iguais: l.iguais, grau: l.grau,
    pontuacao: +l.pontuacao.toFixed(3), fonte_prova: l.fonte_prova, fonte_gabarito: l.fonte_gabarito, gabarito_preliminar: l.gabarito_preliminar, gabarito_tipo: l.gabarito_tipo, selo: l.selo, estilo: l.estilo})),
  categorias: Object.entries(porCateg).sort((a, b) => b[1] - a[1]).map(([c, n]) => ({categoria: c, n, pct: totQ ? +(n / totQ).toFixed(3) : 0})),
  assuntos: Object.entries(porAssunto).sort((a, b) => b[1].n - a[1].n).map(([a, v]) => ({assunto: a, categoria: catDe[a] || 'Outros', n: v.n, provas: v.provas.size, na_uff: uffDist[a] || 0})),
  cobranca: Object.entries(porCobr).sort((a, b) => b[1] - a[1]).map(([c, n]) => ({cobranca: COBRANCA[c] || c, n})),
  subtemas_repetidos: subsRep.slice(0, 30).map(([k, v]) => ({tema: k, n: v.n, provas: v.provas.size})),
  transversais: transversais.slice(0, 15).map(([a, v]) => ({assunto: a, provas: v.provas.size, n: v.n})),
  bancas: fs.existsSync(R('bancas-perfil.json')) ? ler(R('bancas-perfil.json')).bancas : [],
  despercebidos: despercebidos.slice(0, 10).map(([a, v]) => ({assunto: a, provas: v.provas.size, n: v.n})),
};
fs.writeFileSync(R('similares-dados.json'), JSON.stringify(dados, null, 1));

// ---------- relatório ----------
let md = `# Provas parecidas para a preparação em Dermatologia\n\nGerado em ${dados.gerado_em}. ${linhas.length} provas com questões de Dermatologia classificadas, ${totQ} questões de Dermatologia válidas (anuladas fora).\n\n`;
md += `**Provas de referência:** as cinco especializações em Dermatologia do RJ (UERJ, HCAP, Azulay, Policlínica, HCE), que não publicam caderno, e a UFF 2026, única prova parecida com caderno. A comparação usa a distribuição de assuntos da UFF 2026 e os temas dos editais de referência.\n\n`;
md += `## Tabela comparativa\n\n| # | Instituição | Banca | Ano | Tipo | Questões de Dermatologia | Principais assuntos | Semelhança com a UFF 2026 | Cobertura dos editais | Grau | Prova | Gabarito |\n|---|---|---|---|---|---|---|---|---|---|---|---|\n`;
linhas.forEach((l, i) => md += `| ${i + 1} | ${l.instituicao}${l.uf ? ' (' + l.uf + ')' : ''} | ${l.banca || '—'} | ${l.ano} | ${TIPO_ROT[l.tipo] || l.tipo} | ${l.n}${l.total ? ' de ' + l.total : ''}${l.anuladas ? ` (+${l.anuladas} anulada${l.anuladas > 1 ? 's' : ''})` : ''} | ${l.temas.slice(0, 4).join('; ') || '—'} | ${l.semelUff == null ? '—' : l.semelUff.toFixed(2).replace('.', ',')} | ${pct(l.cobertura)} | ${l.grau} | ${l.fonte_prova ? `[PDF](${l.fonte_prova})` : '—'}${l.selo === 'secundaria' ? ' (não oficial)' : ''} | ${l.fonte_gabarito ? `[${l.gabarito_tipo}](${l.fonte_gabarito})` : '—'}${l.gabarito_preliminar ? ` · [preliminar](${l.gabarito_preliminar})` : ''} |\n`);
md += `\n**Como ler:** "Semelhança com a UFF 2026" é o cosseno entre a distribuição de assuntos de Dermatologia da prova e a da UFF 2026 (1 = mesma proporção de assuntos; só calculada com 5 ou mais questões). "Cobertura dos editais" é a fração das questões de Dermatologia cujo assunto aparece em pelo menos 3 dos ${editaisDerm.length} editais de referência que cobram Dermatologia. O grau é: alta = pós em Dermatologia com semelhança ≥ 0,6; média = pós ou título com semelhança ≥ 0,4, ou acesso direto com 5+ questões e cobertura ≥ 70 %; baixa = o resto.\n`;
md += `\n## Ranking para complementar a preparação\n\nPontuação = ${Object.entries(PESOS).map(([k, w]) => `${w.toFixed(2).replace('.', ',')} × ${k}`).join(' + ')}, cada critério de 0 a 1: tipo, proporcional ao número de questões de Dermatologia até 10 (pós 1, título de especialista ou concurso para dermatologista 0,67, acesso direto 0,33, outras 0), semelhança com a UFF, cobertura dos editais, quantidade de questões de Dermatologia (escala logarítmica), atualidade e disponibilidade (caderno + gabarito definitivo).\n\n`;
linhas.slice(0, 15).forEach((l, i) => md += `${i + 1}. **${l.instituicao} ${l.ano}** (${TIPO_ROT[l.tipo] || l.tipo}, pontuação ${l.pontuacao.toFixed(2).replace('.', ',')}): ${l.n} questões de Dermatologia; ${l.semelUff == null ? 'poucas questões para comparar a distribuição' : 'semelhança ' + l.semelUff.toFixed(2).replace('.', ',')}; cobertura ${pct(l.cobertura)}${l.iguais ? `; ${l.iguais} questões cobram o mesmo ponto de uma questão da UFF 2026` : ''}.${l.estilo ? ' ' + l.estilo : ''}\n`);
md += `\n## Temas por categoria (todas as provas parecidas)\n\n| Categoria | Questões | % |\n|---|---|---|\n${dados.categorias.map(c => `| ${c.categoria} | ${c.n} | ${pct(c.pct, 1)} |`).join('\n')}\n`;
md += `\n## Assuntos\n\n| Assunto | Categoria | Questões | Em quantas provas | Na UFF 2026 |\n|---|---|---|---|---|\n${dados.assuntos.map(a => `| ${a.assunto} | ${a.categoria} | ${a.n} | ${a.provas} | ${a.na_uff} |`).join('\n')}\n`;
if (dados.cobranca.length) md += `\n## Tipo de cobrança\n\n| Cobrança | Questões |\n|---|---|\n${dados.cobranca.map(c => `| ${c.cobranca} | ${c.n} |`).join('\n')}\n`;
if (dados.subtemas_repetidos.length) md += `\n## Subtemas que se repetem em 3 ou mais provas\n\n${dados.subtemas_repetidos.map(s => `- ${s.tema}: ${s.n} questões em ${s.provas} provas`).join('\n')}\n`;
if (dados.transversais.length) md += `\n## Assuntos que todas as bancas cobram\n\nAparecem em provas de tipos diferentes (pós, título e acesso direto) e em 3 ou mais provas:\n\n${dados.transversais.map(t => `- ${t.assunto}: ${t.provas} provas, ${t.n} questões`).join('\n')}\n`;
if (dados.despercebidos.length) md += `\n## Assuntos que podem passar despercebidos\n\nCaem em 2 ou mais provas parecidas, mas não caíram na UFF 2026:\n\n${dados.despercebidos.map(t => `- ${t.assunto}: ${t.provas} provas, ${t.n} questões`).join('\n')}\n`;
if (dados.bancas.length) md += `
## Perfil das bancas

${dados.bancas.map(b => `### ${b.banca}${b.referencia ? ` (referência: ${b.referencia})` : ''}

- **Provas:** ${b.provas}
- **Estilo:** ${b.estilo}
- **Dermatologia:** ${b.dermatologia}
- **Repete padrões?** ${b.repete}
- **Para a preparação:** ${b.para_a_prova}
`).join('\n')}`;
if (semDerm.length) md += `
## Provas achadas sem questão de Dermatologia

Servem só para treinar Clínica Médica ou o formato: ${semDerm.map(l => `${l.instituicao} ${l.ano}${l.fonte_prova ? ` ([prova](${l.fonte_prova}))` : ' (só gabarito)'}`).join('; ')}.
`;
fs.writeFileSync(R('provas-parecidas.md'), md);
console.log(JSON.stringify({provas: linhas.length, questoes: totQ, top: linhas.slice(0, 5).map(l => `${l.id} ${l.pontuacao.toFixed(2)} ${l.grau}`)}));
