import { API_URL } from './config';

async function chamarApi(caminho, { metodo = 'GET', corpo, token } = {}) {
  const resposta = await fetch(`${API_URL}${caminho}`, {
    method: metodo,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: corpo ? JSON.stringify(corpo) : undefined,
  });

  const dados = await resposta.json().catch(() => ({}));

  if (!resposta.ok) {
    throw new Error(dados.erro || 'Erro na comunicação com o servidor.');
  }

  return dados;
}

export const api = {
  login: (cpf, senha) =>
    chamarApi('/auth/login.php', { metodo: 'POST', corpo: { cpf, senha } }),

  cadastrar: ({ nome, cpf, senha, tipo, cuidadorId, modo }) =>
    chamarApi('/auth/cadastro.php', {
      metodo: 'POST',
      corpo: { nome, cpf, senha, tipo, cuidadorId, modo },
    }),

  vincularIdosoExistente: ({ cpf, senha, cuidadorId, token }) =>
    chamarApi('/auth/cadastro.php', {
      metodo: 'POST',
      corpo: { cpf, senha, tipo: 'idoso', cuidadorId, modo: 'vincular' },
      token,
    }),

  listarIdosos: (cuidadorId, token) =>
    chamarApi(`/auth/listar_idosos.php?cuidadorId=${cuidadorId}`, { token }),

  salvarRespostas: (idosoId, respostas, token) =>
    chamarApi('/saude/salvar_respostas.php', {
      metodo: 'POST',
      corpo: { idosoId, respostas },
      token,
    }),

  listarRespostas: (idosoId, token) =>
    chamarApi(`/saude/listar_respostas.php?idosoId=${idosoId}`, { token }),
};
