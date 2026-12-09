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

  if (numero >= 36 && numero <= 37.5) {
    return 'normal';
  }

  return 'alterada';
}

function classificarPressao(sistolica, diastolica) {
  if (!Number.isFinite(sistolica) || !Number.isFinite(diastolica)) {
    return null;
  }

  if (sistolica > 140 || diastolica > 90 || sistolica < 90 || diastolica < 60) {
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
      cpt: { alterado: 0.425, normal: 0.575 },
    },
    frequencia_respiratoria: {
      id: 'frequencia_respiratoria',
      states: ['normal', 'alterado'],
      parents: [],
      cpt: { alterado: 0.3375, normal: 0.6625 },
    },
    glicemia: {
      id: 'glicemia',
      states: ['normal', 'alterado'],
      parents: [],
      cpt: { alterado: 0.525, normal: 0.475 },
    },
    temperatura: {
      id: 'temperatura',
      states: ['normal', 'alterado'],
      parents: [],
      cpt: { alterado: 0.1875, normal: 0.8125 },
    },
    pressao: {
      id: 'pressao',
      states: ['normal', 'alterado'],
      parents: [],
      cpt: { alterado: 0.6875, normal: 0.3125 },
    },
    saturacao: {
      id: 'saturacao',
      states: ['normal', 'alterado'],
      parents: [],
      cpt: { alterado: 0.375, normal: 0.625 },
    },
    hipertensao_arterial: {
      id: 'hipertensao_arterial',
      states: ['ausente', 'presente'],
      parents: [],
      cpt: { ausente: 0.2875, presente: 0.7125 },
    },
    insuficiencia_cardiaca: {
      id: 'insuficiencia_cardiaca',
      states: ['ausente', 'presente'],
      parents: [],
      cpt: { ausente: 0.815, presente: 0.185 },
    },
    diabetes_mellitus: {
      id: 'diabetes_mellitus',
      states: ['ausente', 'presente'],
      parents: [],
      cpt: { ausente: 0.65, presente: 0.35 },
    },
    estado_cardiorrespiratorio: {
      id: 'estado_cardiorrespiratorio',
      states: ['normal', 'alterado'],
      parents: NOS_CARDIORRESPIRATORIOS,
      cpt: [
        { when: { frequencia_cardiaca: 'normal', frequencia_respiratoria: 'normal', saturacao: 'normal' }, then: { normal: 0.9075, alterado: 0.0925 } },
        { when: { frequencia_cardiaca: 'normal', frequencia_respiratoria: 'normal', saturacao: 'alterado' }, then: { normal: 0.50, alterado: 0.50 } },
        { when: { frequencia_cardiaca: 'normal', frequencia_respiratoria: 'alterado', saturacao: 'normal' }, then: { normal: 0.55, alterado: 0.45 } },
        { when: { frequencia_cardiaca: 'normal', frequencia_respiratoria: 'alterado', saturacao: 'alterado' }, then: { normal: 0.2025, alterado: 0.7975 } },
        { when: { frequencia_cardiaca: 'alterado', frequencia_respiratoria: 'normal', saturacao: 'normal' }, then: { normal: 0.65, alterado: 0.35 } },
        { when: { frequencia_cardiaca: 'alterado', frequencia_respiratoria: 'normal', saturacao: 'alterado' }, then: { normal: 0.2875, alterado: 0.7125 } },
        { when: { frequencia_cardiaca: 'alterado', frequencia_respiratoria: 'alterado', saturacao: 'normal' }, then: { normal: 0.45, alterado: 0.55 } },
        { when: { frequencia_cardiaca: 'alterado', frequencia_respiratoria: 'alterado', saturacao: 'alterado' }, then: { normal: 0.0775, alterado: 0.9225 } },
      ],
    },
    estado_clinico_geral: {
      id: 'estado_clinico_geral',
      states: ['normal', 'alterado'],
      parents: NOS_ESTADO_CLINICO_GERAL,
      cpt: [
        { when: { estado_cardiorrespiratorio: 'normal', glicemia: 'normal', temperatura: 'normal', pressao: 'normal' }, then: { normal: 0.9575, alterado: 0.0425 } },
        { when: { estado_cardiorrespiratorio: 'normal', glicemia: 'normal', temperatura: 'normal', pressao: 'alterado' }, then: { normal: 0.7975, alterado: 0.2025 } },
        { when: { estado_cardiorrespiratorio: 'normal', glicemia: 'normal', temperatura: 'alterado', pressao: 'normal' }, then: { normal: 0.7500, alterado: 0.2500 } },
        { when: { estado_cardiorrespiratorio: 'normal', glicemia: 'normal', temperatura: 'alterado', pressao: 'alterado' }, then: { normal: 0.5625, alterado: 0.4375 } },
        { when: { estado_cardiorrespiratorio: 'normal', glicemia: 'alterado', temperatura: 'normal', pressao: 'normal' }, then: { normal: 0.6875, alterado: 0.3125 } },
        { when: { estado_cardiorrespiratorio: 'normal', glicemia: 'alterado', temperatura: 'normal', pressao: 'alterado' }, then: { normal: 0.5250, alterado: 0.4750 } },
        { when: { estado_cardiorrespiratorio: 'normal', glicemia: 'alterado', temperatura: 'alterado', pressao: 'normal' }, then: { normal: 0.5125, alterado: 0.4875 } },
        { when: { estado_cardiorrespiratorio: 'normal', glicemia: 'alterado', temperatura: 'alterado', pressao: 'alterado' }, then: { normal: 0.2800, alterado: 0.7200 } },
        { when: { estado_cardiorrespiratorio: 'alterado', glicemia: 'normal', temperatura: 'normal', pressao: 'normal' }, then: { normal: 0.4550, alterado: 0.5450 } },
        { when: { estado_cardiorrespiratorio: 'alterado', glicemia: 'normal', temperatura: 'normal', pressao: 'alterado' }, then: { normal: 0.3125, alterado: 0.6875 } },
        { when: { estado_cardiorrespiratorio: 'alterado', glicemia: 'normal', temperatura: 'alterado', pressao: 'normal' }, then: { normal: 0.4375, alterado: 0.5625 } },
        { when: { estado_cardiorrespiratorio: 'alterado', glicemia: 'normal', temperatura: 'alterado', pressao: 'alterado' }, then: { normal: 0.2750, alterado: 0.7250 } },
        { when: { estado_cardiorrespiratorio: 'alterado', glicemia: 'alterado', temperatura: 'normal', pressao: 'normal' }, then: { normal: 0.3625, alterado: 0.6375 } },
        { when: { estado_cardiorrespiratorio: 'alterado', glicemia: 'alterado', temperatura: 'normal', pressao: 'alterado' }, then: { normal: 0.2000, alterado: 0.8000 } },
        { when: { estado_cardiorrespiratorio: 'alterado', glicemia: 'alterado', temperatura: 'alterado', pressao: 'normal' }, then: { normal: 0.1625, alterado: 0.8375 } },
        { when: { estado_cardiorrespiratorio: 'alterado', glicemia: 'alterado', temperatura: 'alterado', pressao: 'alterado' }, then: { normal: 0.0450, alterado: 0.9550 } },
      ],
    },
    vulnerabilidade_clinica: {
      id: 'vulnerabilidade_clinica',
      states: ['baixa', 'alta'],
      parents: NOS_CONDICOES_CLINICAS,
      cpt: [
        { when: { hipertensao_arterial: 'ausente', insuficiencia_cardiaca: 'ausente', diabetes_mellitus: 'ausente' }, then: { baixa: 0.8575, alta: 0.1425 } },
        { when: { hipertensao_arterial: 'ausente', insuficiencia_cardiaca: 'ausente', diabetes_mellitus: 'presente' }, then: { baixa: 0.60, alta: 0.40 } },
        { when: { hipertensao_arterial: 'ausente', insuficiencia_cardiaca: 'presente', diabetes_mellitus: 'ausente' }, then: { baixa: 0.3125, alta: 0.6875 } },
        { when: { hipertensao_arterial: 'ausente', insuficiencia_cardiaca: 'presente', diabetes_mellitus: 'presente' }, then: { baixa: 0.18, alta: 0.82 } },
        { when: { hipertensao_arterial: 'presente', insuficiencia_cardiaca: 'ausente', diabetes_mellitus: 'ausente' }, then: { baixa: 0.7875, alta: 0.2125 } },
        { when: { hipertensao_arterial: 'presente', insuficiencia_cardiaca: 'ausente', diabetes_mellitus: 'presente' }, then: { baixa: 0.36, alta: 0.64 } },
        { when: { hipertensao_arterial: 'presente', insuficiencia_cardiaca: 'presente', diabetes_mellitus: 'ausente' }, then: { baixa: 0.20, alta: 0.80 } },
        { when: { hipertensao_arterial: 'presente', insuficiencia_cardiaca: 'presente', diabetes_mellitus: 'presente' }, then: { baixa: 0.045, alta: 0.955 } },
      ],
    },
    necessidade_avaliacao_medica: {
      id: 'necessidade_avaliacao_medica',
      states: ['baixa', 'moderada', 'alta'],
      parents: ['estado_clinico_geral', 'vulnerabilidade_clinica'],
      cpt: [
        { when: { estado_clinico_geral: 'normal', vulnerabilidade_clinica: 'baixa' }, then: { baixa: 0.85, moderada: 0.11, alta: 0.04 } },
        { when: { estado_clinico_geral: 'normal', vulnerabilidade_clinica: 'alta' }, then: { baixa: 0.3375, moderada: 0.35, alta: 0.3125 } },
        { when: { estado_clinico_geral: 'alterado', vulnerabilidade_clinica: 'baixa' }, then: { baixa: 0.1125, moderada: 0.30, alta: 0.5875 } },
        { when: { estado_clinico_geral: 'alterado', vulnerabilidade_clinica: 'alta' }, then: { baixa: 0.02, moderada: 0.115, alta: 0.865 } },
      ],
    },
  };
}

function probabilidadeEmPercentual(resultado, no, estado) {
  return Number((Number(resultado[no][estado] || 0) * 100).toFixed(2));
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