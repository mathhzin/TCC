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

const TIPOS = [
  { chave: 'idoso', rotulo: 'Idoso' },
  { chave: 'cuidador', rotulo: 'Cuidador' },
];

export default function SignUpScreen({ navigation }) {
  const { cores, modoEscuro, alternarTema } = useTema();
  const estilos = criarEstilos(cores);

  const [tipo, setTipo] = useState('idoso');
  const [nome, setNome] = useState('');
  const [cpf, setCpf] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function handleCadastro() {
    if (!nome || !cpf || !senha || !confirmarSenha) {
      Alert.alert('Atenção', 'Preencha todos os campos.');
      return;
    }

    if (senha !== confirmarSenha) {
      Alert.alert('Atenção', 'As senhas não coincidem.');
      return;
    }

    try {
      setCarregando(true);
      const { usuario, token } = await api.cadastrar({ nome, cpf, senha, tipo });
      Alert.alert('Sucesso', 'Conta criada com sucesso!');
      navigation.replace('Principal', { usuario, token });
    } catch (erro) {
      Alert.alert('Erro ao cadastrar', erro.message);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={estilos.container}>
      <View style={estilos.card}>
        <View style={estilos.linhaTopo}>
          <TouchableOpacity
            style={estilos.botaoVoltar}
            onPress={() => navigation.navigate('Login')}
            accessibilityRole="button"
            accessibilityLabel="Voltar para o login"
          >
            <MaterialCommunityIcons name="arrow-left" size={18} color={cores.textoSecundario} />
            <Text style={estilos.textoVoltar}>Entrar</Text>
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
        </View>
        <Text style={estilos.titulo}>Criar conta</Text>
        <Text style={estilos.instrucao}>
          Informe seus dados para criar sua conta.
        </Text>

        <View style={estilos.grupo}>
          <Text style={estilos.rotulo}>Tipo de conta</Text>
          <View style={estilos.grupoTipos}>
            {TIPOS.map((item) => (
              <TouchableOpacity
                key={item.chave}
                style={[
                  estilos.tipoBotao,
                  tipo === item.chave && estilos.tipoBotaoSelecionado,
                ]}
                onPress={() => setTipo(item.chave)}
                accessibilityRole="radio"
                accessibilityState={{ selected: tipo === item.chave }}
                activeOpacity={0.85}
              >
                <Text
                  style={[
                    estilos.tipoTexto,
                    tipo === item.chave && estilos.tipoTextoSelecionado,
                  ]}
                >
                  {item.rotulo}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {tipo === 'cuidador' && (
          <Text style={estilos.ajuda}>
            Depois de criar sua conta de cuidador, você poderá cadastrar
            quantas contas de idosos precisar (nome, CPF e senha de cada um).
          </Text>
        )}

        <View style={estilos.grupo}>
          <Text style={estilos.rotulo}>Nome completo</Text>
          <TextInput
            style={estilos.input}
            placeholder="Digite o nome completo"
            placeholderTextColor={cores.textoTerciario}
            accessibilityLabel="Nome completo"
            value={nome}
            onChangeText={setNome}
          />
        </View>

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

        <View style={estilos.grupo}>
          <Text style={estilos.rotulo}>Confirmar senha</Text>
          <TextInput
            style={estilos.input}
            placeholder="••••••••"
            placeholderTextColor={cores.textoTerciario}
            accessibilityLabel="Confirmar senha"
            secureTextEntry
            value={confirmarSenha}
            onChangeText={setConfirmarSenha}
          />
        </View>

        <TouchableOpacity
          style={estilos.botao}
          onPress={handleCadastro}
          disabled={carregando}
          activeOpacity={0.85}
        >
          {carregando ? (
            <ActivityIndicator color={cores.botaoTexto} />
          ) : (
            <Text style={estilos.botaoTexto}>Criar conta</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
          <Text style={estilos.link}>
            Já tem conta? <Text style={estilos.linkDestaque}>Entrar</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

function criarEstilos(cores) {
  return StyleSheet.create({
    container: {
      flexGrow: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingVertical: 28,
      backgroundColor: cores.fundo,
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
      lineHeight: 25,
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
    grupoTipos: {
      flexDirection: 'row',
      gap: 8,
    },
    tipoBotao: {
      flex: 1,
      minHeight: 52,
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: cores.bordaInput,
      borderRadius: 6,
      alignItems: 'center',
      backgroundColor: cores.superficie,
    },
    tipoBotaoSelecionado: {
      backgroundColor: cores.botao,
      borderColor: cores.botao,
    },
    tipoTexto: {
      color: cores.textoSecundario,
      fontWeight: '500',
      fontSize: 16,
      textAlign: 'center',
    },
    tipoTextoSelecionado: {
      color: cores.botaoTexto,
    },
    ajuda: {
      fontSize: 15,
      color: cores.textoTerciario,
      marginBottom: 16,
      lineHeight: 23,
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
