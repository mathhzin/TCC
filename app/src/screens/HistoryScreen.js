import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { api } from '../api';
import { useTema } from '../context/ThemeContext';
import { SOMBRA } from '../theme';

export default function HistoryScreen({ route, navigation }) {
  const { idosoId, token, idosoNome } = route.params || {};
  const { cores, modoEscuro, alternarTema } = useTema();
  const { width } = useWindowDimensions();
  const estilos = criarEstilos(cores, width < 600);

  const [historico, setHistorico] = useState([]);
  const [carregando, setCarregando] = useState(Boolean(idosoId));
  const [erro, setErro] = useState('');

  async function carregarHistorico() {
    if (!idosoId) {
      setHistorico([]);
      setCarregando(false);
      return;
    }

    try {
      setCarregando(true);
      setErro('');
      const { respostas } = await api.listarRespostas(idosoId, token);
      setHistorico(Array.isArray(respostas) ? respostas : []);
    } catch (erroConsulta) {
      setErro(erroConsulta.message || 'Não foi possível carregar o histórico.');
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarHistorico();
  }, [idosoId]);

  function interpretarResultado(valor) {
    if (!valor) return null;
    if (typeof valor !== 'string') return valor;

    try {
      return JSON.parse(valor);
    } catch (erroParse) {
      return null;
    }
  }

  return (
    <View style={estilos.tela}>
      <View style={estilos.header}>
        <TouchableOpacity
          style={estilos.botaoVoltar}
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Voltar ao formulário"
        >
          <MaterialCommunityIcons name="arrow-left" size={22} color={cores.texto} />
        </TouchableOpacity>
        <View style={estilos.tituloContainer}>
          <Text style={estilos.titulo}>Histórico</Text>
          {idosoNome ? <Text style={estilos.subtitulo}>{idosoNome}</Text> : null}
        </View>
        <View style={estilos.acoesHeader}>
          <TouchableOpacity
            style={estilos.botaoTema}
            onPress={() => navigation.navigate('Ajuda')}
            accessibilityRole="button"
            accessibilityLabel="Abrir ajuda"
          >
            <MaterialCommunityIcons name="help-circle-outline" size={22} color={cores.texto} />
          </TouchableOpacity>
          <TouchableOpacity
            style={estilos.botaoTema}
            onPress={alternarTema}
            accessibilityRole="button"
            accessibilityLabel={modoEscuro ? 'Ativar tema claro' : 'Ativar tema escuro'}
          >
            <MaterialCommunityIcons
              name={modoEscuro ? 'weather-night' : 'weather-sunny'}
              size={22}
              color={cores.texto}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={estilos.botaoAtualizar}
            onPress={carregarHistorico}
            disabled={!idosoId || carregando}
            accessibilityRole="button"
            accessibilityLabel="Atualizar histórico"
          >
            {carregando ? (
              <ActivityIndicator size="small" color={cores.textoSecundario} />
            ) : (
              <MaterialCommunityIcons name="refresh" size={21} color={cores.texto} />
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={estilos.conteudo}
        refreshControl={
          <RefreshControl
            refreshing={carregando}
            onRefresh={carregarHistorico}
            tintColor={cores.acento}
            colors={[cores.acento]}
          />
        }
      >
        {!idosoId ? (
          <View style={estilos.estadoVazio}>
            <Text style={estilos.textoEstado}>
              Selecione um idoso na tela principal para consultar o histórico.
            </Text>
          </View>
        ) : carregando ? (
          <View style={estilos.estadoVazio}>
            <ActivityIndicator color={cores.texto} />
            <Text style={estilos.textoEstado}>Carregando histórico...</Text>
          </View>
        ) : erro ? (
          <View style={estilos.estadoVazio}>
            <Text style={estilos.erro}>{erro}</Text>
            <TouchableOpacity style={estilos.botaoTentarNovamente} onPress={carregarHistorico}>
              <Text style={estilos.textoTentarNovamente}>Tentar novamente</Text>
            </TouchableOpacity>
          </View>
        ) : historico.length === 0 ? (
          <View style={estilos.estadoVazio}>
            <Text style={estilos.textoEstado}>Nenhum registro salvo ainda.</Text>
            <Text style={estilos.ajuda}>
              Envie as respostas do questionário para começar o histórico.
            </Text>
          </View>
        ) : (
          historico.map((item) => {
            const resultado = interpretarResultado(item.resultado_probabilidade);
            const data = item.data_preenchimento || item.created_at;
            const dataRegistro = data ? new Date(String(data).replace(' ', 'T')) : null;
            const dataValida = dataRegistro && Number.isFinite(dataRegistro.getTime());
            const statusClinico = resultado?.status || {};
            const probabilidadesNecessidade = resultado?.probabilidadeNecessidadeAvaliacao;
            const nivelMaisProvavel = probabilidadesNecessidade
              ? Object.entries(probabilidadesNecessidade)
                .sort(([, percentualA], [, percentualB]) => percentualB - percentualA)[0][0]
              : resultado?.classificacao?.replace('necessidade de atendimento ', '');

            return (
              <View key={item.id} style={estilos.itemHistorico}>
                <View style={estilos.linhaData}>
                  <Text style={estilos.data}>
                    {dataValida
                      ? dataRegistro.toLocaleDateString('pt-BR', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                        })
                      : 'Data não disponível'}
                  </Text>
                  {dataValida && (
                    <Text style={estilos.hora}>
                      {dataRegistro.toLocaleTimeString('pt-BR', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </Text>
                  )}
                </View>
                <View style={estilos.linhaDado}>
                  <Text style={estilos.rotulo}>Temperatura</Text>
                  <Text style={estilos.valor}>{item.temperatura || 'Não Informado'}</Text>
                </View>
                <View style={estilos.linhaDado}>
                  <Text style={estilos.rotulo}>Pressão</Text>
                  <Text style={estilos.valor}>{item.pressao || 'Não Informado'}</Text>
                </View>
                <View style={estilos.linhaDado}>
                  <Text style={estilos.rotulo}>Frequência cardíaca</Text>
                  <Text style={estilos.valor}>{item.frequencia_cardiaca || 'Não Informado'}</Text>
                </View>
                <View style={estilos.linhaDado}>
                  <Text style={estilos.rotulo}>Frequência respiratória</Text>
                  <Text style={estilos.valor}>{item.frequencia_respiratoria || 'Não Informado'}</Text>
                </View>
                <View style={estilos.linhaDado}>
                  <Text style={estilos.rotulo}>Saturação</Text>
                  <Text style={estilos.valor}>{item.saturacao || 'Não Informado'}</Text>
                </View>
                <View style={estilos.linhaDado}>
                  <Text style={estilos.rotulo}>Glicemia</Text>
                  <Text style={estilos.valor}>{item.glicemia || 'Não Informado'}</Text>
                </View>
                <View style={estilos.linhaDado}>
                  <Text style={estilos.rotulo}>Hipertensão arterial</Text>
                  <Text style={estilos.valor}>
                    {statusClinico.hipertensao_arterial
                      ? statusClinico.hipertensao_arterial === 'presente' ? 'Presente' : 'Ausente'
                      : 'Não informado'}
                  </Text>
                </View>
                <View style={estilos.linhaDado}>
                  <Text style={estilos.rotulo}>Insuficiência cardíaca</Text>
                  <Text style={estilos.valor}>
                    {statusClinico.insuficiencia_cardiaca
                      ? statusClinico.insuficiencia_cardiaca === 'presente' ? 'Presente' : 'Ausente'
                      : 'Não informado'}
                  </Text>
                </View>
                <View style={estilos.linhaDado}>
                  <Text style={estilos.rotulo}>Diabetes mellitus</Text>
                  <Text style={estilos.valor}>
                    {statusClinico.diabetes_mellitus
                      ? statusClinico.diabetes_mellitus === 'presente' ? 'Presente' : 'Ausente'
                      : 'Não informado'}
                  </Text>
                </View>
                <View style={estilos.linhaRisco}>
                  <View style={estilos.linhaRiscoCabecalho}>
                    <Text style={estilos.rotuloRisco}>Necessidade de atendimento</Text>
                    <Text
                      style={[
                        estilos.nivelNecessidade,
                        nivelMaisProvavel === 'alta' && estilos.riscoElevado,
                      ]}
                    >
                      {nivelMaisProvavel ? nivelMaisProvavel.charAt(0).toLocaleUpperCase('pt-BR') + nivelMaisProvavel.slice(1) : 'Não disponível'}
                    </Text>
                  </View>
                  <Text
                    style={[
                      estilos.valorRisco,
                    ]}
                  >
                    {probabilidadesNecessidade
                      ? `Baixa ${probabilidadesNecessidade.baixa}% · Moderada ${probabilidadesNecessidade.moderada}% · Alta ${probabilidadesNecessidade.alta}%`
                      : resultado?.classificacao
                        ? `${Number.isFinite(Number(resultado.percentualAlto)) ? `${resultado.percentualAlto}% · ` : ''}${resultado.classificacao}`
                        : 'Não disponível'}
                  </Text>
                </View>
              </View>
            );
          })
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
      minHeight: 68,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 20,
      backgroundColor: cores.superficie,
      borderBottomWidth: 1,
      borderBottomColor: cores.borda,
      ...SOMBRA,
    },
    botaoVoltar: {
      width: 48,
      height: 48,
      alignItems: 'flex-start',
      justifyContent: 'center',
    },
    tituloContainer: {
      flex: 1,
      minWidth: 0,
    },
    titulo: {
      color: cores.texto,
      fontSize: 22,
      fontWeight: '700',
    },
    subtitulo: {
      color: cores.textoSecundario,
      fontSize: 16,
      marginTop: 2,
    },
    botaoAtualizar: {
      width: 48,
      height: 48,
      alignItems: 'center',
      justifyContent: 'center',
    },
    acoesHeader: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    botaoTema: {
      width: 48,
      height: 48,
      alignItems: 'center',
      justifyContent: 'center',
    },
    conteudo: {
      flexGrow: 1,
      width: '100%',
      paddingHorizontal: compacto ? 14 : 32,
      paddingTop: 22,
      paddingBottom: 40,
    },
    estadoVazio: {
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
      paddingVertical: 36,
    },
    textoEstado: {
      color: cores.textoSecundario,
      fontSize: 18,
      textAlign: 'center',
      lineHeight: 28,
    },
    ajuda: {
      color: cores.textoTerciario,
      fontSize: 16,
      textAlign: 'center',
      lineHeight: 24,
    },
    erro: {
      color: cores.perigo,
      fontSize: 17,
      lineHeight: 26,
      textAlign: 'center',
    },
    botaoTentarNovamente: {
      minHeight: 48,
      justifyContent: 'center',
      paddingHorizontal: 16,
    },
    textoTentarNovamente: {
      color: cores.botao,
      fontSize: 16,
      fontWeight: '600',
      textDecorationLine: 'underline',
    },
    itemHistorico: {
      backgroundColor: cores.superficie,
      borderWidth: 1,
      borderColor: cores.borda,
      borderRadius: 8,
      padding: 24,
      marginBottom: 14,
      ...SOMBRA,
    },
    linhaData: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      marginBottom: 12,
    },
    data: {
      flex: 1,
      color: cores.acento,
      fontSize: 16,
      fontWeight: '600',
      textAlign: 'left',
    },
    hora: {
      color: cores.textoSecundario,
      fontSize: 16,
      fontWeight: '600',
      textAlign: 'right',
    },
    linhaDado: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      minHeight: 48,
      paddingVertical: 8,
      borderBottomWidth: 1,
      borderBottomColor: cores.borda,
    },
    rotulo: {
      flex: 1,
      color: cores.textoSecundario,
      fontSize: 16,
    },
    valor: {
      color: cores.texto,
      fontSize: 16,
      fontWeight: '600',
      textAlign: 'right',
    },
    linhaRisco: {
      gap: 6,
      marginTop: 6,
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: cores.borda,
    },
    linhaRiscoCabecalho: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    rotuloRisco: {
      color: cores.texto,
      fontSize: 16,
      fontWeight: '700',
      flexShrink: 1,
    },
    nivelNecessidade: {
      color: cores.sucesso,
      fontSize: 16,
      fontWeight: '700',
      textAlign: 'right',
    },
    valorRisco: {
      color: cores.textoSecundario,
      fontSize: 15,
      fontWeight: '600',
      textAlign: 'left',
    },
    riscoElevado: {
      color: cores.perigo,
    },
  });
}