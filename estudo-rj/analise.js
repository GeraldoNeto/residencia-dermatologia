// Análise das provas anteriores das especializações em Dermatologia do RJ e geração do plano de estudo.
// Lê estudo-rj/classificacao/*.json e estudo-rj/editais/*.json (locais, fora do GitHub) e grava:
//   estudo-rj/dados-estudo.json            dados agregados (sem texto de questão) usados pela página
//   estudo-rj/relatorio-incidencia.md      análise estatística
//   estudo-rj/ranking-prioridades.md       ranking por disciplina e assunto
//   estudo-rj/cronograma.md                cronograma diário e semanal (35 h/semana, a partir de hoje)
//   estudo-rj/revisoes-e-simulados.md      plano de revisões e simulados
//   estudo.html                            página de acompanhamento (a partir de estudo-rj/estudo.template.html)
// Uso: node estudo-rj/analise.js [AAAA-MM-DD início] [horas por semana]
const fs = require('fs'), path = require('path');
const R = (...p) => path.join(__dirname, ...p);
const Plano = require('./plano.js');

// ---------- provas de 2027 (formato oficial dos editais, ver dados/brutos/pos-rj.json) ----------
// pontos = questões × peso de cada disciplina na prova objetiva de 2027
const PROVAS = [
  {inst: 'uerj', nome: 'UERJ', data: '2027-01-06', horario: '9h às 11h30', questoes: 50,
    pontos: {'Clínica Médica': 35, 'Dermatologia': 15}, composicao: '35 de Clínica Médica e 15 de Dermatologia',
    extra: 'Prova de inglês (compreensão de texto) eliminatória em 11/01, 9h às 10h', fonte: 'Edital CEPUERJ 2027'},
  {inst: 'hcap', nome: 'HCAP / Instituto Carlos Chagas', data: '2027-01-11', horario: '8h às 10h30', questoes: 55,
    pontos: null, composicao: '55 questões de Dermatologia, Clínica Médica, Pediatria, Cirurgia e Ginecologia e Obstetrícia, sem divisão publicada',
    extra: 'O edital não diz quantas questões de cada área', fonte: 'Edital ICC 49/2026'},
  {inst: 'azulay', nome: 'Azulay (Santa Casa)', data: '2027-01-15', horario: '8h às 10h30', questoes: 50,
    pontos: {'Clínica Médica': 50, 'Dermatologia': 25}, composicao: '25 de Clínica Médica (peso 2) e 25 de Dermatologia',
    extra: 'Clínica Médica vale peso 2', fonte: 'Edital IDPRDA 2027'},
  {inst: 'pgrj', nome: 'Policlínica Geral do RJ', data: '2027-01-29', horario: '9h às 12h', questoes: 30,
    pontos: {'Clínica Médica': 5, 'Dermatologia': 25}, composicao: '5 de Clínica Médica e 25 de Dermatologia', extra: null, fonte: 'Edital PGRJ 2027 (SBD-RJ)'},
  {inst: 'hce', nome: 'HCE / UNIFASE', data: '2027-02-02', horario: '10h às 12h', questoes: 40,
    pontos: {'Clínica Médica': 60, 'Inglês': 10}, composicao: '30 de Clínica Médica (2 pontos cada) e 10 de Inglês',
    extra: 'Clínica Médica vale 2 pontos por questão; nota de corte 50 de 70', fonte: 'Edital UNIFASE 2027'},
];

