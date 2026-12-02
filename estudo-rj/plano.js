/* Montador do cronograma de estudo (o mesmo código roda no Node, para os .md, e na página).
   Entrada: assuntos com peso e prioridade, provas com data e pontos, início, horas por semana, dias de folga,
   assuntos já estudados e assuntos para reforçar. Saída: dias com blocos de teoria, questões, revisão, simulado e margem. */
(function (raiz) {
  const MIN_BLOCO = 15;
  const dia = iso => new Date(iso + 'T12:00:00Z');
  const iso = d => d.toISOString().slice(0, 10);
  const soma = (s, n) => { const d = dia(s); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
  const entre = (a, b) => Math.round((dia(b) - dia(a)) / 864e5);
  const arred = m => Math.max(0, Math.round(m / MIN_BLOCO) * MIN_BLOCO);
  const SEM = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const PISO = {alta: 180, 'média': 120, baixa: 60}; // minutos mínimos na 1ª passada

  function monta({assuntos, provas, inicio, horasSemana = 35, folgas = [], estudados = [], reforco = [], anteriores = [], treino = []}) {
    const provasOrd = provas.filter(p => p.data >= inicio).sort((a, b) => a.data.localeCompare(b.data));
    if (!provasOrd.length) return {dias: [], inicio, horasSemana, provas: provasOrd, alocado: {}};
    const fim = provasOrd[provasOrd.length - 1].data;
    const porDia = arred(horasSemana * 60 / 7);
    const folga = new Set(folgas), feito = new Set(estudados), fraco = new Set(reforco);
    const dataProva = new Map(provasOrd.map(p => [p.data, p]));
    const proxProva = d => provasOrd.find(p => p.data >= d);
    const primeira = provasOrd[0].data;
    const ingles = provasOrd.some(p => (p.pontos && p.pontos['Inglês']) || /ingl[eê]s/i.test(p.extra || ''));
    // provas anteriores disponíveis para simulado, mais antigas primeiro (a mais recente fica para a reta final)
    const fila = {}; for (const a of [...anteriores].filter(a => !a.parecida).sort((x, y) => x.ano - y.ano)) (fila[a.inst] ||= []).push(a);
    const pegaProva = (inst, recente) => { const f = fila[inst]; if (!f || !f.length) return null; return recente ? f.pop() : f.shift(); };
    // prova parecida (outra banca, ex.: UFF): vira o simulado de dois dias antes das provas em que a disciplina dela vale 1/3 ou mais
    const parecidas = [...anteriores].filter(a => a.parecida && a.fonte_prova).sort((x, y) => y.ano - x.ano);
    const discDa = a => Object.entries(a.por_disciplina || {}).sort((x, y) => y[1] - x[1])[0]?.[0] || 'Dermatologia';
    const pegaParecida = alvo => {
      const f = alvo.pontos; if (!f) return null; const t = Object.values(f).reduce((s, v) => s + v, 0);
      const i = parecidas.findIndex(a => (f[discDa(a)] || 0) / t >= 0.33); return i < 0 ? null : parecidas.splice(i, 1)[0];
    };
    // provas reais escolhidas para os simulados: uma fixa para 2 dias antes de cada prova, e uma fila para os domingos
    const usadas = new Set();
    const preDe = inst => { const t = treino.find(x => x.uso === 'pre-' + inst && !usadas.has(x.id)); if (t) usadas.add(t.id); return t || null; };
    const proxSemanal = () => { const t = treino.find(x => x.uso === 'semanal' && !usadas.has(x.id)); if (t) usadas.add(t.id); return t || null; };

    // 1) papel de cada dia
    const dias = [];
    for (let d = inicio; d <= fim; d = soma(d, 1)) {
      const wd = dia(d).getUTCDay(), pr = dataProva.get(d), prox = proxProva(d), falta = prox ? entre(d, prox.data) : null;
      let tipo = 'estudo';
      if (pr) tipo = 'prova';
      else if (folga.has(d)) tipo = 'folga';
      else if (falta === 1) tipo = 'vespera';
      else if (falta === 2) tipo = 'simulado';
      else if (d < primeira && entre(d, primeira) <= 4) tipo = 'revisao-geral';
      else if (wd === 0) tipo = 'simulado-semanal';
      dias.push({data: d, semana: SEM[wd], tipo, prova: pr || null, proxima: prox ? prox.inst : null, min: tipo === 'folga' || tipo === 'prova' ? 0 : tipo === 'vespera' ? arred(porDia / 2) : porDia, blocos: []});
    }

    // 2) capacidade de conteúdo na 1ª passada: dias de estudo até a revisão geral da 1ª prova
    const util = dias.filter(x => x.tipo === 'estudo');
    const conteudoDia = x => x.min - arred(x.min * 0.25) - (ingles && /terça|sexta/.test(x.semana) ? 30 : 0) - (x.semana === 'sábado' ? arred(x.min * 0.25) : 0);
    const capPass1 = util.filter(x => x.data < primeira).reduce((t, x) => t + conteudoDia(x), 0);
    const pend = assuntos.filter(a => !feito.has(a.id) && a.disciplina !== 'Inglês');
    // horas da 1ª passada: proporcional à pontuação, com piso por prioridade; reduz tudo se não couber
    const bruto = pend.map(a => ({a, m: Math.max(PISO[a.prioridade] || 60, 0)}));
    const somaScore = pend.reduce((t, a) => t + Math.pow(a.score || 0.0001, 0.85), 0) || 1;
    const livre = Math.max(0, capPass1 - bruto.reduce((t, x) => t + x.m, 0));
    for (const x of bruto) x.m += livre * Math.pow(x.a.score || 0.0001, 0.85) / somaScore;
    const tot1 = bruto.reduce((t, x) => t + x.m, 0);
    const fator = tot1 > capPass1 && capPass1 > 0 ? capPass1 / tot1 : 1;
    for (const x of bruto) { x.m = Math.max(MIN_BLOCO * 2, arred(x.m * fator * (fraco.has(x.a.id) ? 1.25 : 1) * (x.a.dificil > 0.4 ? 1.15 : 1))); }
    // ordem: intercala disciplinas na proporção da próxima prova, dentro de cada uma por pontuação
    const porDisc = {}; for (const x of bruto.sort((p, q) => q.a.score - p.a.score)) (porDisc[x.a.disciplina] ||= []).push({...x, resta: x.m});
    const alocado = {}; const fimPass1 = {};

    // revisões espaçadas: 1, 7, 21 e 45 dias depois de terminar o assunto
    const revisoes = new Map();
    const agendaRev = (a, d) => [[1, 20], [7, 30], [21, 30], [45, 30]].forEach(([n, m]) => { const r = soma(d, n); if (r < fim) (revisoes.get(r) || revisoes.set(r, []).get(r)).push({a, m, n}); });

    const fracDisc = p => { const f = p?.pontos; if (!f) return {'Clínica Médica': 0.6, 'Dermatologia': 0.4}; const t = Object.values(f).reduce((s, v) => s + v, 0); return Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v / t])); };
    const dado = {}; // minutos dados por disciplina na 1ª passada, para intercalar
    const proximoDa1a = prox => {
      const fr = fracDisc(prox); let melhor = null, nota = Infinity;
      for (const d in porDisc) { if (!porDisc[d].length) continue; const alvo = Math.max(0.15, fr[d] || 0.15); const v = (dado[d] || 0) / alvo; if (v < nota) { nota = v; melhor = d; } }
      return melhor ? porDisc[melhor][0] : null;
    };
    // 2ª passada (depois de cobrir tudo): aprofundar e fazer questões, na proporção do peso para a próxima prova
    const dado2 = {};
    const proximoDa2a = prox => {
      let melhor = null, nota = Infinity;
      for (const a of assuntos) {
        if (a.disciplina === 'Inglês') continue;
        const w = ((a.porProva && prox && a.porProva[prox.inst] != null ? a.porProva[prox.inst] : a.peso) || 0) * (fraco.has(a.id) ? 1.6 : 1);
        if (w <= 0) continue;
        const v = (dado2[a.id] || 0) / w; if (v < nota) { nota = v; melhor = a; }
      }
      return melhor;
    };
    const titulo = a => `${a.assunto} (${a.disciplina})`;

    for (const x of dias) {
      const prox = provasOrd.find(p => p.data >= x.data);
      if (x.tipo === 'prova') { x.blocos.push({tipo: 'prova', titulo: `Prova ${x.prova.nome}, ${x.prova.horario}`, min: 0}); continue; }
      if (x.tipo === 'folga') continue;
      let resta = x.min;
      const add = (b) => { if (b.min <= 0) return; x.blocos.push(b); resta -= b.min; };
      if (x.tipo === 'simulado' || x.tipo === 'simulado-semanal') {
        const alvo = x.tipo === 'simulado' ? prox : prox;
        const pa = pegaProva(alvo.inst, x.tipo === 'simulado');
        const tr = !pa ? (x.tipo === 'simulado' ? preDe(alvo.inst) : proxSemanal()) : null;
        const pp = !pa && !tr && x.tipo === 'simulado' && !treino.length ? pegaParecida(alvo) : null;
        const dur = arred(Math.min(resta - 60, pp || tr ? 180 : /12h|11h30|13h/.test(alvo.horario || '') ? 180 : 150));
        if (tr) add({tipo: 'simulado', titulo: `Simulado com prova real: ${tr.nome} ${tr.ano}, ${tr.instrucao}. Com tempo de prova${x.tipo === 'simulado' ? ` (treino para ${alvo.nome})` : ''}`, min: dur, inst: tr.id, ano: tr.ano, link: tr.fonte_prova, gabarito: tr.fonte_gabarito || null});
        else if (pp) add({tipo: 'simulado', titulo: `Simulado com prova real: ${pp.nome} ${pp.ano}, ${pp.validas} questões de ${discDa(pp)}, com tempo de prova. É de outra banca, mas é prova de especialização do RJ`, min: dur, inst: pp.inst, ano: pp.ano, link: pp.fonte_prova, gabarito: pp.fonte_gabarito || null});
        else add({tipo: 'simulado', titulo: pa ? `Simulado: prova ${alvo.nome} ${pa.ano}, com tempo de prova` : `Simulado no formato ${alvo.nome}: ${alvo.composicao || alvo.questoes + ' questões'}; use questões de banco (residência e Dermatologia), com tempo de prova`, min: dur, inst: alvo.inst, ano: pa ? pa.ano : null});
        add({tipo: 'correcao', titulo: 'Corrigir, registrar acertos por assunto e reler o que errou', min: arred(Math.min(90, resta))});
      }
      if (x.tipo === 'vespera') {
        const top = assuntos.filter(a => a.disciplina !== 'Inglês').sort((a, b) => ((b.porProva || {})[prox.inst] || b.peso) - ((a.porProva || {})[prox.inst] || a.peso)).slice(0, 5);
        add({tipo: 'revisao', titulo: `Revisão leve para ${prox.nome}: ${top.map(a => a.assunto).join(', ')}`, min: resta});
        continue;
      }
      if (x.tipo === 'revisao-geral') {
        const top = assuntos.filter(a => a.prioridade === 'alta' && a.disciplina !== 'Inglês').sort((a, b) => ((b.porProva || {})[prox.inst] || 0) - ((a.porProva || {})[prox.inst] || 0));
        const k = entre(x.data, primeira) === 4 ? 0 : 1, meio = Math.ceil(top.length / 2), sel = top.slice(k * meio, (k + 1) * meio);
        add({tipo: 'revisao', titulo: `Revisão geral dos assuntos de prioridade alta: ${sel.map(a => a.assunto).join(', ')}`, min: arred(resta * 0.6)});
        add({tipo: 'questoes', titulo: `Questões de provas anteriores desses assuntos`, min: resta});
        continue;
      }
      // dia de estudo
      const rev = (revisoes.get(x.data) || []);
      const capRev = Math.min(arred(x.min * 0.25), resta); let usadoRev = 0;
      for (const r of rev) {
        if (usadoRev + r.m > capRev) { const nd = soma(x.data, 1); if (nd < fim) (revisoes.get(nd) || revisoes.set(nd, []).get(nd)).push(r); continue; }
        add({tipo: 'revisao', titulo: `Revisar ${titulo(r.a)}, estudado há ${r.n} dia${r.n > 1 ? 's' : ''}`, min: r.m, assunto: r.a.id}); usadoRev += r.m;
      }
      if (ingles && /terça|sexta/.test(x.semana) && resta >= 30) add({tipo: 'ingles', titulo: 'Inglês: ler um resumo de artigo de Dermatologia e responder 5 perguntas', min: 30, assunto: 'ingles-compreensao-de-texto'});
      if (x.semana === 'sábado') x._margem = Math.min(arred(x.min * 0.25), resta);
      let conteudo = resta - (x._margem || 0);
      while (conteudo >= MIN_BLOCO * 2) {
        const item = proximoDa1a(prox);
        if (item) {
          let m = Math.min(item.resta, conteudo, 120);
          if (item.resta - m > 0 && item.resta - m < 60 && item.resta <= conteudo) m = item.resta; // não deixa sobra pequena para o dia seguinte
          if (m < item.resta && m < 45 && x.blocos.some(b => b.assunto === item.a.id)) break;
          const teo = m < 45 ? 0 : arred(m * 0.55), q = m - teo; // sobra curta vira só questões
          if (teo) add({tipo: 'teoria', titulo: `Estudar ${titulo(item.a)}`, min: teo, assunto: item.a.id});
          if (q) add({tipo: 'questoes', titulo: `Fazer questões de ${titulo(item.a)}`, min: q, assunto: item.a.id});
          item.resta -= m; conteudo -= m; dado[item.a.disciplina] = (dado[item.a.disciplina] || 0) + m; alocado[item.a.id] = (alocado[item.a.id] || 0) + m;
          if (item.resta <= 0) { porDisc[item.a.disciplina].shift(); fimPass1[item.a.id] = x.data; agendaRev(item.a, x.data); }
        } else {
          const a = proximoDa2a(prox); if (!a) break;
          const m = Math.min(90, conteudo);
          add({tipo: 'questoes', titulo: `Mais questões de ${titulo(a)}${fraco.has(a.id) ? ' (você está errando bastante aqui)' : ''}`, min: m, assunto: a.id});
          conteudo -= m; dado2[a.id] = (dado2[a.id] || 0) + m; alocado[a.id] = (alocado[a.id] || 0) + m;
        }
      }
      // junta teoria e questões do mesmo assunto no dia
      const junta = []; for (const b of x.blocos) { const j = (b.tipo === 'teoria' || b.tipo === 'questoes') && junta.find(y => y.tipo === b.tipo && y.assunto === b.assunto); if (j) j.min += b.min; else junta.push(b); } x.blocos = junta;
      if (x._margem) add({tipo: 'margem', titulo: 'Tempo livre: ponha em dia o que atrasou na semana (ou adiante a próxima)', min: x._margem});
      delete x._margem;
    }
    const naoCoube = Object.values(porDisc).flat().map(x => x.a.id);
    return {dias, inicio, fim, horasSemana, porDia, provas: provasOrd, alocado, fimPass1, naoCoube};
  }

  // resumo por semana e disciplina (minutos)
  function semanas(plano, assuntos) {
    const disc = Object.fromEntries(assuntos.map(a => [a.id, a.disciplina])); disc['ingles-compreensao-de-texto'] = 'Inglês';
    const out = [];
    plano.dias.forEach((d, i) => {
      const k = Math.floor(i / 7); const s = (out[k] ||= {de: d.data, ate: d.data, min: 0, porDisc: {}, porTipo: {}, provas: []}); s.ate = d.data;
      if (d.prova) s.provas.push(d.prova.nome);
      for (const b of d.blocos) { s.min += b.min; s.porTipo[b.tipo] = (s.porTipo[b.tipo] || 0) + b.min; const dd = b.assunto ? disc[b.assunto] : null; if (dd) s.porDisc[dd] = (s.porDisc[dd] || 0) + b.min; }
    });
    return out;
  }

  const h = m => { const hh = Math.floor(m / 60), mm = m % 60; return hh ? `${hh} h${mm ? ' ' + mm : ''}` : `${mm} min`; };
  const fD = s => s.split('-').reverse().slice(0, 2).join('/');
  const ROT = {estudo: 'Estudo', simulado: 'Simulado', 'simulado-semanal': 'Simulado da semana', vespera: 'Véspera de prova', 'revisao-geral': 'Revisão geral', prova: 'Prova', folga: 'Folga'};

  function markdown(plano, dados) {
    const sem = semanas(plano, dados.assuntos);
    let md = `# Cronograma até as provas\n\nDe ${fD(plano.inicio)} a ${fD(plano.fim)}, ${plano.horasSemana} h por semana (${h(plano.porDia)} por dia, todos os dias). Provas: ${plano.provas.map(p => `${p.nome} ${fD(p.data)}`).join(' · ')}.\n\n`;
    md += `Em cada dia de estudo: revisões espaçadas primeiro (até 25 % do dia), depois teoria e questões do assunto da vez. Sábado guarda 25 % do dia como margem para atrasos. Domingo é dia de simulado com prova anterior. Dois dias antes de cada prova, simulado no formato dela; na véspera, revisão leve.\n\n`;
    md += `## Semanas\n\n| Semana | Horas | Clínica Médica | Dermatologia | Inglês | Revisão | Simulado | Provas |\n|---|---|---|---|---|---|---|---|\n`;
    for (const s of sem) md += `| ${fD(s.de)} a ${fD(s.ate)} | ${h(s.min)} | ${h(s.porDisc['Clínica Médica'] || 0)} | ${h(s.porDisc['Dermatologia'] || 0)} | ${h(s.porDisc['Inglês'] || 0)} | ${h(s.porTipo.revisao || 0)} | ${h((s.porTipo.simulado || 0) + (s.porTipo.correcao || 0))} | ${s.provas.join(', ') || '—'} |\n`;
    const porAss = dados.assuntos.map(a => ({a, m: plano.alocado[a.id] || 0})).filter(x => x.m).sort((p, q) => q.m - p.m);
    md += `\n## Horas por assunto (teoria + questões, sem contar revisões)\n\n| Assunto | Disciplina | Prioridade | Horas |\n|---|---|---|---|\n${porAss.map(x => `| ${x.a.assunto} | ${x.a.disciplina} | ${x.a.prioridade} | ${h(x.m)} |`).join('\n')}\n`;
    if (plano.naoCoube.length) md += `\nNão couberam antes da 1ª prova (entram depois dela): ${plano.naoCoube.length} assuntos.\n`;
    md += `\n## Dia a dia\n`;
    for (const d of plano.dias) {
      md += `\n### ${d.semana}, ${fD(d.data)} · ${ROT[d.tipo]}${d.min ? ` · ${h(d.min)}` : ''}\n\n`;
      md += d.blocos.length ? d.blocos.map(b => `- ${b.min ? `**${h(b.min)}** ` : ''}${b.titulo}${b.link ? ` ([prova](${b.link})${b.gabarito ? `, [gabarito](${b.gabarito})` : ''})` : ''}`).join('\n') + '\n' : '- Descanso\n';
    }
    return md;
  }

  function markdownRevisoes(plano, dados) {
    const nome = Object.fromEntries(dados.assuntos.map(a => [a.id, a.assunto]));
    let md = `# Revisões e simulados\n\n## Revisões espaçadas\n\nCada assunto, ao terminar a primeira passada, ganha revisões 1, 7, 21 e 45 dias depois (20 a 30 minutos cada), até a última prova. Revisão é reler o resumo e refazer as questões que errou, não estudar de novo do zero.\n\n| Assunto | Termina a 1ª passada | Revisões |\n|---|---|---|\n`;
    const fimFmt = Object.entries(plano.fimPass1).sort((a, b) => a[1].localeCompare(b[1]));
    for (const [id, d] of fimFmt) md += `| ${nome[id] || id} | ${fD(d)} | ${[1, 7, 21, 45].map(n => { const r = new Date(d + 'T12:00:00Z'); r.setUTCDate(r.getUTCDate() + n); const s = r.toISOString().slice(0, 10); return s < plano.fim ? fD(s) : null; }).filter(Boolean).join(', ')} |\n`;
    md += `\n## Simulados\n\n| Data | Simulado | Duração |\n|---|---|---|\n`;
    for (const d of plano.dias) for (const b of d.blocos) if (b.tipo === 'simulado') md += `| ${d.semana}, ${fD(d.data)} | ${b.titulo} | ${h(b.min)} |\n`;
    md += `\nNo simulado: tempo de prova, sem consulta, gabarito só no fim. Na correção, registre no painel quantas acertou em cada assunto; o painel recalcula os pontos fracos e passa a dar mais tempo a eles.\n\n## Reta final de cada prova\n\n`;
    for (const p of plano.provas) md += `- **${p.nome} (${fD(p.data)}):** simulado no formato dela dois dias antes; véspera com revisão leve dos 5 assuntos que mais valem nela.${p.extra ? ' ' + p.extra + '.' : ''}\n`;
    return md;
  }

  const api = {monta, semanas, markdown, markdownRevisoes, h, fD, soma, entre};
  if (typeof module === 'object' && module.exports) module.exports = api; else raiz.Plano = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
