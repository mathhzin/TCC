import { inferAll } from 'bayesjs';

const NOS_CARDIORRESPIRATORIOS = [
  'frequencia_cardiaca',
  'frequencia_respiratoria',
  'saturacao',
];

const NOS_ESTADO_CLINICO_GERAL = ['estado_cardiorrespiratorio', 'glicemia', 'temperatura', 'pressao'];
const NOS_CONDICOES_CLINICAS = [
  'hipertensao_arterial',
  'insuficiencia_cardiaca',
  'diabetes_mellitus',
];

function extrairNumero(texto) {
  if (texto === null || texto === undefined || texto === '') {
    return NaN;
  }

  const valor = String(texto)
    .replace(/°|C|c|bpm|rpm|\%|mmhg|mg\/dl|mg|dl|spo2|spo₂/gi, '')
    .replace(',', '.')
    .match(/-?\d+(?:\.\d+)?/);

  return valor ? Number(valor[0]) : NaN;
}

function extrairPressao(texto) {
  const match = String(texto ?? '').match(/(\d{1,3})\s*(?:\/|x|-)\s*(\d{1,3})/);

  if (!match) {
    return { sistolica: NaN, diastolica: NaN };
  }

  return {
    sistolica: Number(match[1]),
    diastolica: Number(match[2]),
  };
}

function classificarTemperatura(valor) {
  const numero = Number(valor);

  if (!Number.isFinite(numero)) {
    return null;
  }

  if (numero < 35 || numero > 38) {
    return 'alterada';
  }

  if (numero >= 36.5 && numero <= 37.2) {
    return 'normal';
  }

  return 'alterada';
}

function classificarPressao(sistolica, diastolica) {
  if (!Number.isFinite(sistolica) || !Number.isFinite(diastolica)) {
    return null;
  }

  if (sistolica > 130 || diastolica > 80 || sistolica < 90 || diastolica < 60) {
    return 'alterada';
  }

  return 'normal';
}

function classificarFrequenciaCardiaca(valor) {
  const numero = Number(valor);

  if (!Number.isFinite(numero)) {
    return null;
  }

  return numero >= 60 && numero <= 100 ? 'normal' : 'alterada';
}

function classificarFrequenciaRespiratoria(valor) {
  const numero = Number(valor);

  if (!Number.isFinite(numero)) {
    return null;
  }

  return numero >= 12 && numero <= 20 ? 'normal' : 'alterada';
}

function classificarSaturacao(valor) {
  const numero = Number(valor);

  if (!Number.isFinite(numero)) {
    return null;
  }

  return numero >= 95 ? 'normal' : 'alterada';
}

function classificarGlicemia(valor) {
  const numero = Number(valor);

  if (!Number.isFinite(numero)) {
    return null;
  }

  return numero >= 70 && numero <= 99 ? 'normal' : 'alterada';
}

