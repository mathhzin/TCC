import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CORES_CLARO, CORES_ESCURO } from '../theme';

const ThemeContext = createContext(null);
const CHAVE_ARMAZENAMENTO = '@tcc_idosos_tema';

export function ThemeProvider({ children }) {
  const [modoEscuro, setModoEscuro] = useState(false);
  const [pronto, setPronto] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const salvo = await AsyncStorage.getItem(CHAVE_ARMAZENAMENTO);
        if (salvo === 'escuro') setModoEscuro(true);
      } catch {
      } finally {
        setPronto(true);
      }
    })();
  }, []);

  async function alternarTema() {
    const novoValor = !modoEscuro;
    setModoEscuro(novoValor);
    try {
      await AsyncStorage.setItem(CHAVE_ARMAZENAMENTO, novoValor ? 'escuro' : 'claro');
    } catch {
    }
  }

  const cores = modoEscuro ? CORES_ESCURO : CORES_CLARO;

  if (!pronto) return null;

  return (
    <ThemeContext.Provider value={{ modoEscuro, alternarTema, cores }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTema() {
  const contexto = useContext(ThemeContext);
  if (!contexto) {
    throw new Error('useTema precisa ser usado dentro de <ThemeProvider>.');
  }
  return contexto;
}