// ---------- tabela de assuntos (igual ao BRIEF-PROVAS.md) ----------
const TAB = {
  'Clínica Médica': ['Cardiologia', 'Pneumologia', 'Gastroenterologia e Hepatologia', 'Nefrologia e Distúrbios hidroeletrolíticos', 'Endocrinologia e Metabologia', 'Reumatologia', 'Hematologia', 'Infectologia', 'Neurologia', 'Emergência e Terapia intensiva', 'Oncologia clínica', 'Geriatria', 'Psiquiatria', 'Farmacologia e Outros'],
  'Dermatologia': ['Semiologia e Lesões elementares', 'Dermatopatologia e Exames complementares', 'Eczemas e Dermatites', 'Psoríase e Erupções eritematoescamosas', 'Acne, Rosácea e Anexos glandulares', 'Cabelos e Unhas', 'Discromias', 'Urticária, Reações a drogas e Farmacodermias', 'Doenças bolhosas autoimunes', 'Colagenoses e Vasculites cutâneas', 'Infecções bacterianas', 'Micoses superficiais e profundas', 'Hanseníase', 'Leishmaniose e Doenças tropicais', 'Infecções virais e IST', 'Dermatozoonoses', 'Tumores benignos e Lesões pré-malignas', 'Câncer de pele não melanoma', 'Melanoma', 'Linfomas cutâneos e Outros tumores malignos', 'Genodermatoses e Dermatologia pediátrica', 'Manifestações cutâneas de doenças sistêmicas', 'Terapêutica dermatológica e Cirurgia', 'Fotobiologia e Cosmiatria'],
  'Inglês': ['Compreensão de texto'],
};
const DISC = Object.keys(TAB);
const slug = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// ---------- leitura ----------
const lerDir = d => { const p = path.isAbsolute(d) ? d : R(d); return fs.existsSync(p) ? fs.readdirSync(p).filter(f => f.endsWith('.json')).map(f => ({f, j: JSON.parse(fs.readFileSync(path.join(p, f), 'utf8'))})) : []; };
// só entram provas com o texto das questões classificado (gabarito sem caderno não diz o assunto)
const lidas = lerDir(process.env.CLASSIF || 'classificacao').map(x => x.j);
const soGabarito = lidas.filter(j => Array.isArray(j.questoes) && j.questoes.length && !j.questoes.some(q => q.disciplina && q.assunto));
// Provas parecidas que entram no peso de Dermatologia (decisão do usuário em 02/12/2026): só as seleções de pós em
// Dermatologia e o concurso de dermatologista, com 10+ questões de Dermatologia. TED e acesso direto ficam só como treino.
const SIMIL = lerDir('similares').map(x => x.j);
const NOME_SIMIL = {'pos-uepa': 'UEPA (pós)', 'pos-unitau': 'UNITAU (pós)', 'bancas-uff-medico-dermatologia': 'UFF (concurso de dermatologista)'};
const similPeso = SIMIL.filter(j => ['pos-dermatologia', 'concurso-dermatologia'].includes(j.tipo) && (j.questoes_derm || []).filter(q => q && q.assunto && !q.anulada).length >= 10)
  .map(j => { const inst = String(j.id).replace(/-\d{4}$/, ''); return {inst, ano: j.ano, parecida_externa: true, nome: NOME_SIMIL[inst] || j.instituicao, fonte_prova: j.fonte_prova, fonte_gabarito: j.gabarito_definitivo_url || j.fonte_gabarito,
    selo: j.selo, por_disciplina: {'Dermatologia': (j.questoes_derm || []).length}, questoes: (j.questoes_derm || []).filter(q => q && q.assunto).map(q => ({...q, disciplina: 'Dermatologia'}))}; });
const classificadas = lidas.filter(j => Array.isArray(j.questoes) && j.questoes.some(q => q.disciplina && q.assunto)).map(j => ({...j, questoes: j.questoes.filter(q => q.disciplina && q.assunto)})).concat(similPeso);
// Por disciplina: com menos de MIN_QUESTOES questões com assunto, a contagem não mede incidência
// (2 questões dobrariam o peso de um assunto por acaso). Essas ficam registradas, mas fora do cálculo.
const MIN_QUESTOES = 15;
const nPorDisc = {};
for (const j of classificadas) for (const q of j.questoes) if (!q.anulada) nPorDisc[q.disciplina] = (nPorDisc[q.disciplina] || 0) + 1;
const discComDados = Object.keys(nPorDisc).filter(d => nPorDisc[d] >= MIN_QUESTOES);
const provasAnt = classificadas.map(j => ({...j, questoes: j.questoes.filter(q => discComDados.includes(q.disciplina))})).filter(j => j.questoes.length);
const poucas = classificadas.map(j => { const qs = j.questoes.filter(q => !discComDados.includes(q.disciplina)); return {inst: j.inst, ano: j.ano, n: qs.length, assuntos: qs.map(q => q.assunto)}; }).filter(x => x.n);
// Prova de instituição que não está entre as provas com data marcada (UFF, UFRJ) é "prova parecida":
// conta pela metade na distribuição dos assuntos, porque é outra banca.
const INST_ALVO = new Set(PROVAS.map(p => p.inst));
const PESO_PARECIDA = 0.5;
const NOME_EXTRA = {uff: 'UFF (HUAP)', ufrj: 'UFRJ (HUCFF)', ...NOME_SIMIL};
const editais = Object.fromEntries(lerDir('editais').map(x => [x.j.inst || x.f.replace('.json', ''), x.j]));
// relatos públicos do que caiu (aprovadas, aulas abertas): não são prova e não entram no peso
const temas = lerDir('temas-lembrados').flatMap(x => Array.isArray(x.j) ? x.j : (x.j.temas || [])).filter(t => t && t.tema);
const mapaEdital = fs.existsSync(R('edital-assuntos.json')) ? JSON.parse(fs.readFileSync(R('edital-assuntos.json'), 'utf8')) : {}; // {inst: [assuntos citados no edital]}