function montarRedeBayesiana() {
  return {
    frequencia_cardiaca: {
      id: 'frequencia_cardiaca',
      states: ['normal', 'alterado'],
      parents: [],
      cpt: { alterado: 0.30, normal: 0.70 },
    },
    frequencia_respiratoria: {
      id: 'frequencia_respiratoria',
      states: ['normal', 'alterado'],
      parents: [],
      cpt: { alterado: 0.20, normal: 0.80 },
    },
    glicemia: {
      id: 'glicemia',
      states: ['normal', 'alterado'],
      parents: [],
      cpt: { alterado: 0.30, normal: 0.70 },
    },
    temperatura: {
      id: 'temperatura',
      states: ['normal', 'alterado'],
      parents: [],
      cpt: { alterado: 0.10, normal: 0.90 },
    },
    pressao: {
      id: 'pressao',
      states: ['normal', 'alterado'],
      parents: [],
      cpt: { alterado: 0.70, normal: 0.30 },
    },
    saturacao: {
      id: 'saturacao',
      states: ['normal', 'alterado'],
      parents: [],
      cpt: { alterado: 0.10, normal: 0.90 },
    },
    hipertensao_arterial: {
      id: 'hipertensao_arterial',
      states: ['ausente', 'presente'],
      parents: [],
      cpt: { presente: 0.55, ausente: 0.45 },
    },
    insuficiencia_cardiaca: {
      id: 'insuficiencia_cardiaca',
      states: ['ausente', 'presente'],
      parents: [],
      cpt: { presente: 0.14, ausente: 0.86 },
    },
    diabetes_mellitus: {
      id: 'diabetes_mellitus',
      states: ['ausente', 'presente'],
      parents: [],
      cpt: { presente: 0.20, ausente: 0.80 },
    },
    estado_cardiorrespiratorio: {
      id: 'estado_cardiorrespiratorio',
      states: ['normal', 'alterado'],
      parents: NOS_CARDIORRESPIRATORIOS,
      cpt: [
        { when: { frequencia_cardiaca: 'normal', frequencia_respiratoria: 'normal', saturacao: 'normal' }, then: { normal: 0.98, alterado: 0.02 } },
        { when: { frequencia_cardiaca: 'normal', frequencia_respiratoria: 'normal', saturacao: 'alterado' }, then: { normal: 0.20, alterado: 0.80 } },
        { when: { frequencia_cardiaca: 'normal', frequencia_respiratoria: 'alterado', saturacao: 'normal' }, then: { normal: 0.40, alterado: 0.60 } },
        { when: { frequencia_cardiaca: 'normal', frequencia_respiratoria: 'alterado', saturacao: 'alterado' }, then: { normal: 0.05, alterado: 0.95 } },
        { when: { frequencia_cardiaca: 'alterado', frequencia_respiratoria: 'normal', saturacao: 'normal' }, then: { normal: 0.50, alterado: 0.50 } },
        { when: { frequencia_cardiaca: 'alterado', frequencia_respiratoria: 'normal', saturacao: 'alterado' }, then: { normal: 0.05, alterado: 0.95 } },
        { when: { frequencia_cardiaca: 'alterado', frequencia_respiratoria: 'alterado', saturacao: 'normal' }, then: { normal: 0.10, alterado: 0.90 } },
        { when: { frequencia_cardiaca: 'alterado', frequencia_respiratoria: 'alterado', saturacao: 'alterado' }, then: { normal: 0.01, alterado: 0.99 } },
      ],
    },
    estado_clinico_geral: {
      id: 'estado_clinico_geral',
      states: ['normal', 'alterado'],
      parents: NOS_ESTADO_CLINICO_GERAL,
      cpt: [
        { when: { estado_cardiorrespiratorio: 'normal', glicemia: 'normal', temperatura: 'normal', pressao: 'normal' }, then: { normal: 0.95, alterado: 0.05 } },
        { when: { estado_cardiorrespiratorio: 'normal', glicemia: 'normal', temperatura: 'normal', pressao: 'alterado' }, then: { normal: 0.60, alterado: 0.40 } },
        { when: { estado_cardiorrespiratorio: 'normal', glicemia: 'normal', temperatura: 'alterado', pressao: 'normal' }, then: { normal: 0.60, alterado: 0.40 } },
        { when: { estado_cardiorrespiratorio: 'normal', glicemia: 'normal', temperatura: 'alterado', pressao: 'alterado' }, then: { normal: 0.30, alterado: 0.70 } },
        { when: { estado_cardiorrespiratorio: 'normal', glicemia: 'alterado', temperatura: 'normal', pressao: 'normal' }, then: { normal: 0.65, alterado: 0.35 } },
        { when: { estado_cardiorrespiratorio: 'normal', glicemia: 'alterado', temperatura: 'normal', pressao: 'alterado' }, then: { normal: 0.35, alterado: 0.65 } },
        { when: { estado_cardiorrespiratorio: 'normal', glicemia: 'alterado', temperatura: 'alterado', pressao: 'normal' }, then: { normal: 0.30, alterado: 0.70 } },
        { when: { estado_cardiorrespiratorio: 'normal', glicemia: 'alterado', temperatura: 'alterado', pressao: 'alterado' }, then: { normal: 0.10, alterado: 0.90 } },
        { when: { estado_cardiorrespiratorio: 'alterado', glicemia: 'normal', temperatura: 'normal', pressao: 'normal' }, then: { normal: 0.50, alterado: 0.50 } },
        { when: { estado_cardiorrespiratorio: 'alterado', glicemia: 'normal', temperatura: 'normal', pressao: 'alterado' }, then: { normal: 0.25, alterado: 0.75 } },
        { when: { estado_cardiorrespiratorio: 'alterado', glicemia: 'normal', temperatura: 'alterado', pressao: 'normal' }, then: { normal: 0.25, alterado: 0.75 } },
        { when: { estado_cardiorrespiratorio: 'alterado', glicemia: 'normal', temperatura: 'alterado', pressao: 'alterado' }, then: { normal: 0.10, alterado: 0.90 } },
        { when: { estado_cardiorrespiratorio: 'alterado', glicemia: 'alterado', temperatura: 'normal', pressao: 'normal' }, then: { normal: 0.25, alterado: 0.75 } },
        { when: { estado_cardiorrespiratorio: 'alterado', glicemia: 'alterado', temperatura: 'normal', pressao: 'alterado' }, then: { normal: 0.10, alterado: 0.90 } },
        { when: { estado_cardiorrespiratorio: 'alterado', glicemia: 'alterado', temperatura: 'alterado', pressao: 'normal' }, then: { normal: 0.10, alterado: 0.90 } },
        { when: { estado_cardiorrespiratorio: 'alterado', glicemia: 'alterado', temperatura: 'alterado', pressao: 'alterado' }, then: { normal: 0.02, alterado: 0.98 } },
      ],
    },
    vulnerabilidade_clinica: {
      id: 'vulnerabilidade_clinica',
      states: ['baixa', 'alta'],
      parents: NOS_CONDICOES_CLINICAS,
      cpt: [
        { when: { hipertensao_arterial: 'ausente', insuficiencia_cardiaca: 'ausente', diabetes_mellitus: 'ausente' }, then: { baixa: 0.98, alta: 0.02 } },
        { when: { hipertensao_arterial: 'ausente', insuficiencia_cardiaca: 'ausente', diabetes_mellitus: 'presente' }, then: { baixa: 0.75, alta: 0.25 } },
        { when: { hipertensao_arterial: 'ausente', insuficiencia_cardiaca: 'presente', diabetes_mellitus: 'ausente' }, then: { baixa: 0.30, alta: 0.70 } },
        { when: { hipertensao_arterial: 'ausente', insuficiencia_cardiaca: 'presente', diabetes_mellitus: 'presente' }, then: { baixa: 0.10, alta: 0.90 } },
        { when: { hipertensao_arterial: 'presente', insuficiencia_cardiaca: 'ausente', diabetes_mellitus: 'ausente' }, then: { baixa: 0.75, alta: 0.25 } },
        { when: { hipertensao_arterial: 'presente', insuficiencia_cardiaca: 'ausente', diabetes_mellitus: 'presente' }, then: { baixa: 0.40, alta: 0.60 } },
        { when: { hipertensao_arterial: 'presente', insuficiencia_cardiaca: 'presente', diabetes_mellitus: 'ausente' }, then: { baixa: 0.10, alta: 0.90 } },
        { when: { hipertensao_arterial: 'presente', insuficiencia_cardiaca: 'presente', diabetes_mellitus: 'presente' }, then: { baixa: 0.02, alta: 0.98 } },
      ],
    },
    necessidade_avaliacao_medica: {
      id: 'necessidade_avaliacao_medica',
      states: ['baixa', 'moderada', 'alta'],
      parents: ['estado_clinico_geral', 'vulnerabilidade_clinica'],
      cpt: [
        { when: { estado_clinico_geral: 'normal', vulnerabilidade_clinica: 'baixa' }, then: { baixa: 0.90, moderada: 0.08, alta: 0.02 } },
        { when: { estado_clinico_geral: 'normal', vulnerabilidade_clinica: 'alta' }, then: { baixa: 0.35, moderada: 0.50, alta: 0.15 } },
        { when: { estado_clinico_geral: 'alterado', vulnerabilidade_clinica: 'baixa' }, then: { baixa: 0.10, moderada: 0.60, alta: 0.30 } },
        { when: { estado_clinico_geral: 'alterado', vulnerabilidade_clinica: 'alta' }, then: { baixa: 0.02, moderada: 0.18, alta: 0.80 } },
      ],
    },
  };
}

