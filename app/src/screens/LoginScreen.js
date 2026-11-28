import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { api } from '../api';
import { formatarCpf } from '../utils';
import { useTema } from '../context/ThemeContext';
import { SOMBRA } from '../theme';

export default function LoginScreen({ navigation }) {
  const { cores, modoEscuro, alternarTema } = useTema();
  const estilos = criarEstilos(cores);

  const [cpf, setCpf] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function handleLogin() {
    if (!cpf || !senha) {
      Alert.alert('Atenção', 'Preencha CPF e senha.');
      return;
    }

    try {
      setCarregando(true);
      const { usuario, token } = await api.login(cpf, senha);
      navigation.replace('Principal', { usuario, token });
    } catch (erro) {
      Alert.alert('Erro ao entrar', erro.message);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <ScrollView
      style={estilos.container}
      contentContainerStyle={estilos.conteudo}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator
    >
      <View style={estilos.card}>
        <View style={estilos.linhaTopo}>
          <TouchableOpacity
            style={estilos.botaoVoltar}
            onPress={() => navigation.navigate('Inicio')}
            accessibilityRole="button"
            accessibilityLabel="Voltar à introdução"
            activeOpacity={0.75}
          >
            <MaterialCommunityIcons name="arrow-left" size={18} color={cores.textoSecundario} />
            <Text style={estilos.textoVoltar}>Introdução</Text>
          </TouchableOpacity>

          <View style={estilos.controleTema}>
            <Text style={estilos.rotuloTema}>
              {modoEscuro ? 'Tema escuro' : 'Tema claro'}
            </Text>
            <TouchableOpacity
              style={estilos.botaoTema}
              onPress={alternarTema}
              accessibilityRole="button"
              accessibilityLabel={modoEscuro ? 'Ativar tema claro' : 'Ativar tema escuro'}
              hitSlop={8}
            >
              <MaterialCommunityIcons
                name={modoEscuro ? 'weather-night' : 'weather-sunny'}
                size={24}
                color={cores.texto}
              />
            </TouchableOpacity>
          </View>
        </View>

        <Text style={estilos.titulo}>Entrar</Text>
        <Text style={estilos.instrucao}>
          Digite seu CPF e sua senha para acessar sua conta.
        </Text>

        <View style={estilos.grupo}>
          <Text style={estilos.rotulo}>CPF</Text>
          <TextInput
            style={estilos.input}
            placeholder="000.000.000-00"
            placeholderTextColor={cores.textoTerciario}
            accessibilityLabel="CPF"
            keyboardType="numeric"
            value={cpf}
            onChangeText={(valor) => setCpf(formatarCpf(valor))}
            maxLength={14}
          />
        </View>

        <View style={estilos.grupo}>
          <Text style={estilos.rotulo}>Senha</Text>
          <TextInput
            style={estilos.input}
            placeholder="••••••••"
            placeholderTextColor={cores.textoTerciario}
            accessibilityLabel="Senha"
            secureTextEntry
            value={senha}
            onChangeText={setSenha}
          />
        </View>

        <TouchableOpacity
          style={estilos.botao}
          onPress={handleLogin}
          disabled={carregando}
          activeOpacity={0.85}
        >
          {carregando ? (
            <ActivityIndicator color={cores.botaoTexto} />
          ) : (
            <Text style={estilos.botaoTexto}>Entrar</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('Cadastro')}>
          <Text style={estilos.link}>
            Não tem conta? <Text style={estilos.linkDestaque}>Criar conta</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

function criarEstilos(cores) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: cores.fundo,
    },
    conteudo: {
      flexGrow: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 24,
    },
    card: {
      width: '100%',
      maxWidth: 400,
      backgroundColor: cores.superficie,
      borderRadius: 8,
      padding: 28,
      borderWidth: 1,
      borderColor: cores.borda,
      ...SOMBRA,
    },
    controleTema: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    linhaTopo: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 16,
    },
    botaoVoltar: {
      minHeight: 48,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
    },
    textoVoltar: {
      color: cores.textoSecundario,
      fontSize: 16,
    },
    rotuloTema: {
      fontSize: 14,
      color: cores.textoSecundario,
    },
    botaoTema: {
      width: 48,
      height: 48,
      alignItems: 'center',
      justifyContent: 'center',
    },
    titulo: {
      fontSize: 30,
      fontWeight: '700',
      color: cores.texto,
      textAlign: 'left',
      marginBottom: 8,
    },
    instrucao: {
      color: cores.textoSecundario,
      fontSize: 17,
      lineHeight: 26,
      marginBottom: 20,
    },
    grupo: {
      marginBottom: 18,
    },
    rotulo: {
      fontSize: 17,
      fontWeight: '600',
      color: cores.texto,
      marginBottom: 8,
    },
    input: {
      backgroundColor: cores.superficie,
      borderWidth: 1,
      borderColor: cores.bordaInput,
      borderRadius: 6,
      paddingHorizontal: 12,
      minHeight: 56,
      paddingVertical: 10,
      fontSize: 18,
      color: cores.texto,
    },
    botao: {
      backgroundColor: cores.botao,
      borderRadius: 6,
      minHeight: 58,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 8,
    },
    botaoTexto: {
      color: cores.botaoTexto,
      fontSize: 18,
      fontWeight: '700',
    },
    link: {
      color: cores.textoSecundario,
      textAlign: 'center',
      marginTop: 20,
      fontSize: 16,
    },
    linkDestaque: {
      color: cores.texto,
      fontWeight: '600',
      textDecorationLine: 'underline',
    },
  });
}