const avisos = [];
const assuntos = new Map(); // chave disc|assunto
const chave = (d, a) => `${d}|${a}`;
for (const d of DISC) for (const a of TAB[d]) assuntos.set(chave(d, a), {id: slug(d + '-' + a), disciplina: d, assunto: a, n: 0, porInst: {}, porAno: {}, subs: {}, dificil: 0, comNivel: 0, imagem: 0});
const anosTodos = new Set();
for (const p of provasAnt) {
  anosTodos.add(p.ano);
  for (const q of p.questoes) {
    if (q.anulada) continue;
    let d = q.disciplina, a = q.assunto;
    if (!assuntos.has(chave(d, a))) {
      if (!DISC.includes(d)) { TAB[d] = TAB[d] || []; DISC.push(d); }
      if (!TAB[d].includes(a)) TAB[d].push(a);
      assuntos.set(chave(d, a), {id: slug(d + '-' + a), disciplina: d, assunto: a, n: 0, porInst: {}, porAno: {}, subs: {}, dificil: 0, comNivel: 0, imagem: 0, foraTabela: true});
      avisos.push(`${p.inst} ${p.ano} q${q.n}: assunto fora da tabela (${d} / ${a})`);
    }
    const s = assuntos.get(chave(d, a));
    s.n++; s.porInst[p.inst] = (s.porInst[p.inst] || 0) + 1; s.porAno[p.ano] = (s.porAno[p.ano] || 0) + 1;
    (s.provasCom ||= new Set()).add(p.inst + '-' + p.ano);
    if (q.subassunto) s.subs[q.subassunto] = (s.subs[q.subassunto] || 0) + 1;
    if (q.nivel) { s.comNivel++; if (q.nivel === 'dificil') s.dificil++; }
    if (q.imagem) s.imagem++;
  }
}
const validas = p => p.questoes.filter(q => !q.anulada);

// ---------- incidência por instituição e disciplina ----------
// share[inst][disc][assunto] = fração das questões daquela disciplina, naquela instituição
const contagem = {}; // inst -> disc -> {total, porAssunto}
for (const p of provasAnt) for (const q of validas(p)) {
  const c = ((contagem[p.inst] ||= {})[q.disciplina] ||= {total: 0, porAssunto: {}});
  const w = INST_ALVO.has(p.inst) ? 1 : PESO_PARECIDA;
  c.total += w; c.porAssunto[q.assunto] = (c.porAssunto[q.assunto] || 0) + w;
}
const geral = {}; // disc -> {total, porAssunto}
for (const inst in contagem) for (const d in contagem[inst]) {
  const g = (geral[d] ||= {total: 0, porAssunto: {}}); const c = contagem[inst][d];
  g.total += c.total; for (const a in c.porAssunto) g.porAssunto[a] = (g.porAssunto[a] || 0) + c.porAssunto[a];
}
// Suavização: o edital entra como se fossem PSEUDO questões repartidas igualmente entre os temas que ele lista.
// Com poucas provas, assunto que não caiu continua com peso (nunca zero se está no edital); com muitas, pesa o que caiu.
const PSEUDO = 10;
function priorEdital(inst, d, a) {
  const doEdital = (mapaEdital[inst] || []).filter(x => TAB[d].includes(x));
  return doEdital.length ? (doEdital.includes(a) ? 1 / doEdital.length : 0) : 1 / TAB[d].length;
}
function shareDe(inst, d, a) {
  const g = geral[d], c = contagem[inst]?.[d], pr = priorEdital(inst, d, a);
  const sg = ((g ? (g.porAssunto[a] || 0) : 0) + PSEUDO * pr) / ((g ? g.total : 0) + PSEUDO); // todas as instituições
  if (!c || !c.total) return sg;
  return ((c.porAssunto[a] || 0) + PSEUDO * sg) / (c.total + PSEUDO); // a própria instituição, puxada para a média geral
}
// pontos de cada prova: oficial do edital 2027; quando o edital não separa, usa a divisão média das provas anteriores da própria instituição
for (const pr of PROVAS) {
  if (pr.pontos) { pr.divisao = 'edital 2027'; continue; }
  const c = contagem[pr.inst] && Object.keys(contagem[pr.inst]).length > 1 ? contagem[pr.inst] : null; // precisa de mais de uma disciplina contada
  if (c) { const tot = Object.values(c).reduce((s, x) => s + x.total, 0); pr.pontos = Object.fromEntries(Object.entries(c).map(([d, x]) => [d, +(pr.questoes * x.total / tot).toFixed(1)])); pr.divisao = 'média das provas anteriores (o edital 2027 não separa por disciplina)'; }
  else { pr.pontos = null; pr.divisao = 'não divulgada e sem prova anterior: fora do cálculo de peso'; avisos.push(`${pr.nome}: divisão por disciplina desconhecida; a prova não entra no peso combinado`); }
}
const provasComPeso = PROVAS.filter(p => p.pontos);
for (const pr of provasComPeso) { const t = Object.values(pr.pontos).reduce((s, v) => s + v, 0); pr.fracao = Object.fromEntries(Object.entries(pr.pontos).map(([d, v]) => [d, v / t])); }

