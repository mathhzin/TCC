import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { Platform } from 'react-native';

import { ThemeProvider, useTema } from './src/context/ThemeContext';
import IntroScreen from './src/screens/IntroScreen';
import LoginScreen from './src/screens/LoginScreen';
import SignUpScreen from './src/screens/SignUpScreen';
import MainFormScreen from './src/screens/MainFormScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import HelpScreen from './src/screens/HelpScreen';

const Stack = createNativeStackNavigator();
const CHAVE_ESTADO_NAVEGACAO = '@tcc_idosos_navegacao';

function Navegacao() {
  const { modoEscuro } = useTema();
  const [estadoInicial] = useState(() => {
    if (Platform.OS !== 'web') return undefined;

    try {
      const salvo = globalThis.sessionStorage?.getItem(CHAVE_ESTADO_NAVEGACAO);
      return salvo ? JSON.parse(salvo) : undefined;
    } catch (erro) {
      return undefined;
    }
  });

  function salvarEstadoNavegacao(estado) {
    if (Platform.OS !== 'web') return;

    try {
      globalThis.sessionStorage?.setItem(
        CHAVE_ESTADO_NAVEGACAO,
        JSON.stringify(estado)
      );
    } catch (erro) {
      // A navegação continua funcionando mesmo se o navegador bloquear o armazenamento.
    }
  }

  return (
    <NavigationContainer
      initialState={estadoInicial}
      onStateChange={salvarEstadoNavegacao}
    >
      <StatusBar style={modoEscuro ? 'light' : 'dark'} />
      <Stack.Navigator
        initialRouteName="Inicio"
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Inicio" component={IntroScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Cadastro" component={SignUpScreen} />
        <Stack.Screen name="Principal" component={MainFormScreen} />
        <Stack.Screen name="Historico" component={HistoryScreen} />
        <Stack.Screen name="Ajuda" component={HelpScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <Navegacao />
    </ThemeProvider>
  );
}