function probabilidadeEmPercentual(resultado, no, estado) {
  return Math.round(Number(resultado[no][estado] || 0) * 100);
}

export function executarTesteSanidadeRede() {
  const rede = montarRedeBayesiana();
  const percentualNecessidade = (evidencias) => {
    const resultado = inferAll(rede, evidencias);
    return probabilidadeEmPercentual(resultado, 'necessidade_avaliacao_medica', 'alta');
  };

  const semEvidencia = percentualNecessidade({});
  const todosNormais = percentualNecessidade({
    temperatura: 'normal',
    pressao: 'normal',
    frequencia_cardiaca: 'normal',
    frequencia_respiratoria: 'normal',
    saturacao: 'normal',
    glicemia: 'normal',
    hipertensao_arterial: 'ausente',
    insuficiencia_cardiaca: 'ausente',
    diabetes_mellitus: 'ausente',
  });
  const todosAlterados = percentualNecessidade({
    temperatura: 'alterado',
    pressao: 'alterado',
    frequencia_cardiaca: 'alterado',
    frequencia_respiratoria: 'alterado',
    saturacao: 'alterado',
    glicemia: 'alterado',
    hipertensao_arterial: 'presente',
    insuficiencia_cardiaca: 'presente',
    diabetes_mellitus: 'presente',
  });

  const passou = todosNormais < semEvidencia && semEvidencia < todosAlterados;

  return {
    semEvidencia,
    todosNormais,
    todosAlterados,
    passou,
    mensagem: passou
      ? 'OK: necessidade(normal) < necessidade(sem evidência) < necessidade(alterado).'
      : 'FALHA: a ordem esperada da necessidade de avaliação não foi respeitada — revise CPT/priors.',
  };
}