// ---------- pontuação de prioridade ----------
const anosOrd = [...anosTodos].sort();
const recentes = new Set(anosOrd.slice(-2));
for (const s of assuntos.values()) {
  // peso esperado: média, entre as provas de 2027, da fração dos pontos que esse assunto deve valer
  s.porProva = Object.fromEntries(provasComPeso.map(pr => [pr.inst, (pr.fracao[s.disciplina] || 0) * shareDe(pr.inst, s.disciplina, s.assunto)]));
  s.peso = provasComPeso.length ? Object.values(s.porProva).reduce((a, b) => a + b, 0) / provasComPeso.length : 0;
  s.anos = Object.keys(s.porAno).length;
  // recorrência = em quantas das provas analisadas da disciplina o assunto caiu (provas de bancas diferentes não formam série de anos)
  const nProvasDisc = provasAnt.filter(p => p.questoes.some(q => q.disciplina === s.disciplina)).length;
  s.nProvas = s.provasCom ? s.provasCom.size : 0;
  s.recorrencia = nProvasDisc ? s.nProvas / nProvasDisc : 0;
  const nRec = [...recentes].reduce((t, a) => t + (s.porAno[a] || 0), 0), nAnt = s.n - nRec;
  // tendência só faz sentido numa série da mesma banca; as provas analisadas são de bancas diferentes
  const serieMesmaBanca = provasAnt.filter(p => INST_ALVO.has(p.inst)).map(p => p.ano);
  s.tendencia = new Set(serieMesmaBanca).size < 4 ? 'sem série da mesma banca' : s.n < 3 ? 'pouco dado' : nRec / Math.max(1, recentes.size) > 1.4 * nAnt / Math.max(1, anosOrd.length - recentes.size) ? 'subindo' : nRec === 0 ? 'sumiu nos 2 últimos anos' : 'estável';
  s.difPct = s.comNivel ? s.dificil / s.comNivel : null;
  s.edital = Object.entries(mapaEdital).filter(([, l]) => l.includes(s.assunto)).map(([i]) => i);
  // a recorrência só ajusta a pontuação quando a disciplina tem questões contadas em 3 ou mais anos;
  // com menos, o ajuste premiaria quem tem dado contra quem só tem edital
  const usaRec = discComDados.includes(s.disciplina) && provasAnt.filter(p => p.questoes.some(q => q.disciplina === s.disciplina)).length >= 3;
  s.score = s.peso * (usaRec ? 0.85 + 0.3 * s.recorrencia : 1) * (s.tendencia === 'subindo' ? 1.1 : 1);
  s.subTop = Object.entries(s.subs).sort((a, b) => b[1] - a[1]).slice(0, 6);
}
const lista = [...assuntos.values()].filter(s => s.peso > 0 || s.n > 0 || s.edital.length);
// faixas: os assuntos que somam a 1ª metade do peso esperado são "alta"; até 85 %, "média"; o resto, "baixa" (nunca zero de estudo)
lista.sort((a, b) => b.score - a.score);
const totScore = lista.reduce((t, s) => t + s.score, 0) || 1;
let acum = 0;
let ant = null;
for (const s of lista) {
  const antes = acum / totScore; acum += s.score;
  // empate de pontuação fica na mesma faixa
  s.prioridade = ant && Math.abs(ant.score - s.score) < 1e-9 ? ant.prioridade : antes < 0.5 ? 'alta' : antes < 0.85 ? 'média' : 'baixa'; ant = s;
}

// ---------- inscrição de cada prova (dados oficiais do painel: dados/brutos/pos-rj.json) ----------
const BRUTO_POS = path.join(__dirname, '..', 'dados', 'brutos', 'pos-rj.json');
const posRJ = fs.existsSync(BRUTO_POS) ? JSON.parse(fs.readFileSync(BRUTO_POS, 'utf8')).programas || [] : [];
function inscricaoDe(inst) {
  const c = (posRJ.find(p => p.id === inst + '-pos-rj') || {}).ciclo_2027; if (!c) return null;
  return {fim: c.inscricao_fim || null, vagas: c.vagas ?? null, taxa: c.taxa_reais ?? null, edital: c.link_edital || null, pagina: c.link_processo || c.link_inscricao || null};
}

