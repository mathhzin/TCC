import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { api } from '../api';
import { formatarCpf } from '../utils';
import { useTema } from '../context/ThemeContext';
import { SOMBRA } from '../theme';
import { calcularInferenciaBayesiana } from '../saude/inferenciaBayesiana';

const PERGUNTAS = [
  {
    chave: 'temperatura',
    rotulo: 'Temperatura',
    placeholder: 'Ex.: 36,8',
  },
  {
    chave: 'pressao',
    rotulo: 'Pressão',
    placeholder: 'Ex.: 120/80',
  },
  {
    chave: 'frequencia_cardiaca',
    rotulo: 'Frequência cardíaca',
    placeholder: 'Ex.: 72',
  },
  {
    chave: 'frequencia_respiratoria',
    rotulo: 'Frequência respiratória',
    placeholder: 'Ex.: 18',
  },
  {
    chave: 'saturacao',
    rotulo: 'Saturação',
    placeholder: 'Ex.: 97',
  },
  {
    chave: 'glicemia',
    rotulo: 'Glicemia',
    placeholder: 'Ex.: 95',
  },
];

const CONDICOES_CLINICAS = [
  { chave: 'hipertensao_arterial', rotulo: 'Hipertensão arterial' },
  { chave: 'insuficiencia_cardiaca', rotulo: 'Insuficiência cardíaca' },
  { chave: 'diabetes_mellitus', rotulo: 'Diabetes mellitus' },
];

const ROTULOS_STATUS = {
  temperatura: 'Temperatura',
  pressao: 'Pressão arterial',
  frequenciaCardiaca: 'Frequência cardíaca',
  frequenciaRespiratoria: 'Frequência respiratória',
  saturacao: 'Saturação de oxigênio',
  glicemia: 'Glicemia',
  hipertensao_arterial: 'Hipertensão arterial',
  insuficiencia_cardiaca: 'Insuficiência cardíaca',
  diabetes_mellitus: 'Diabetes mellitus',
};

function montarGrafoBayesiano(inferencia) {
  const PALETA = {
    normal: { fundo: '#D5F5E3', borda: '#2ecc71', texto: '#1e7e42' },
    alterada: { fundo: '#FADBD8', borda: '#e74c3c', texto: '#a93226' },
    moderada: { fundo: '#FCF3CF', borda: '#f1c40f', texto: '#8a6d00' },
    neutro: { fundo: '#EAECEE', borda: '#95a5a6', texto: '#5d6d7e' },
  };

  function corPorStatus(valor) {
    if (valor === null) return PALETA.neutro;
    return valor === 'normal' || valor === 'ausente' ? PALETA.normal : PALETA.alterada;
  }
  function textoPorStatus(valor) {
    if (valor === null) return 'Não informado';
    if (valor === 'presente') return 'Presente';
    if (valor === 'ausente') return 'Ausente';
    return valor;
  }

  function corPorNivel(nivel) {
    if (nivel === 'alta' || nivel === 'alterado') return PALETA.alterada;
    if (nivel === 'moderada') return PALETA.moderada;
    if (nivel === 'baixa' || nivel === 'normal') return PALETA.normal;
    return PALETA.neutro;
  }

  const nosCardio = [
    {
      id: 'frequencia_cardiaca',
      label: 'FC',
      valor: textoPorStatus(inferencia.status.frequenciaCardiaca),
      ...corPorStatus(inferencia.status.frequenciaCardiaca),
    },
    {
      id: 'frequencia_respiratoria',
      label: 'FR',
      valor: textoPorStatus(inferencia.status.frequenciaRespiratoria),
      ...corPorStatus(inferencia.status.frequenciaRespiratoria),
    },
    {
      id: 'saturacao',
      label: 'Saturação',
      valor: textoPorStatus(inferencia.status.saturacao),
      ...corPorStatus(inferencia.status.saturacao),
    },
  ];

  const cardioAlterado = inferencia.probabilidadeCardio.alterado >= inferencia.probabilidadeCardio.normal;
  const corCardio = cardioAlterado ? PALETA.alterada : PALETA.normal;
  const noCardio = {
    id: 'estado_cardiorrespiratorio',
    label: 'Estado cardiorresp.',
    valor: `alterado ${inferencia.probabilidadeCardio.alterado}% · normal ${inferencia.probabilidadeCardio.normal}%`,
    ...corCardio,
  };

  const nosGerais = [
    {
      id: 'estado_cardiorrespiratorio_ref',
      label: 'Estado cardio.',
      valor: cardioAlterado ? 'alterado' : 'normal',
      referencia: true,
      ...corCardio,
    },
    {
      id: 'pressao',
      label: 'Pressão',
      valor: textoPorStatus(inferencia.status.pressao),
      ...corPorStatus(inferencia.status.pressao),
    },
    {
      id: 'temperatura',
      label: 'Temperatura',
      valor: textoPorStatus(inferencia.status.temperatura),
      ...corPorStatus(inferencia.status.temperatura),
    },
    {
      id: 'glicemia',
      label: 'Glicemia',
      valor: textoPorStatus(inferencia.status.glicemia),
      ...corPorStatus(inferencia.status.glicemia),
    },
  ];

  const estadoClinicoAlterado =
    inferencia.probabilidadeEstadoClinicoGeral.alterado >= inferencia.probabilidadeEstadoClinicoGeral.normal;
  const noEstadoClinicoGeral = {
    id: 'estado_clinico_geral',
    label: 'Estado clínico geral',
    valor: `alterado ${inferencia.probabilidadeEstadoClinicoGeral.alterado}% · normal ${inferencia.probabilidadeEstadoClinicoGeral.normal}%`,
    ...corPorNivel(estadoClinicoAlterado ? 'alterado' : 'normal'),
  };

  const nosCondicoes = CONDICOES_CLINICAS.map((condicao) => ({
    id: condicao.chave,
    label: condicao.rotulo,
    valor: textoPorStatus(inferencia.status[condicao.chave]),
    ...corPorStatus(inferencia.status[condicao.chave]),
  }));

  const vulnerabilidadeAlta = inferencia.probabilidadeVulnerabilidadeClinica.alta >=
    inferencia.probabilidadeVulnerabilidadeClinica.baixa;
  const noVulnerabilidadeClinica = {
    id: 'vulnerabilidade_clinica',
    label: 'Vulnerabilidade clínica',
    valor: `alta ${inferencia.probabilidadeVulnerabilidadeClinica.alta}% · baixa ${inferencia.probabilidadeVulnerabilidadeClinica.baixa}%`,
    ...corPorNivel(vulnerabilidadeAlta ? 'alta' : 'baixa'),
  };

  const nivelNecessidade = inferencia.classificacao.replace('necessidade de atendimento ', '');
  const noNecessidadeAvaliacao = {
    id: 'necessidade_avaliacao_medica',
    label: 'Necessidade de atendimento médico',
    valor: nivelNecessidade,
    ...corPorNivel(nivelNecessidade),
  };

  return {
    nosCardio,
    noCardio,
    nosGerais,
    noEstadoClinicoGeral,
    nosCondicoes,
    noVulnerabilidadeClinica,
    noNecessidadeAvaliacao,
    probabilidade: {
      alta: inferencia.probabilidadeNecessidadeAvaliacao.alta,
      moderada: inferencia.probabilidadeNecessidadeAvaliacao.moderada,
      baixa: inferencia.probabilidadeNecessidadeAvaliacao.baixa,
    },
  };
}

