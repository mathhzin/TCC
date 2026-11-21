import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTema } from '../context/ThemeContext';

const FUNCOES = [
  {
    icone: 'clipboard-text-outline',
    texto: 'Registrar temperatura, pressão, frequência cardíaca e outros sinais vitais.',
  },
  {
    icone: 'chart-box-outline',
    texto: 'Estimar o estado clínico geral e a necessidade de atendimento médico com base nos sinais vitais e nas condições clínicas informadas.',
  },
  {
    icone: 'history',
    texto: 'Consultar registros anteriores e acompanhar as informações ao longo do tempo.',
  },
  {
    icone: 'account-multiple-outline',
    texto: 'Cuidadores podem acompanhar as pessoas idosas vinculadas à conta.',
  },
];

export default function IntroScreen({ navigation }) {
  const { cores, modoEscuro, alternarTema } = useTema();
  const estilos = criarEstilos(cores, modoEscuro);

  return (
    <ScrollView
      style={estilos.tela}
      contentContainerStyle={estilos.conteudo}
      showsVerticalScrollIndicator={false}
    >
      <View style={estilos.cabecalho}>
        <Text style={estilos.nomeApp}>SAÚDE DO IDOSO</Text>
        <View style={estilos.acoesCabecalho}>
          <TouchableOpacity
            style={estilos.botaoTema}
            onPress={() => navigation.navigate('Ajuda')}
            accessibilityRole="button"
            accessibilityLabel="Abrir ajuda"
            hitSlop={8}
          >
            <MaterialCommunityIcons name="help-circle-outline" size={23} color={cores.texto} />
          </TouchableOpacity>
          <TouchableOpacity
            style={estilos.botaoTema}
            onPress={alternarTema}
            accessibilityRole="button"
            accessibilityLabel={modoEscuro ? 'Ativar tema claro' : 'Ativar tema escuro'}
            hitSlop={8}
          >
            <MaterialCommunityIcons
              name={modoEscuro ? 'weather-night' : 'weather-sunny'}
              size={23}
              color={cores.texto}
            />
          </TouchableOpacity>
        </View>
      </View>

      <View style={estilos.apresentacao}>
        <Text style={estilos.titulo}>Acompanhamento da saúde do idoso</Text>
        <Text style={estilos.descricao}>
          Registre sinais vitais, consulte avaliações anteriores e acompanhe as
          informações de saúde junto com seu cuidador.
        </Text>
      </View>

      <View style={estilos.acoes}>
        <TouchableOpacity
          style={estilos.botaoPrincipal}
          onPress={() => navigation.navigate('Login')}
          activeOpacity={0.85}
        >
          <Text style={estilos.botaoPrincipalTexto}>Entrar</Text>
          <MaterialCommunityIcons name="arrow-right" size={19} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity
          style={estilos.botaoSecundario}
          onPress={() => navigation.navigate('Cadastro')}
          activeOpacity={0.85}
        >
          <Text style={estilos.botaoSecundarioTexto}>Criar uma conta</Text>
        </TouchableOpacity>
      </View>

      <View style={estilos.funcoes}>
        <Text style={estilos.tituloSecao}>O que você pode fazer</Text>
        {FUNCOES.map((funcao) => (
          <View key={funcao.texto} style={estilos.funcao}>
            <MaterialCommunityIcons
              name={funcao.icone}
              size={21}
              color={estilos.funcaoIcone.color}
            />
            <Text style={estilos.funcaoTexto}>{funcao.texto}</Text>
          </View>
        ))}
      </View>

      <View style={estilos.aviso}>
        <MaterialCommunityIcons
          name="information-outline"
          size={18}
          color={estilos.avisoIcone.color}
        />
        <Text style={estilos.avisoTexto}>
          O resultado é informativo e não substitui avaliação profissional. Em
          caso de urgência, procure um serviço de saúde.
        </Text>
      </View>
    </ScrollView>
  );
}

function criarEstilos(cores, modoEscuro) {
  const destaque = modoEscuro ? '#69C7B4' : '#147D6E';

  return StyleSheet.create({
    tela: {
      flex: 1,
      backgroundColor: cores.fundo,
    },
    conteudo: {
      width: '100%',
      maxWidth: 720,
      alignSelf: 'center',
      paddingHorizontal: 28,
      paddingTop: 20,
      paddingBottom: 40,
    },
    cabecalho: {
      minHeight: 44,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 38,
      borderBottomWidth: 1,
      borderBottomColor: cores.borda,
    },
    nomeApp: {
      color: cores.acento,
      fontSize: 13,
      fontWeight: '700',
      letterSpacing: 0.6,
    },
    acoesCabecalho: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    botaoTema: {
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
    },
    apresentacao: {
      marginBottom: 22,
    },
    titulo: {
      maxWidth: 600,
      color: cores.texto,
      fontSize: 30,
      lineHeight: 38,
      fontWeight: '700',
      marginBottom: 14,
    },
    descricao: {
      maxWidth: 590,
      color: cores.textoSecundario,
      fontSize: 17,
      lineHeight: 26,
    },
    acoes: {
      gap: 8,
      marginBottom: 34,
    },
    botaoPrincipal: {
      minHeight: 52,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      paddingHorizontal: 16,
      backgroundColor: cores.acento,
      borderRadius: 6,
    },
    botaoPrincipalTexto: {
      color: '#fff',
      fontSize: 16,
      fontWeight: '700',
    },
    botaoSecundario: {
      minHeight: 46,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 16,
      borderWidth: 1,
      borderColor: cores.bordaInput,
      borderRadius: 6,
    },
    botaoSecundarioTexto: {
      color: cores.texto,
      fontSize: 15,
      fontWeight: '600',
    },
    funcoes: {
      marginBottom: 22,
    },
    tituloSecao: {
      color: cores.texto,
      fontSize: 18,
      fontWeight: '700',
      marginBottom: 10,
    },
    funcao: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 12,
      paddingVertical: 15,
      borderBottomWidth: 1,
      borderBottomColor: cores.borda,
    },
    funcaoIcone: {
      color: destaque,
    },
    funcaoTexto: {
      flex: 1,
      color: cores.textoSecundario,
      fontSize: 15,
      lineHeight: 23,
    },
    aviso: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 9,
      paddingTop: 14,
      borderTopWidth: 1,
      borderTopColor: cores.borda,
    },
    avisoIcone: {
      color: cores.textoTerciario,
    },
    avisoTexto: {
      flex: 1,
      color: cores.textoTerciario,
      fontSize: 13,
      lineHeight: 19,
    },
  });
}