// ---------- provas reais para os simulados ----------
// "pre": simulado de 2 dias antes daquela prova; "semanal": domingos, nesta ordem (Dermatologia e Clínica Médica alternadas).
const TREINO_SPEC = [
  {id: 'bancas-uerj-prereq-cm-2027', uso: 'pre-uerj', instrucao: '50 questões de Clínica Médica da residência da UERJ (caso clínico longo, 4 alternativas); é outra banca (CEPUERJ), mas é a mesma universidade'},
  {id: 'acesso-sesrj-2026', uso: 'pre-hcap', instrucao: '60 questões de todas as áreas, perto das 55 da HCAP, que também cobra Pediatria, Cirurgia e GO'},
  {id: 'uff-2026', uso: 'pre-azulay', instrucao: '50 questões de Dermatologia de uma pós do RJ'},
  {id: 'pos-unitau-2023', uso: 'pre-pgrj', instrucao: '30 questões de Dermatologia; não há gabarito publicado, então corrija pelos livros'},
  {id: 'pos-ceder-2026', uso: 'pre-hce', instrucao: '50 questões só de Clínica Médica, como a prova do HCE'},
  {id: 'pos-uepa-2023', uso: 'semanal', instrucao: '50 questões de Dermatologia de uma pós credenciada'},
  {id: 'pos-ceder-2025', uso: 'semanal', instrucao: '50 questões de Clínica Médica'},
  {id: 'bancas-uff-medico-dermatologia-2025', uso: 'semanal', instrucao: 'as 35 questões de Dermatologia (Conhecimentos Específicos), mesma banca da pós da UFF'},
  {id: 'bancas-uerj-2026', uso: 'semanal', instrucao: 'as questões de Clínica Médica e de Pediatria da residência da UERJ (banca CEPUERJ, diferente da que faz a especialização)'},
  {id: 'pos-unitau-2022', uso: 'semanal', instrucao: '30 objetivas e 4 dissertativas de Dermatologia'},
  {id: 'ted-sbd-2025', uso: 'semanal', instrucao: '80 questões de Dermatologia; pule cirurgia reconstrutiva, laser e cosmiatria, que são fundos demais para a pós. O gabarito vem no mesmo PDF: não role até o fim antes de terminar'},
  {id: 'ted-sbd-2022', uso: 'semanal', instrucao: '80 questões de Dermatologia; pule cirurgia reconstrutiva, laser e cosmiatria. O gabarito vem no mesmo PDF: não role até o fim antes de terminar'},
  {id: 'ted-sbd-2026', uso: 'semanal', instrucao: '80 questões de Dermatologia; pule cirurgia reconstrutiva, laser e cosmiatria'},
];
const NOME_TREINO = {'bancas-uerj-prereq-cm-2027': 'UERJ, pré-requisito de Clínica Médica', 'acesso-sesrj-2026': 'SES-RJ, residência', 'uff-2026': 'UFF, pós em Dermatologia',
  'pos-unitau-2023': 'UNITAU, pós em Dermatologia', 'pos-ceder-2026': 'CEDER Recife, pós em Dermatologia (prova de Clínica)', 'pos-uepa-2023': 'UEPA, pós em Dermatologia',
  'pos-ceder-2025': 'CEDER Recife, pós em Dermatologia (prova de Clínica)', 'bancas-uff-medico-dermatologia-2025': 'UFF, concurso de médico dermatologista', 'bancas-uerj-2026': 'UERJ, residência',
  'pos-unitau-2022': 'UNITAU, pós em Dermatologia', 'ted-sbd-2025': 'SBD, Título de Especialista', 'ted-sbd-2022': 'SBD, Título de Especialista', 'ted-sbd-2026': 'SBD, Título de Especialista'};
const fontesTreino = Object.fromEntries([...SIMIL.map(j => [j.id, j]), ...lidas.filter(j => j.inst && j.ano).map(j => [`${j.inst}-${j.ano}`, j])]);
const TREINO = TREINO_SPEC.map(t => { const j = fontesTreino[t.id]; if (!j || !j.fonte_prova) { avisos.push(`simulado sem prova disponível: ${t.id}`); return null; }
  return {...t, nome: NOME_TREINO[t.id] || j.instituicao, ano: +String(t.id).match(/(\d{4})$/)[1], fonte_prova: j.fonte_prova, fonte_gabarito: j.gabarito_definitivo_url || j.fonte_gabarito || null}; }).filter(Boolean);