function classificarCondicaoClinica(valor) {
  const normalizado = String(valor ?? '').trim().toLocaleLowerCase('pt-BR');
  if (normalizado === 'sim' || normalizado === 'presente') return 'presente';
  if (normalizado === 'nao' || normalizado === 'não' || normalizado === 'ausente') return 'ausente';
  return null;
}

export async function calcularInferenciaBayesiana(respostas) {
  const rede = montarRedeBayesiana();
  const pressaoValores = extrairPressao(String(respostas.pressao ?? ''));

  const status = {
    temperatura: classificarTemperatura(extrairNumero(respostas.temperatura)),
    pressao: classificarPressao(pressaoValores.sistolica, pressaoValores.diastolica),
    frequenciaCardiaca: classificarFrequenciaCardiaca(
      extrairNumero(respostas.frequencia_cardiaca)
    ),
    frequenciaRespiratoria: classificarFrequenciaRespiratoria(
      extrairNumero(respostas.frequencia_respiratoria)
    ),
    saturacao: classificarSaturacao(extrairNumero(respostas.saturacao)),
    glicemia: classificarGlicemia(extrairNumero(respostas.glicemia)),
    hipertensao_arterial: classificarCondicaoClinica(respostas.hipertensao_arterial),
    insuficiencia_cardiaca: classificarCondicaoClinica(respostas.insuficiencia_cardiaca),
    diabetes_mellitus: classificarCondicaoClinica(respostas.diabetes_mellitus),
  };

  const evidencias = {};
  if (status.temperatura !== null) evidencias.temperatura = status.temperatura === 'alterada' ? 'alterado' : 'normal';
  if (status.pressao !== null) evidencias.pressao = status.pressao === 'alterada' ? 'alterado' : 'normal';
  if (status.frequenciaCardiaca !== null) evidencias.frequencia_cardiaca = status.frequenciaCardiaca === 'alterada' ? 'alterado' : 'normal';
  if (status.frequenciaRespiratoria !== null) evidencias.frequencia_respiratoria = status.frequenciaRespiratoria === 'alterada' ? 'alterado' : 'normal';
  if (status.saturacao !== null) evidencias.saturacao = status.saturacao === 'alterada' ? 'alterado' : 'normal';
  if (status.glicemia !== null) evidencias.glicemia = status.glicemia === 'alterada' ? 'alterado' : 'normal';
  NOS_CONDICOES_CLINICAS.forEach((no) => {
    if (status[no] !== null) evidencias[no] = status[no];
  });

  const resultado = inferAll(rede, evidencias);
  const probabilidadeEstadoClinicoGeral = {
    alterado: probabilidadeEmPercentual(resultado, 'estado_clinico_geral', 'alterado'),
    normal: probabilidadeEmPercentual(resultado, 'estado_clinico_geral', 'normal'),
  };
  const probabilidadeVulnerabilidadeClinica = {
    alta: probabilidadeEmPercentual(resultado, 'vulnerabilidade_clinica', 'alta'),
    baixa: probabilidadeEmPercentual(resultado, 'vulnerabilidade_clinica', 'baixa'),
  };
  const probabilidadeNecessidadeAvaliacao = {
    baixa: probabilidadeEmPercentual(resultado, 'necessidade_avaliacao_medica', 'baixa'),
    moderada: probabilidadeEmPercentual(resultado, 'necessidade_avaliacao_medica', 'moderada'),
    alta: probabilidadeEmPercentual(resultado, 'necessidade_avaliacao_medica', 'alta'),
  };

  const percentualAlto = probabilidadeNecessidadeAvaliacao.alta;
  const percentualBaixo = probabilidadeNecessidadeAvaliacao.baixa;
  const nivelNecessidade = Object.entries(probabilidadeNecessidadeAvaliacao)
    .sort(([, percentualA], [, percentualB]) => percentualB - percentualA)[0][0];
  const classificacao = `necessidade de atendimento ${nivelNecessidade}`;

  return {
    percentualAlto,
    percentualBaixo,
    probabilidadeCardio: {
      alterado: probabilidadeEmPercentual(resultado, 'estado_cardiorrespiratorio', 'alterado'),
      normal: probabilidadeEmPercentual(resultado, 'estado_cardiorrespiratorio', 'normal'),
    },
    probabilidadeEstadoClinicoGeral,
    probabilidadeVulnerabilidadeClinica,
    probabilidadeNecessidadeAvaliacao,
    classificacao,
    indicadorGeral: probabilidadeEstadoClinicoGeral.alterado >= probabilidadeEstadoClinicoGeral.normal
      ? 'alterado'
      : 'normal',
    status,
    descricao:
      nivelNecessidade === 'alta'
        ? 'A estimativa considera o estado clínico geral e as condições crônicas informadas. Procure avaliação de um profissional de saúde.'
        : 'A estimativa considera os sinais vitais e as condições crônicas informadas; ela não substitui avaliação profissional.',
  };
}