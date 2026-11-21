import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CORES_CLARO, CORES_ESCURO } from '../theme';

const ThemeContext = createContext(null);
const CHAVE_ARMAZENAMENTO = '@tcc_idosos_tema';

export function ThemeProvider({ children }) {
  const [modoEscuro, setModoEscuro] = useState(false);
  const [pronto, setPronto] = useState(false);

  // Carrega a preferência salva assim que o app abre
  useEffect(() => {
    (async () => {
      try {
        const salvo = await AsyncStorage.getItem(CHAVE_ARMAZENAMENTO);
        if (salvo === 'escuro') setModoEscuro(true);
      } catch (erro) {
        // Se não conseguir ler, apenas segue com o tema claro (padrão)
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
    } catch (erro) {
      // Se falhar ao salvar, o app continua funcionando, só não vai lembrar
      // a escolha na próxima vez que abrir.
    }
  }

  const cores = modoEscuro ? CORES_ESCURO : CORES_CLARO;

  // Evita um "flash" com o tema errado enquanto carrega a preferência salva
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