// ---------- saída ----------
const hojeISO = new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10); // horário de Brasília
const inicio = process.argv[2] || hojeISO;
const horasSemana = +(process.argv[3] || 35);
const dados = {
  gerado_em: hojeISO,
  provas: PROVAS.map(({inst, nome, data, horario, questoes, pontos, composicao, divisao, extra, fonte}) => ({inst, nome, data, horario, questoes, pontos, composicao, divisao, extra, fonte, inscricao: inscricaoDe(inst)})),
  coleta: fs.existsSync(R('coleta.json')) ? JSON.parse(fs.readFileSync(R('coleta.json'), 'utf8')) : null,
  so_gabarito: soGabarito.map(j => ({inst: j.inst, ano: j.ano})),
  poucas,
  nomes: {...Object.fromEntries(PROVAS.map(p => [p.inst, p.nome])), ...NOME_EXTRA},
  // de onde vem o peso de cada disciplina: questões contadas (e de que provas) ou só o edital
  base: Object.fromEntries(DISC.map(d => [d, discComDados.includes(d) ? {n: nPorDisc[d], provas: provasAnt.filter(p => p.questoes.some(q => q.disciplina === d)).map(p => `${NOME_EXTRA[p.inst] || PROVAS.find(x => x.inst === p.inst)?.nome || p.inst} ${p.ano}`)} : null])),
  temas: temas.map(({inst, ano, disciplina, assunto, tema, fonte, tipo_fonte}) => ({inst, ano: ano ?? null, disciplina, assunto: assunto || null, tema, fonte, tipo_fonte})),
  anteriores: provasAnt.map(p => ({inst: p.inst, ano: p.ano, parecida: !INST_ALVO.has(p.inst), nome: NOME_EXTRA[p.inst] || PROVAS.find(x => x.inst === p.inst)?.nome || p.inst, duracao: p.duracao || null, ingresso: p.ingresso ?? null, total: p.total ?? p.questoes.length, validas: validas(p).length, anuladas: p.questoes.filter(q => q.anulada).length,
    por_disciplina: p.por_disciplina || null, selo: p.selo || null, fonte_prova: p.fonte_prova || null, fonte_gabarito: p.fonte_gabarito || null, gabarito: p.questoes.some(q => q.gabarito),
    parcial: !!p.parcial, onde_achou: p.onde_achou || null, autenticidade: p.autenticidade || null, conferencia: p.conferencia_gabarito || null})).sort((a, b) => a.inst.localeCompare(b.inst) || a.ano - b.ano),
  disciplinas: DISC,
  assuntos: lista.map(s => ({id: s.id, disciplina: s.disciplina, assunto: s.assunto, prioridade: s.prioridade, peso: +s.peso.toFixed(5), score: +s.score.toFixed(5),
    n: s.n, anos: s.anos, recorrencia: +s.recorrencia.toFixed(2), tendencia: s.tendencia, dificil: s.difPct == null ? null : +s.difPct.toFixed(2), imagem: s.imagem,
    porInst: s.porInst, porProva: Object.fromEntries(Object.entries(s.porProva).map(([k, v]) => [k, +v.toFixed(5)])), edital: s.edital, subs: s.subTop})),
  anos_analisados: anosOrd,
  treino: TREINO,
  // provas parecidas (gerado por similares.js); a página mostra na aba Treino extra
  similares: fs.existsSync(R('similares-dados.json')) ? JSON.parse(fs.readFileSync(R('similares-dados.json'), 'utf8')) : null,
  avisos,
};
fs.writeFileSync(R('dados-estudo.json'), JSON.stringify(dados, null, 1));

