import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTema } from '../context/ThemeContext';

const CAMPOS = [
  {
    titulo: 'Temperatura',
    exemplo: '36,8 °C',
    detalhe: 'Use o valor mostrado no termômetro.',
  },
  {
    titulo: 'Pressão arterial',
    exemplo: '120/80',
    detalhe: 'Digite os dois números separados por uma barra, como aparece no aparelho.',
  },
  {
    titulo: 'Frequência cardíaca',
    exemplo: '72 batimentos por minuto',
    detalhe: 'Informe o número indicado pelo aparelho.',
  },
  {
    titulo: 'Frequência respiratória',
    exemplo: '18 respirações por minuto',
    detalhe: 'Preencha se esse valor foi medido.',
  },
  {
    titulo: 'Saturação de oxigênio',
    exemplo: '97%',
    detalhe: 'Use o número que aparece no oxímetro.',
  },
  {
    titulo: 'Glicemia',
    exemplo: '95 mg/dL',
    detalhe: 'Use o valor indicado pelo medidor.',
  },
];

export default function HelpScreen({ navigation }) {
  const { cores } = useTema();
  const { width } = useWindowDimensions();
  const estilos = criarEstilos(cores, width < 600);

  return (
    <View style={estilos.tela}>
      <View style={estilos.header}>
        <TouchableOpacity
          style={estilos.botaoVoltar}
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Voltar"
        >
          <MaterialCommunityIcons name="arrow-left" size={22} color={cores.texto} />
        </TouchableOpacity>
        <Text style={estilos.tituloHeader}>Ajuda</Text>
        <View style={estilos.espacadorHeader} />
      </View>

      <ScrollView contentContainerStyle={estilos.conteudo}>
        <View style={estilos.introducao}>
          <Text style={estilos.titulo}>Como preencher</Text>
          <Text style={estilos.textoIntroducao}>
            Olhe o aparelho e digite o número que aparece. Se não souber um valor,
            pode deixar o campo em branco. Se estiver ajudando alguém, confira se
            a pessoa certa está selecionada.
          </Text>
        </View>

        <View style={estilos.secao}>
          <Text style={estilos.tituloSecao}>Exemplos de valores</Text>
          <Text style={estilos.textoSecao}>
            Os exemplos mostram como escrever cada medida. Informe o valor que
            foi medido, não o exemplo. Digite somente os números. Para pressão,
            digite os dois números separados por uma barra, como 120/80.
          </Text>
        </View>

        <View style={estilos.secao}>
          <Text style={estilos.tituloSecao}>Campos do questionário</Text>
          {CAMPOS.map((campo) => (
            <View key={campo.titulo} style={estilos.campo}>
              <View style={estilos.textoCampoContainer}>
                <View style={estilos.cabecalhoCampo}>
                  <Text style={estilos.tituloCampo}>{campo.titulo}</Text>
                  <Text style={estilos.exemploCampo}>{campo.exemplo}</Text>
                </View>
                <Text style={estilos.detalheCampo}>{campo.detalhe}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={estilos.secao}>
          <Text style={estilos.tituloSecao}>Quando não souber uma medida</Text>
          <Text style={estilos.textoSecao}>
            Deixe o campo em branco se não tiver a medida. Depois de enviar as
            respostas, você pode consultar os registros no botão Histórico.
          </Text>
        </View>

        <View style={estilos.aviso}>
          <MaterialCommunityIcons name="information-outline" size={20} color={cores.perigo} />
          <Text style={estilos.textoAviso}>
            O resultado é uma estimativa, não um diagnóstico. Em caso de dúvida sobre sua
            saúde, converse com um profissional. Se for uma urgência, procure atendimento.
          </Text>
        </View>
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
      minHeight: 64,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 20,
      backgroundColor: cores.superficie,
      borderBottomWidth: 1,
      borderBottomColor: cores.borda,
    },
    botaoVoltar: {
      width: 48,
      height: 48,
      justifyContent: 'center',
    },
    tituloHeader: {
      flex: 1,
      color: cores.texto,
      fontSize: 20,
      fontWeight: '700',
      marginLeft: 8,
    },
    espacadorHeader: {
      width: 40,
    },
    conteudo: {
      flexGrow: 1,
      width: '100%',
      paddingHorizontal: compacto ? 14 : 32,
      paddingTop: 24,
      paddingBottom: 40,
    },
    introducao: {
      marginBottom: 24,
    },
    titulo: {
      color: cores.texto,
      fontSize: 30,
      lineHeight: 38,
      fontWeight: '700',
      marginBottom: 10,
    },
    textoIntroducao: {
      color: cores.textoSecundario,
      fontSize: 18,
      lineHeight: 28,
    },
    secao: {
      marginBottom: 24,
    },
    tituloSecao: {
      color: cores.texto,
      fontSize: 22,
      fontWeight: '700',
      marginBottom: 10,
    },
    campo: {
      paddingVertical: 17,
      borderBottomWidth: 1,
      borderBottomColor: cores.borda,
    },
    textoCampoContainer: {
      flex: 1,
    },
    cabecalhoCampo: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'baseline',
      justifyContent: 'space-between',
      gap: 4,
      marginBottom: 4,
    },
    tituloCampo: {
      color: cores.texto,
      fontSize: 17,
      fontWeight: '700',
      marginBottom: 3,
    },
    exemploCampo: {
      color: cores.acento,
      fontSize: 16,
      fontWeight: '600',
    },
    detalheCampo: {
      color: cores.textoSecundario,
      fontSize: 16,
      lineHeight: 25,
    },
    textoSecao: {
      color: cores.textoSecundario,
      fontSize: 17,
      lineHeight: 27,
    },
    aviso: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
      padding: 14,
      backgroundColor: cores.perigoFundo,
      borderRadius: 8,
    },
    textoAviso: {
      flex: 1,
      color: cores.texto,
      fontSize: 16,
      lineHeight: 25,
    },
  });
}