export default function MainFormScreen({ route, navigation }) {
  const { usuario, token } = route.params;
  const ehCuidador = usuario.tipo === 'cuidador';

  const { cores, modoEscuro, alternarTema } = useTema();
  const { width } = useWindowDimensions();
  const compacto = width < 600;
  const estilos = criarEstilos(cores, compacto);
  const renderizarNosPais = (nos, estiloColuna = estilos.grafoColunaPaiQuad) => nos.map((nodo) => (
    <View key={nodo.id} style={estiloColuna}>
      <View
        style={[
          estilos.grafoNo,
          estilos.grafoNoPequeno,
          { backgroundColor: nodo.fundo, borderColor: nodo.borda },
        ]}
      >
        <Text style={[estilos.grafoNoTextoPequeno, { color: nodo.texto }]}>{nodo.label}</Text>
        <Text style={[estilos.grafoNoValorPequeno, { color: nodo.texto }]}>{nodo.valor}</Text>
      </View>
      <View style={estilos.grafoConector}>
        <View style={estilos.grafoConectorLinha} />
        <Text style={estilos.grafoConectorSeta}>▼</Text>
      </View>
    </View>
  ));

  const renderizarNoFilho = (nodo) => (
    <View style={estilos.grafoLinhaFilho}>
      <View
        style={[
          estilos.grafoNo,
          estilos.grafoNoIntermediario,
          { backgroundColor: nodo.fundo, borderColor: nodo.borda },
        ]}
      >
        <Text style={[estilos.grafoNoTexto, { color: nodo.texto }]}>{nodo.label}</Text>
        <Text style={[estilos.grafoNoValor, { color: nodo.texto }]}>{nodo.valor}</Text>
      </View>
    </View>
  );

  const [idosos, setIdosos] = useState([]);
  const [idosoSelecionado, setIdosoSelecionado] = useState(
    ehCuidador ? null : usuario.id
  );
  const [carregandoIdosos, setCarregandoIdosos] = useState(ehCuidador);
  const [respostas, setRespostas] = useState({});
  const [resultadoTeste, setResultadoTeste] = useState(null);
  const [grafoResultado, setGrafoResultado] = useState(null);
  const [resultadosPorIdoso, setResultadosPorIdoso] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [mostrarFormularioIdoso, setMostrarFormularioIdoso] = useState(false);
  const [modoCadastroIdoso, setModoCadastroIdoso] = useState('criar');
  const [novoIdoso, setNovoIdoso] = useState({ nome: '', cpf: '', senha: '' });
  const [criandoIdoso, setCriandoIdoso] = useState(false);
  const envioEmAndamento = useRef(false);
  const ultimoEnvio = useRef(null);

  useEffect(() => {
    if (ehCuidador) {
      carregarIdosos();
    }
  }, []);

  useEffect(() => {
    setRespostas({});
    const resultadoDoIdoso = idosoSelecionado
      ? resultadosPorIdoso[idosoSelecionado] || null
      : null;
    setResultadoTeste(resultadoDoIdoso);
    setGrafoResultado(
      resultadoDoIdoso ? montarGrafoBayesiano(resultadoDoIdoso) : null
    );
    ultimoEnvio.current = null;
  }, [idosoSelecionado, resultadosPorIdoso]);

  async function carregarIdosos() {
    try {
      setCarregandoIdosos(true);
      const { idosos: lista } = await api.listarIdosos(usuario.id, token);
      setIdosos(lista);
      if (lista.length > 0 && !lista.some((idoso) => idoso.id === idosoSelecionado)) {
        setIdosoSelecionado(lista[0].id);
      }
    } catch (erro) {
      Alert.alert('Erro', erro.message);
    } finally {
      setCarregandoIdosos(false);
    }
  }

  function atualizarResposta(chave, valor) {
    setRespostas((atual) => ({ ...atual, [chave]: valor }));
  }

  async function handleCriarIdoso() {
    if (!novoIdoso.nome || !novoIdoso.cpf || !novoIdoso.senha) {
      Alert.alert('Atenção', 'Preencha nome, CPF e senha do idoso.');
      return;
    }

    try {
      setCriandoIdoso(true);
      const { usuario: idosoCriado } = await api.cadastrar({
        nome: novoIdoso.nome,
        cpf: novoIdoso.cpf,
        senha: novoIdoso.senha,
        tipo: 'idoso',
        cuidadorId: usuario.id,
      });

      setNovoIdoso({ nome: '', cpf: '', senha: '' });
      setMostrarFormularioIdoso(false);
      setModoCadastroIdoso('criar');
      await carregarIdosos();
      setIdosoSelecionado(idosoCriado.id);
      Alert.alert('Sucesso', `${idosoCriado.nome} foi vinculado à sua conta.`);
    } catch (erro) {
      Alert.alert('Erro ao criar idoso', erro.message);
    } finally {
      setCriandoIdoso(false);
    }
  }

  async function handleVincularIdosoExistente() {
    if (!novoIdoso.cpf || !novoIdoso.senha) {
      Alert.alert('Atenção', 'Digite o CPF e a senha do idoso já cadastrado.');
      return;
    }

    try {
      setCriandoIdoso(true);
      const { usuario: idosoVinculado } = await api.vincularIdosoExistente({
        cpf: novoIdoso.cpf,
        senha: novoIdoso.senha,
        cuidadorId: usuario.id,
        token,
      });

      setNovoIdoso({ nome: '', cpf: '', senha: '' });
      setMostrarFormularioIdoso(false);
      setModoCadastroIdoso('criar');
      await carregarIdosos();
      setIdosoSelecionado(idosoVinculado.id);
      Alert.alert('Sucesso', `${idosoVinculado.nome} foi vinculado à sua conta.`);
    } catch (erro) {
      Alert.alert('Erro ao vincular idoso', erro.message);
    } finally {
      setCriandoIdoso(false);
    }
  }

  async function handleEnviar() {
    if (envioEmAndamento.current) {
      return;
    }

    if (!idosoSelecionado) {
      Alert.alert('Atenção', 'Selecione um idoso antes de enviar.');
      return;
    }

    const assinaturaEnvio = JSON.stringify({ idosoId: idosoSelecionado, respostas });
    const agora = Date.now();
    if (
      ultimoEnvio.current?.assinatura === assinaturaEnvio &&
      agora - ultimoEnvio.current.horario < 5000
    ) {
      Alert.alert('Atenção', 'Essas respostas já foram enviadas.');
      return;
    }

    envioEmAndamento.current = true;

    try {
      setEnviando(true);

      const inferencia = await calcularInferenciaBayesiana(respostas);

      setResultadoTeste(inferencia);
      setGrafoResultado(montarGrafoBayesiano(inferencia));
      setResultadosPorIdoso((atuais) => ({
        ...atuais,
        [idosoSelecionado]: inferencia,
      }));

      await api.salvarRespostas(
        idosoSelecionado,
        {
          ...respostas,
          resultado: inferencia,
        },
        token
      );

      ultimoEnvio.current = {
        assinatura: assinaturaEnvio,
        horario: Date.now(),
      };
      Alert.alert(
        'Sucesso',
        `Resultado calculado e salvo com sucesso!\n\nNecessidade de atendimento: ${inferencia.classificacao.replace('necessidade de atendimento ', '')}`
      );

      setRespostas({});

    } catch (erro) {
      Alert.alert(
        'Erro',
        `Não foi possível salvar as respostas.\n\n${erro.message}`
      );

    } finally {
      envioEmAndamento.current = false;
      setEnviando(false);
    }
  }

  function handleSair() {
    navigation.replace('Login');
  }

  return (
    <View style={estilos.tela}>
      <View style={estilos.header}>
        <Text style={estilos.headerTitulo} numberOfLines={1}>
          Avaliação
        </Text>

        <View style={[estilos.headerLado, estilos.headerLadoDireito]}>
          <TouchableOpacity
            style={estilos.botaoTema}
            onPress={() => navigation.navigate('Ajuda')}
            accessibilityRole="button"
            accessibilityLabel="Abrir ajuda"
            hitSlop={8}
          >
            <MaterialCommunityIcons name="help-circle-outline" size={22} color={cores.texto} />
          </TouchableOpacity>
          <View style={estilos.temaContainer}>
            <TouchableOpacity
              style={estilos.botaoTema}
              onPress={alternarTema}
              accessibilityRole="button"
              accessibilityLabel={modoEscuro ? 'Ativar tema claro' : 'Ativar tema escuro'}
              hitSlop={8}
            >
              <MaterialCommunityIcons
                name={modoEscuro ? 'weather-night' : 'weather-sunny'}
                size={22}
                color={cores.texto}
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={estilos.botaoSairArea} onPress={handleSair}>
            <Text style={estilos.botaoSair}>Sair</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={estilos.container}>
        <Text style={estilos.saudacao}>Olá, {usuario.nome.split(' ')[0]}</Text>
        <Text style={estilos.subtitulo}>
          Para iniciar, preencha os campos abaixo com as medidas de saúde e clique em "Enviar".
        </Text>

        {ehCuidador && (
          <View style={estilos.secaoIdoso}>
            <Text style={estilos.rotulo}>Idoso</Text>

            {carregandoIdosos ? (
              <ActivityIndicator color={cores.texto} />
            ) : idosos.length === 0 ? (
              <View>
                <Text style={estilos.ajuda}>
                  Você ainda não cadastrou nenhum idoso.
                </Text>
                <TouchableOpacity
                  style={estilos.botaoAdicionar}
                  onPress={() => setMostrarFormularioIdoso((atual) => !atual)}
                >
                  <Text style={estilos.botaoAdicionarTexto}>Adicionar idoso</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View>
                <View style={estilos.listaIdosos}>
                  {idosos.map((idoso) => (
                    <TouchableOpacity
                      key={idoso.id}
                      style={[
                        estilos.chipIdoso,
                        idosoSelecionado === idoso.id && estilos.chipIdosoSelecionado,
                      ]}
                      onPress={() => setIdosoSelecionado(idoso.id)}
                      activeOpacity={0.85}
                    >
                      <Text
                        style={[
                          estilos.chipIdosoTexto,
                          idosoSelecionado === idoso.id &&
                            estilos.chipIdosoTextoSelecionado,
                        ]}
                      >
                        {idoso.nome}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <TouchableOpacity
                  style={estilos.botaoAdicionar}
                  onPress={() => setMostrarFormularioIdoso((atual) => !atual)}
                >
                  <Text style={estilos.botaoAdicionarTexto}>Adicionar idoso</Text>
                </TouchableOpacity>
              </View>
            )}

            {mostrarFormularioIdoso && (
              <View style={estilos.formularioIdoso}>
                <Text style={estilos.rotulo}>Adicionar idoso</Text>

                <View style={estilos.opcoesCadastroIdoso}>
                  <TouchableOpacity
                    style={[
                      estilos.botaoOpcao,
                      modoCadastroIdoso === 'criar' && estilos.botaoOpcaoAtivo,
                    ]}
                    onPress={() => setModoCadastroIdoso('criar')}
                  >
                    <Text
                      style={[
                        estilos.botaoOpcaoTexto,
                        modoCadastroIdoso === 'criar' && estilos.botaoOpcaoTextoAtivo,
                      ]}
                    >
                      Criar
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      estilos.botaoOpcao,
                      modoCadastroIdoso === 'adicionar' && estilos.botaoOpcaoAtivo,
                    ]}
                    onPress={() => setModoCadastroIdoso('adicionar')}
                  >
                    <Text
                      style={[
                        estilos.botaoOpcaoTexto,
                        modoCadastroIdoso === 'adicionar' && estilos.botaoOpcaoTextoAtivo,
                      ]}
                    >
                      Adicionar
                    </Text>
                  </TouchableOpacity>
                </View>

                {modoCadastroIdoso === 'criar' ? (
                  <>
                    <TextInput
                      style={estilos.inputIdoso}
                      placeholder="Nome completo"
                      placeholderTextColor={cores.textoTerciario}
                      accessibilityLabel="Nome completo"
                      value={novoIdoso.nome}
                      onChangeText={(valor) =>
                        setNovoIdoso((atual) => ({ ...atual, nome: valor }))
                      }
                    />
                    <TextInput
                      style={estilos.inputIdoso}
                      placeholder="CPF"
                      placeholderTextColor={cores.textoTerciario}
                      accessibilityLabel="CPF do idoso"
                      keyboardType="numeric"
                      value={novoIdoso.cpf}
                      onChangeText={(valor) =>
                        setNovoIdoso((atual) => ({
                          ...atual,
                          cpf: formatarCpf(valor),
                        }))
                      }
                      maxLength={14}
                    />
                    <TextInput
                      style={estilos.inputIdoso}
                      placeholder="Senha"
                      placeholderTextColor={cores.textoTerciario}
                      accessibilityLabel="Senha do idoso"
                      secureTextEntry
                      value={novoIdoso.senha}
                      onChangeText={(valor) =>
                        setNovoIdoso((atual) => ({ ...atual, senha: valor }))
                      }
                    />

                    <View style={estilos.acoesFormularioIdoso}>
                      <TouchableOpacity
                        style={estilos.botaoCancelar}
                        onPress={() => {
                          setMostrarFormularioIdoso(false);
                          setModoCadastroIdoso('criar');
                          setNovoIdoso({ nome: '', cpf: '', senha: '' });
                        }}
                      >
                        <Text style={estilos.botaoCancelarTexto}>Cancelar</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={estilos.botaoConfirmar}
                        onPress={handleCriarIdoso}
                        disabled={criandoIdoso}
                      >
                        <Text style={estilos.botaoConfirmarTexto}>
                          {criandoIdoso ? 'Salvando...' : 'Salvar idoso'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </>
                ) : (
                  <>
                    <TextInput
                      style={estilos.inputIdoso}
                      placeholder="CPF do idoso já cadastrado"
                      placeholderTextColor={cores.textoTerciario}
                      accessibilityLabel="CPF do idoso já cadastrado"
                      keyboardType="numeric"
                      value={novoIdoso.cpf}
                      onChangeText={(valor) =>
                        setNovoIdoso((atual) => ({
                          ...atual,
                          cpf: formatarCpf(valor),
                        }))
                      }
                      maxLength={14}
                    />
                    <TextInput
                      style={estilos.inputIdoso}
                      placeholder="Senha do idoso"
                      placeholderTextColor={cores.textoTerciario}
                      accessibilityLabel="Senha do idoso"
                      secureTextEntry
                      value={novoIdoso.senha}
                      onChangeText={(valor) =>
                        setNovoIdoso((atual) => ({ ...atual, senha: valor }))
                      }
                    />

                    <View style={estilos.acoesFormularioIdoso}>
                      <TouchableOpacity
                        style={estilos.botaoCancelar}
                        onPress={() => {
                          setMostrarFormularioIdoso(false);
                          setModoCadastroIdoso('criar');
                          setNovoIdoso({ nome: '', cpf: '', senha: '' });
                        }}
                      >
                        <Text style={estilos.botaoCancelarTexto}>Cancelar</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={estilos.botaoConfirmar}
                        onPress={handleVincularIdosoExistente}
                        disabled={criandoIdoso}
                      >
                        <Text style={estilos.botaoConfirmarTexto}>
                          {criandoIdoso ? 'Vinculando...' : 'Adicionar'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </>
                )}
              </View>
            )}
          </View>
        )}

        <TouchableOpacity
          style={estilos.atalhoHistorico}
          onPress={() => navigation.navigate('Historico', {
            idosoId: idosoSelecionado,
            idosoNome: idosos.find((idoso) => idoso.id === idosoSelecionado)?.nome,
            token,
          })}
          accessibilityRole="button"
          accessibilityLabel="Abrir página do histórico de saúde"
          activeOpacity={0.8}
        >
          <View style={estilos.atalhoHistoricoIcone}>
            <MaterialCommunityIcons name="history" size={22} color={cores.texto} />
          </View>
          <View style={estilos.atalhoHistoricoTextoContainer}>
            <Text style={estilos.atalhoHistoricoTitulo}>Histórico</Text>
            <Text style={estilos.atalhoHistoricoDescricao}>Consultar registros de saúde</Text>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={22} color={cores.textoSecundario} />
        </TouchableOpacity>

        <View style={estilos.cartao}>
          <Text style={estilos.cartaoTitulo}>Medidas de saúde</Text>

          <View style={estilos.tabela}>
            {!compacto && (
              <View style={estilos.linhaCabecalho}>
                <Text style={estilos.colunaCabecalhoPergunta}>Pergunta</Text>
                <Text style={estilos.colunaCabecalhoResposta}>Resposta</Text>
              </View>
            )}

            {PERGUNTAS.map((pergunta, indice) => (
              <View
                key={pergunta.chave}
                style={[
                  estilos.linha,
                  compacto && estilos.linhaCompacta,
                  indice % 2 === 1 && estilos.linhaAlternada,
                ]}
              >
                <Text
                  style={[
                    estilos.colunaPergunta,
                    compacto && estilos.colunaPerguntaCompacta,
                  ]}
                >
                  {pergunta.rotulo}
                </Text>
                <TextInput
                  style={[
                    estilos.colunaResposta,
                    compacto && estilos.colunaRespostaCompacta,
                  ]}
                  placeholder={pergunta.placeholder}
                  placeholderTextColor={cores.textoTerciario}
                  accessibilityLabel={pergunta.rotulo}
                  value={respostas[pergunta.chave] || ''}
                  onChangeText={(valor) => atualizarResposta(pergunta.chave, valor)}
                />
              </View>
            ))}
          </View>

          <Text style={estilos.subtituloCondicoes}>Condições de saúde</Text>
          <Text style={estilos.ajudaCondicoes}>
            Tem alguma destas condições? Marque Sim ou Não. Se não souber,
            deixe sem resposta.
          </Text>
          <View style={estilos.tabela}>
            {CONDICOES_CLINICAS.map((condicao, indice) => (
              <View
                key={condicao.chave}
                style={[
                  estilos.linhaCondicao,
                  compacto && estilos.linhaCondicaoCompacta,
                  indice % 2 === 1 && estilos.linhaAlternada,
                ]}
              >
                <Text
                  style={[
                    estilos.colunaPergunta,
                    compacto && estilos.colunaPerguntaCompacta,
                  ]}
                >
                  {condicao.rotulo}
                </Text>
                <View style={estilos.opcoesCondicao}>
                  {['sim', 'nao'].map((valor) => {
                    const selecionado = respostas[condicao.chave] === valor;
                    return (
                      <TouchableOpacity
                        key={valor}
                        style={[
                          estilos.opcaoCondicao,
                          selecionado && estilos.opcaoCondicaoSelecionada,
                        ]}
                        onPress={() => atualizarResposta(
                          condicao.chave,
                          selecionado ? null : valor
                        )}
                        accessibilityRole="radio"
                        accessibilityState={{ selected: selecionado }}
                        accessibilityLabel={`${condicao.rotulo}: ${valor === 'sim' ? 'Sim' : 'Não'}`}
                      >
                        <Text
                          style={[
                            estilos.opcaoCondicaoTexto,
                            selecionado && estilos.opcaoCondicaoTextoSelecionada,
                          ]}
                        >
                          {valor === 'sim' ? 'Sim' : 'Não'}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            ))}
          </View>
        </View>

        <TouchableOpacity
          style={estilos.botao}
          onPress={handleEnviar}
          disabled={enviando}
          activeOpacity={0.85}
        >
          {enviando ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={estilos.botaoTexto}>Enviar respostas</Text>
          )}
        </TouchableOpacity>

        {resultadoTeste && (
          <View style={estilos.resultadoTeste}>
            <Text style={estilos.resultadoTitulo}>Resultado do teste</Text>
            <Text style={estilos.resultadoTexto}>
              Estado clínico geral: {resultadoTeste.indicadorGeral}
            </Text>
            <Text style={estilos.resultadoTexto}>
              Vulnerabilidade clínica: {resultadoTeste.probabilidadeVulnerabilidadeClinica.alta >= resultadoTeste.probabilidadeVulnerabilidadeClinica.baixa ? 'alta' : 'baixa'}
            </Text>
            <Text style={estilos.resultadoTexto}>
              Necessidade de atendimento médico: {resultadoTeste.classificacao.replace('necessidade de atendimento ', '')}
            </Text>

            {Object.entries(resultadoTeste.status).map(([chave, valor]) => {
              const valorFormatado = valor === null
                ? 'Não informado'
                : `${valor.charAt(0).toLocaleUpperCase('pt-BR')}${valor.slice(1)}`;

              return (
                <Text key={chave} style={estilos.resultadoStatus}>
                  {ROTULOS_STATUS[chave] || chave}: {valorFormatado}
                </Text>
              );
            })}

            <Text style={estilos.resultadoDescricao}>{resultadoTeste.descricao}</Text>
          </View>
        )}

        {grafoResultado && (
          <View style={estilos.grafoContainer}>
            <Text style={estilos.grafoTitulo}>Resumo da avaliação</Text>

            <View style={estilos.grafoArea}>
              <View style={estilos.grafoLinhaPais}>
                {renderizarNosPais(grafoResultado.nosCardio, estilos.grafoColunaPai)}
              </View>
              {renderizarNoFilho(grafoResultado.noCardio)}

              <View style={estilos.grafoEspaco} />
              <Text style={estilos.grafoLegendaGrupo}>
                Estado clínico geral
              </Text>
              <View style={estilos.grafoLinhaPais}>
                {renderizarNosPais(grafoResultado.nosGerais)}
              </View>
              {renderizarNoFilho(grafoResultado.noEstadoClinicoGeral)}

              <View style={estilos.grafoEspaco} />
              <Text style={estilos.grafoLegendaGrupo}>
                Vulnerabilidade clínica
              </Text>
              <View style={estilos.grafoLinhaPais}>
                {renderizarNosPais(grafoResultado.nosCondicoes, estilos.grafoColunaPai)}
              </View>
              {renderizarNoFilho(grafoResultado.noVulnerabilidadeClinica)}

              <View style={estilos.grafoEspaco} />
              <Text style={estilos.grafoLegendaGrupo}>
                Necessidade de atendimento médico
              </Text>
              <View style={estilos.grafoLinhaPais}>
                {renderizarNosPais([
                  grafoResultado.noEstadoClinicoGeral,
                  grafoResultado.noVulnerabilidadeClinica,
                ], estilos.grafoColunaPaiDuo)}
              </View>
              {renderizarNoFilho(grafoResultado.noNecessidadeAvaliacao)}
            </View>

            <View style={estilos.grafoBarraLabel}>
              <Text style={estilos.grafoBarraLabelTexto}>
                Alta {grafoResultado.probabilidade.alta}%
              </Text>
              <Text style={estilos.grafoBarraLabelTexto}>
                Moderada {grafoResultado.probabilidade.moderada}%
              </Text>
              <Text style={estilos.grafoBarraLabelTexto}>
                Baixa {grafoResultado.probabilidade.baixa}%
              </Text>
            </View>
            <View style={estilos.grafoBarraContainer}>
              <View
                style={[
                  estilos.grafoBarraSegmento,
                  { flex: Math.max(grafoResultado.probabilidade.alta, 0.001), backgroundColor: '#e74c3c' },
                ]}
              />
              <View
                style={[
                  estilos.grafoBarraSegmento,
                  { flex: Math.max(grafoResultado.probabilidade.moderada, 0.001), backgroundColor: '#f1c40f' },
                ]}
              />
              <View
                style={[
                  estilos.grafoBarraSegmento,
                  { flex: Math.max(grafoResultado.probabilidade.baixa, 0.001), backgroundColor: '#2ecc71' },
                ]}
              />
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function criarEstilos(cores, compacto) {
  return StyleSheet.create({
    tela: {
      flex: 1,
      backgroundColor: cores.fundo,
    },
    header: {
      backgroundColor: cores.superficie,
      borderBottomWidth: 1,
      borderBottomColor: cores.borda,
      minHeight: 60,
      paddingVertical: 8,
      paddingHorizontal: 12,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      ...SOMBRA,
    },
    headerTitulo: {
      flex: 1,
      minWidth: 0,
      fontSize: 16,
      fontWeight: '700',
      color: cores.texto,
      textAlign: 'left',
      marginRight: 6,
    },
    headerLadoDireito: {
      flexShrink: 0,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: 2,
    },
    temaContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    botaoTema: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },
    botaoSair: {
      color: cores.perigo,
      fontSize: 13,
      fontWeight: '600',
    },
    botaoSairArea: {
      minWidth: 34,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
      marginLeft: 2,
    },
    container: {
      width: '100%',
      paddingHorizontal: compacto ? 12 : 24,
      paddingTop: compacto ? 16 : 24,
      paddingBottom: 48,
    },
    saudacao: {
      fontSize: 30,
      fontWeight: '700',
      color: cores.texto,
    },
    subtitulo: {
      fontSize: 18,
      lineHeight: 27,
      color: cores.textoSecundario,
      marginBottom: 24,
    },
    rotulo: {
      fontSize: 16,
      fontWeight: '600',
      color: cores.texto,
      marginBottom: 8,
    },
    ajuda: {
      fontSize: 16,
      color: cores.textoTerciario,
      lineHeight: 24,
    },
    secaoIdoso: {
      marginBottom: 22,
    },
    listaIdosos: {
      flexDirection: 'row',
      flexWrap: 'wrap',
    },
    chipIdoso: {
      minHeight: 48,
      justifyContent: 'center',
      paddingVertical: 8,
      paddingHorizontal: 14,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: cores.bordaInput,
      backgroundColor: cores.superficie,
      marginRight: 8,
      marginBottom: 8,
    },
    chipIdosoSelecionado: {
      backgroundColor: cores.botao,
      borderColor: cores.botao,
    },
    chipIdosoTexto: {
      color: cores.textoSecundario,
      fontWeight: '600',
      fontSize: 16,
    },
    chipIdosoTextoSelecionado: {
      color: cores.botaoTexto,
    },
    cartao: {
      backgroundColor: cores.superficie,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: cores.borda,
      padding: compacto ? 14 : 20,
      marginBottom: 22,
      ...SOMBRA,
    },
    cartaoTitulo: {
      fontSize: 20,
      fontWeight: '700',
      color: cores.texto,
      marginBottom: 12,
    },
    atalhoHistorico: {
      minHeight: 68,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingHorizontal: 14,
      marginBottom: 20,
      backgroundColor: cores.superficie,
      borderWidth: 1,
      borderColor: cores.borda,
      borderRadius: 8,
      ...SOMBRA,
    },
    atalhoHistoricoIcone: {
      width: 36,
      height: 36,
      alignItems: 'center',
      justifyContent: 'center',
    },
    atalhoHistoricoTextoContainer: {
      flex: 1,
    },
    atalhoHistoricoTitulo: {
      color: cores.texto,
      fontSize: 16,
      fontWeight: '700',
      marginBottom: 2,
    },
    atalhoHistoricoDescricao: {
      color: cores.textoSecundario,
      fontSize: 15,
    },
    botaoAdicionar: {
      marginTop: 12,
      minHeight: 48,
      backgroundColor: cores.botao,
      borderRadius: 6,
      paddingVertical: 12,
      paddingHorizontal: 12,
      alignItems: 'center',
    },
    botaoAdicionarTexto: {
      color: cores.botaoTexto,
      fontSize: 16,
      fontWeight: '600',
    },
    formularioIdoso: {
      marginTop: 16,
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: cores.borda,
      gap: 10,
    },
    opcoesCadastroIdoso: {
      flexDirection: 'row',
      gap: 8,
    },
    botaoOpcao: {
      flex: 1,
      alignItems: 'center',
      minHeight: 48,
      paddingVertical: 12,
      borderRadius: 6,
      borderWidth: 1,
      borderColor: cores.borda,
      backgroundColor: cores.superficie,
    },
    botaoOpcaoAtivo: {
      backgroundColor: cores.botao,
      borderColor: cores.botao,
    },
    botaoOpcaoTexto: {
      color: cores.textoSecundario,
      fontSize: 16,
      fontWeight: '600',
    },
    botaoOpcaoTextoAtivo: {
      color: cores.botaoTexto,
    },
    inputIdoso: {
      borderWidth: 1,
      borderColor: cores.bordaInput,
      borderRadius: 6,
      paddingHorizontal: 10,
      minHeight: 52,
      paddingVertical: 9,
      fontSize: 18,
      color: cores.texto,
      backgroundColor: cores.superficie,
    },
    acoesFormularioIdoso: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: 10,
    },
    botaoCancelar: {
      flex: 1,
      minHeight: 48,
      paddingVertical: 12,
      borderRadius: 6,
      backgroundColor: cores.superficie,
      borderWidth: 1,
      borderColor: cores.borda,
      alignItems: 'center',
    },
    botaoCancelarTexto: {
      color: cores.texto,
      fontSize: 16,
      fontWeight: '600',
    },
    botaoConfirmar: {
      flex: 1,
      minHeight: 48,
      paddingVertical: 12,
      borderRadius: 6,
      backgroundColor: cores.sucesso,
      alignItems: 'center',
    },
    botaoConfirmarTexto: {
      color: '#fff',
      fontSize: 16,
      fontWeight: '600',
    },
    resultadoTeste: {
      backgroundColor: cores.superficie,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: cores.borda,
      padding: 14,
      marginBottom: 16,
    },
    resultadoTitulo: {
      fontSize: 20,
      fontWeight: '700',
      color: cores.texto,
      marginBottom: 8,
    },
    resultadoTexto: {
      fontSize: 16,
      color: cores.texto,
      marginBottom: 4,
    },
    riscoElevado: {
      color: cores.perigo,
      fontWeight: '700',
    },
    resultadoStatus: {
      fontSize: 15,
      color: cores.textoSecundario,
      marginTop: 2,
    },
    resultadoDescricao: {
      fontSize: 13,
      color: cores.textoSecundario,
      marginTop: 8,
      lineHeight: 18,
    },
    grafoContainer: {
      marginTop: 16,
      padding: 14,
      borderRadius: 10,
      backgroundColor: cores.superficie,
      borderWidth: 1,
      borderColor: cores.borda,
    },
    grafoTitulo: {
      fontSize: 14.5,
      fontWeight: '800',
      color: cores.texto,
      marginBottom: 3,
    },
    grafoSubtitulo: {
      fontSize: 10.5,
      lineHeight: 14,
      color: cores.textoSecundario,
      marginBottom: 14,
    },
    grafoArea: {
      borderWidth: 1,
      borderColor: cores.borda,
      borderRadius: 8,
      padding: 12,
      backgroundColor: cores.fundo,
    },
    grafoLinhaPais: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      alignItems: 'flex-start',
      gap: 4,
    },
    grafoColunaPai: {
      alignItems: 'center',
      width: '30%',
      minWidth: 78,
    },
    grafoColunaPaiQuad: {
      alignItems: 'center',
      width: '23.5%',
      minWidth: 0,
    },
    grafoColunaPaiDuo: {
      alignItems: 'center',
      width: '48%',
      minWidth: 0,
    },
    subtituloCondicoes: {
      fontSize: 20,
      fontWeight: '700',
      color: cores.texto,
      marginTop: 18,
      marginBottom: 4,
    },
    ajudaCondicoes: {
      fontSize: 16,
      lineHeight: 24,
      color: cores.textoSecundario,
      marginBottom: 10,
    },
    linhaCondicao: {
      minHeight: 54,
      paddingVertical: 8,
      paddingHorizontal: 10,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    linhaCondicaoCompacta: {
      alignItems: 'flex-start',
      flexDirection: 'column',
      gap: 6,
    },
    opcoesCondicao: {
      flexDirection: 'row',
      gap: 6,
    },
    opcaoCondicao: {
      minWidth: 76,
      minHeight: 48,
      paddingHorizontal: 10,
      borderRadius: 6,
      borderWidth: 1,
      borderColor: cores.bordaInput,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: cores.superficie,
    },
    opcaoCondicaoSelecionada: {
      backgroundColor: cores.botao,
      borderColor: cores.botao,
    },
    opcaoCondicaoTexto: {
      color: cores.texto,
      fontSize: 16,
      fontWeight: '600',
    },
    opcaoCondicaoTextoSelecionada: {
      color: cores.botaoTexto,
    },
    grafoLinhaFilho: {
      alignItems: 'center',
      marginTop: 2,
    },
    grafoNo: {
      width: '100%',
      minWidth: 78,
      borderRadius: 6,
      borderWidth: 1.5,
      paddingVertical: 8,
      paddingHorizontal: 6,
      alignItems: 'center',
      justifyContent: 'center',
    },
    grafoNoPequeno: {
      minWidth: 0,
      paddingVertical: 6,
      paddingHorizontal: 3,
    },
    grafoNoReferencia: {
      borderStyle: 'dashed',
    },
    grafoNoRisco: {
      minWidth: 150,
      paddingVertical: 14,
      paddingHorizontal: 20,
      borderRadius: 8,
      borderWidth: 2,
      marginTop: 2,
    },
    grafoNoIntermediario: {
      minWidth: 190,
      paddingHorizontal: 14,
      alignSelf: 'center',
    },
    grafoNoTexto: {
      fontSize: 14,
      fontWeight: '700',
      textAlign: 'center',
    },
    grafoNoTextoPequeno: {
      fontSize: 13,
      fontWeight: '700',
      textAlign: 'center',
    },
    grafoNoTextoGrande: {
      fontSize: 16,
      fontWeight: '800',
      textAlign: 'center',
      letterSpacing: 0.3,
    },
    grafoNoValor: {
      fontSize: 13,
      marginTop: 3,
      textAlign: 'center',
      textTransform: 'capitalize',
      fontWeight: '500',
    },
    grafoNoValorPequeno: {
      fontSize: 12,
      marginTop: 2,
      textAlign: 'center',
      textTransform: 'capitalize',
      fontWeight: '500',
    },
    grafoNoValorGrande: {
      fontSize: 12.5,
      marginTop: 4,
      textAlign: 'center',
      textTransform: 'capitalize',
      fontWeight: '700',
    },
    grafoLegendaGrupo: {
      fontSize: 14,
      fontWeight: '700',
      color: cores.textoSecundario,
      textAlign: 'center',
      marginBottom: 6,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    grafoConector: {
      alignItems: 'center',
      marginTop: 3,
      height: 18,
      justifyContent: 'flex-start',
    },
    grafoEspaco: {
      height: 10,
    },
    grafoConectorLinha: {
      width: 1.5,
      height: 11,
      backgroundColor: cores.textoSecundario,
      opacity: 0.4,
    },
    grafoConectorSeta: {
      fontSize: 9,
      marginTop: -2,
      color: cores.textoSecundario,
      opacity: 0.7,
    },
    grafoBarraLabel: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: 14,
      marginBottom: 4,
    },
    grafoBarraLabelTexto: {
      fontSize: 14,
      fontWeight: '700',
      color: cores.textoSecundario,
    },
    grafoBarraContainer: {
      flexDirection: 'row',
      height: 10,
      borderRadius: 999,
      overflow: 'hidden',
      backgroundColor: cores.borda,
    },
    grafoBarraSegmento: {
      height: '100%',
    },
    testeSanidadeContainer: {
      marginTop: 16,
      marginBottom: 16,
      padding: 12,
      borderWidth: 1,
      borderColor: cores.borda,
      borderRadius: 8,
    },
    botaoSecundario: {
      marginTop: 10,
      alignSelf: 'flex-start',
      paddingVertical: 8,
      paddingHorizontal: 14,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: cores.borda,
    },
    botaoSecundarioTexto: {
      fontSize: 12.5,
      fontWeight: '600',
      color: cores.texto,
    },
    testeSanidadeResultado: {
      marginTop: 12,
      paddingTop: 10,
      borderTopWidth: 1,
      borderTopColor: cores.borda,
    },
    testeSanidadeLinha: {
      fontSize: 12.5,
      color: cores.texto,
      marginBottom: 4,
    },
    testeSanidadeStatus: {
      fontSize: 12.5,
      fontWeight: '700',
      marginTop: 6,
    },
    tabela: {
      borderWidth: 1,
      borderColor: cores.borda,
      borderRadius: 6,
      overflow: 'hidden',
    },
    linhaCabecalho: {
      flexDirection: 'row',
      backgroundColor: cores.destaqueFundo,
      paddingHorizontal: 12,
      paddingVertical: 11,
      borderBottomWidth: 1,
      borderBottomColor: cores.borda,
    },
    colunaCabecalhoPergunta: {
      width: '46%',
      minWidth: 0,
      fontSize: 14,
      fontWeight: '700',
      color: cores.texto,
    },
    colunaCabecalhoResposta: {
      width: '54%',
      minWidth: 0,
      fontSize: 14,
      fontWeight: '700',
      color: cores.texto,
    },
    linha: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: cores.borda,
    },
    linhaCompacta: {
      alignItems: 'stretch',
      flexDirection: 'column',
      gap: 6,
    },
    linhaAlternada: {
      backgroundColor: cores.destaqueFundo,
    },
    colunaPergunta: {
      width: '46%',
      minWidth: 0,
      paddingRight: 6,
      fontSize: 16,
      color: cores.texto,
      fontWeight: '500',
    },
    colunaPerguntaCompacta: {
      width: '100%',
      paddingRight: 0,
    },
    colunaResposta: {
      width: '54%',
      minWidth: 0,
      flexShrink: 1,
      borderWidth: 1,
      borderColor: cores.bordaInput,
      borderRadius: 6,
      minHeight: 52,
      paddingHorizontal: 10,
      paddingVertical: 7,
      fontSize: 18,
      color: cores.texto,
      backgroundColor: cores.superficie,
    },
    colunaRespostaCompacta: {
      width: '100%',
    },
    botao: {
      backgroundColor: cores.acento,
      borderRadius: 6,
      minHeight: 60,
      alignItems: 'center',
      justifyContent: 'center',
    },
    botaoTexto: {
      color: '#fff',
      fontSize: 18,
      fontWeight: '700',
    },
  });
}