// ---------- relatórios em Markdown ----------
const pct = (x, d = 1) => (100 * x).toFixed(d).replace('.', ',') + ' %';
const fD = iso => iso.split('-').reverse().join('/');
const NOME = dados.nomes;
const nQ = provasAnt.reduce((t, p) => t + validas(p).length, 0);
let md = `# Incidência dos assuntos nas provas anteriores\n\nEspecializações em Dermatologia do RJ (pós-graduação credenciada pela SBD). Gerado em ${fD(hojeISO)}${provasAnt.length ? ` a partir de ${provasAnt.length} provas (${nQ} questões válidas, anuladas fora)` : ''}.\n\n`;
if (provasAnt.length) md += `## Provas analisadas\n\n| Instituição | Ano | Questões válidas | Anuladas | Por disciplina | Gabarito | Fonte |\n|---|---|---|---|---|---|---|\n`;
for (const p of dados.anteriores) md += `| ${NOME[p.inst] || p.inst} | ${p.ano} | ${p.validas} | ${p.anuladas} | ${p.por_disciplina ? Object.entries(p.por_disciplina).map(([d, n]) => `${d} ${n}`).join(', ') : '—'} | ${p.gabarito ? 'sim' : 'sem gabarito'} | ${p.selo === 'secundaria' ? `não oficial${p.onde_achou ? ' (' + p.onde_achou + ')' : ''}${p.parcial ? ', questões soltas' : ''}${p.autenticidade ? ', ' + p.autenticidade : ''}: ` : ''}${p.fonte_prova ? `[prova](${p.fonte_prova})` : '—'} |\n`;
if (dados.coleta) {
  const insts = Object.keys(dados.coleta).filter(k => !k.startsWith('_'));
  md += provasAnt.length
    ? `\n## O que existe de cada instituição\n\nDas cinco provas com data marcada, nenhuma tem caderno de questões público. Entram ${dados.anteriores.length} provas de seleção parecida, de outras bancas (${dados.anteriores.map(a => `${a.nome} ${a.ano}`).join(', ')}); cada uma conta pela metade na distribuição dos assuntos${Object.entries(dados.base).filter(([, b]) => b).map(([d]) => ` de ${d}`).join(' e')}. ${DISC.filter(d => !dados.base[d] && d !== 'Inglês').join(' e ')} continua${DISC.filter(d => !dados.base[d] && d !== 'Inglês').length > 1 ? 'm' : ''} só pelo edital.\n\n`
    : '\n**Nenhuma prova anterior com enunciado foi encontrada.** Nenhuma das cinco instituições publica o caderno de questões; sem o texto, não dá para saber o assunto de cada questão. Por isso não há contagem de incidência por assunto, e a prioridade usa só dados oficiais: quanto cada disciplina vale em cada prova de 2027 e os temas que cada edital lista.\n\n';
  md += '| Instituição | Período procurado | O que existe | Por quê | Onde pedir |\n|---|---|---|---|---|\n';
  for (const i of insts) { const c = dados.coleta[i]; md += `| ${NOME[i] || i} | ${c.periodo} | ${c.achou} | ${c.por_que} | ${c.contato || '—'} |\n`; }
  const fech = insts.filter(i => dados.coleta[i].fechadas);
  if (fech.length) md += `\nFontes não oficiais pesquisadas: sites de concursos e de questões, repositórios e agregadores de documentos (Scribd, Studocu, Passei Direto, Docsity, docplayer e outros), Google Drive, Reddit, Telegram aberto, YouTube, TikTok, perfis abertos de Instagram e cursinhos. Material fechado ou pago, e o que vale salvar:\n\n${fech.map(i => `- **${NOME[i] || i}:** ${dados.coleta[i].fechadas}`).join('\n')}\n`;
  if (poucas.length) md += `\nQuestões soltas com enunciado achadas: ${poucas.map(p => `${NOME[p.inst] || p.inst} ${p.ano}, ${p.n} questões (${p.assuntos.join(', ')})`).join('; ')}. São poucas demais para medir incidência (mínimo de ${MIN_QUESTOES} por disciplina) e ficam fora do cálculo.\n`;
}
md += `\n## Temas de cada edital 2027\n\n| Disciplina | Assunto | ${PROVAS.map(p => p.nome).join(' | ')} | Peso esperado |\n|---|---|${PROVAS.map(() => '---').join('|')}|---|\n`;
for (const s of lista) md += `| ${s.disciplina} | ${s.assunto} | ${PROVAS.map(p => (mapaEdital[p.inst] || []).includes(s.assunto) ? 'sim' : '—').join(' | ')} | ${pct(s.peso)} |\n`;
md += `\n## Como cada prova de 2027 se divide\n\n| Prova | Data | Clínica Médica | Dermatologia | Inglês | Base |\n|---|---|---|---|---|---|\n`;
for (const pr of PROVAS) { const f = pr.fracao || {}; md += `| ${pr.nome} | ${fD(pr.data)} | ${f['Clínica Médica'] != null ? pct(f['Clínica Médica'], 0) : '—'} | ${f['Dermatologia'] != null ? pct(f['Dermatologia'], 0) : '—'} | ${f['Inglês'] != null ? pct(f['Inglês'], 0) : '—'} | ${pr.divisao} |\n`; }
md += `\nPercentuais em pontos, não em número de questões (Azulay e HCE dão peso 2 à Clínica Médica).\n`;
for (const d of DISC) {
  const g = geral[d]; if (!g) continue;
  md += `\n## ${d}: ${nPorDisc[d]} questões (${dados.base[d].provas.join(', ')})\n\n| Assunto | Questões | % da disciplina | Anos em que caiu | Instituições | Tendência | Difícil |\n|---|---|---|---|---|---|---|\n`;
  for (const s of lista.filter(x => x.disciplina === d).sort((a, b) => b.n - a.n)) md += `| ${s.assunto} | ${s.n} | ${pct(s.n / nPorDisc[d])} | ${s.anos} de ${anosOrd.length} | ${Object.entries(s.porInst).map(([i, n]) => `${NOME[i] || i} ${n}`).join(', ') || '—'} | ${s.tendencia} | ${s.difPct == null ? '—' : pct(s.difPct, 0)} |\n`;
  const top = lista.filter(x => x.disciplina === d && x.n).sort((a, b) => b.n - a.n).slice(0, 8);
  if (top.length) { md += `\nSubassuntos que mais se repetem:\n\n`; for (const s of top) md += `- **${s.assunto}:** ${s.subTop.map(([t, n]) => `${t} (${n})`).join('; ')}\n`; }
  const esporadicos = lista.filter(x => x.disciplina === d && x.n > 0 && x.anos <= 1);
  const nunca = lista.filter(x => x.disciplina === d && x.n === 0);
  if (esporadicos.length) md += `\nApareceram em um ano só (esporádicos): ${esporadicos.map(s => s.assunto).join(', ')}.\n`;
  if (nunca.length) md += `\nNão caíram nas provas analisadas, mas estão no conteúdo e entram no plano com tempo mínimo: ${nunca.map(s => s.assunto).join(', ')}.\n`;
}
if (temas.length) {
  md += `\n## Temas lembrados (relatos, não prova)\n\nO que aprovadas e aulas abertas de cursinhos dizem que cai. São relatos de memória, sem ano confirmado, e **não entram no peso**. Servem para conferir se algum tema está sendo esquecido.\n`;
  const porInst = {}; for (const t of temas) (porInst[t.inst] ||= []).push(t);
  for (const [i, l] of Object.entries(porInst).sort((a, b) => (a[0] === 'geral') - (b[0] === 'geral'))) {
    md += `\n**${i === 'geral' ? 'Provas de especialização em geral' : NOME[i] || i}** (${l.length})\n\n${l.map(t => `- ${t.disciplina}${t.assunto ? ' / ' + t.assunto : ''}: ${t.tema} ([fonte](${t.fonte}))`).join('\n')}\n`;
  }
}
if (!provasAnt.length) md += `\n## Método\n\n- Sem provas com enunciado, nada foi contado por assunto. O peso de um assunto numa prova = (parte dos pontos daquela prova na disciplina, pelo edital 2027) ÷ (número de temas da disciplina que o edital daquela prova lista). Tema que o edital não lista vale zero naquela prova, mas continua no plano com tempo mínimo.\n- O peso final é a média entre as provas. A HCAP fica fora do peso porque o edital não diz quantas questões há de cada área.\n- **Prioridade:** os assuntos que somam a primeira metade do peso são alta; até 85 %, média; o resto, baixa. Baixa não é para pular: entra no cronograma com tempo mínimo. Empate fica na mesma faixa.\n- Dentro da mesma disciplina, os assuntos ficam empatados. Quem desempata é o desempenho dela: assunto com menos de 65 % de acertos vira ponto fraco e ganha mais tempo ao refazer o plano.\n`;
else md += `\n## Método\n\n- Cada questão foi classificada numa tabela fixa de assuntos (a mesma para todas as instituições). Questões anuladas ficam fora.\n- Uma disciplina só usa a contagem de questões quando tem pelo menos ${MIN_QUESTOES} questões classificadas; abaixo disso, vale só o edital. Prova de instituição sem data marcada (UFF, UFRJ) é prova parecida e conta pela metade.\n- **Peso esperado** de um assunto = média, entre as provas de 2027, da fração dos pontos daquela prova que ele deve valer: (fração da prova na disciplina) × (fração do assunto dentro da disciplina nas provas anteriores daquela instituição, puxada para a média de todas; o edital entra como ${PSEUDO} questões repartidas igualmente entre os temas que lista, para que assunto que não caiu nas poucas provas achadas não fique com peso zero).\n- **Pontuação** = peso esperado × (0,85 + 0,3 × fração dos anos em que caiu), com +10 % quando subiu nos dois últimos anos.\n- **Prioridade:** os assuntos que somam a primeira metade da pontuação são alta; até 85 %, média; o resto, baixa. Baixa não é para pular: entra no cronograma com tempo mínimo.\n- Assunto que caiu pouco pode cair na próxima prova. A análise ordena o tempo, não elimina conteúdo.\n`;
if (avisos.length) md += `\n## Avisos\n\n${avisos.map(a => `- ${a}`).join('\n')}\n`;
fs.writeFileSync(R('relatorio-incidencia.md'), md);

