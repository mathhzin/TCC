import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTema } from '../context/ThemeContext';

export default function IntroScreen({ navigation }) {
  const { cores, modoEscuro, alternarTema } = useTema();
  const { width } = useWindowDimensions();
  const estilos = criarEstilos(cores, width < 600);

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
          Registre sinais vitais e acompanhe os resultados.
        </Text>
      </View>

      <View style={estilos.acoes}>
        <TouchableOpacity
          style={estilos.botaoPrincipal}
          onPress={() => navigation.navigate('Login')}
          accessibilityRole="button"
          accessibilityLabel="Entrar na minha conta"
          activeOpacity={0.85}
        >
          <Text style={estilos.botaoPrincipalTexto}>Entrar</Text>
          <MaterialCommunityIcons name="arrow-right" size={19} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity
          style={estilos.botaoSecundario}
          onPress={() => navigation.navigate('Cadastro')}
          accessibilityRole="button"
          activeOpacity={0.85}
        >
          <Text style={estilos.botaoSecundarioTexto}>Criar conta</Text>
        </TouchableOpacity>
      </View>

      <View style={estilos.aviso}>
        <MaterialCommunityIcons
          name="information-outline"
          size={18}
          color={estilos.avisoIcone.color}
        />
        <Text style={estilos.avisoTexto}>
          Este aplicativo não substitui um profissional de saúde. Em caso de
          urgência, procure atendimento.
        </Text>
      </View>
    </ScrollView>
  );
}

function criarEstilos(cores, compacto) {
  return StyleSheet.create({
    tela: {
      flex: 1,
      backgroundColor: cores.fundo,
    },
    conteudo: {
      flexGrow: 1,
      width: '100%',
      paddingHorizontal: compacto ? 20 : 48,
      paddingTop: compacto ? 20 : 32,
      paddingBottom: 40,
    },
    cabecalho: {
      minHeight: 52,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 38,
      borderBottomWidth: 1,
      borderBottomColor: cores.borda,
    },
    nomeApp: {
      color: cores.acento,
      fontSize: 15,
      fontWeight: '700',
      letterSpacing: 0.6,
    },
    acoesCabecalho: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    botaoTema: {
      width: 48,
      height: 48,
      alignItems: 'center',
      justifyContent: 'center',
    },
    apresentacao: {
      marginBottom: 22,
    },
    titulo: {
      color: cores.texto,
      fontSize: compacto ? 28 : 36,
      lineHeight: compacto ? 36 : 44,
      fontWeight: '700',
      marginBottom: 14,
    },
    descricao: {
      color: cores.textoSecundario,
      fontSize: 19,
      lineHeight: 29,
    },
    acoes: {
      gap: 8,
      marginBottom: 28,
    },
    botaoPrincipal: {
      minHeight: 60,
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
      fontSize: 18,
      fontWeight: '700',
    },
    botaoSecundario: {
      minHeight: 58,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 16,
      borderWidth: 1,
      borderColor: cores.bordaInput,
      borderRadius: 6,
    },
    botaoSecundarioTexto: {
      color: cores.texto,
      fontSize: 18,
      fontWeight: '600',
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
      fontSize: 15,
      lineHeight: 23,
    },
  });
}