let rk = `# Ranking de prioridades\n\nOrdem de estudo para as provas de janeiro e fevereiro de 2027. Peso = quanto da nota esse assunto deve valer, em média, nas provas de 2027.\n`;
for (const pri of ['alta', 'média', 'baixa']) {
  const sel = lista.filter(s => s.prioridade === pri);
  rk += `\n## Prioridade ${pri} (${sel.length} assuntos)\n\n| # | Disciplina | Assunto | Peso esperado | Questões nas provas | Anos | Tendência |\n|---|---|---|---|---|---|---|\n`;
  sel.forEach((s, i) => rk += `| ${i + 1} | ${s.disciplina} | ${s.assunto} | ${pct(s.peso)} | ${s.n} | ${s.anos} de ${anosOrd.length} | ${s.tendencia} |\n`);
}
rk += `\n## Por disciplina\n`;
for (const d of DISC) { const sel = lista.filter(s => s.disciplina === d); if (!sel.length) continue; rk += `\n### ${d}\n\n${sel.map((s, i) => `${i + 1}. ${s.assunto} (${s.prioridade}, ${pct(s.peso)})`).join('\n')}\n`; }
fs.writeFileSync(R('ranking-prioridades.md'), rk);

// ---------- cronograma ----------
const plano = Plano.monta({assuntos: dados.assuntos, provas: dados.provas, inicio, horasSemana, folgas: [], anteriores: dados.anteriores, treino: dados.treino});
fs.writeFileSync(R('cronograma.md'), Plano.markdown(plano, dados));
fs.writeFileSync(R('revisoes-e-simulados.md'), Plano.markdownRevisoes(plano, dados));

// ---------- página ----------
const T = R('estudo.template.html');
if (fs.existsSync(T)) {
  const html = fs.readFileSync(T, 'utf8')
    .replace('/*__PLANO_JS__*/', () => fs.readFileSync(R('plano.js'), 'utf8'))
    .replace('/*__DADOS__*/null', () => JSON.stringify(dados));
  // site (Vercel): documento completo, para o navegador não usar o modo de compatibilidade
  fs.writeFileSync(path.join(__dirname, '..', 'estudo.html'), '<!doctype html>\n<html lang="pt-BR">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n' + html + '\n</html>\n');
  // Artifact (claude.ai): só o conteúdo; o invólucro é posto na publicação
  fs.writeFileSync(R('estudo-artifact.html'), html);
}
console.log(JSON.stringify({provas: provasAnt.length, questoes: nQ, assuntos: lista.length, alta: lista.filter(s => s.prioridade === 'alta').length, dias: plano.dias.length, avisos: avisos.length}));
