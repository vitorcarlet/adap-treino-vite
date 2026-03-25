"use client";
import {
  createContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";

interface DarkModeContextType {
  darkMode: boolean;
  toggleDarkMode: () => void;
}

// eslint-disable-next-line react-refresh/only-export-components
export const DarkModeContext = createContext<DarkModeContextType | null>(null);

interface DarkModeProviderProps {
  children: ReactNode;
}

export const DarkModeProvider = ({ children }: DarkModeProviderProps) => {
  // Inicialização "Lazy": Ocorre apenas uma vez na montagem.
  // Lemos o localStorage ou verificamos se a classe 'dark' já está no HTML
  // para garantir que o React comece com o valor correto.
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    // Verificação de segurança caso o código corra fora do browser (SSR)
    if (typeof window !== "undefined") {
      const savedMode = localStorage.getItem("darkMode");
      if (savedMode) {
        return JSON.parse(savedMode);
      }
      return window.matchMedia("(prefers-color-scheme: dark)").matches;
    }
    return false;
  });

  // Este useEffect serve apenas para as trocas futuras feitas pelo utilizador.
  // A inicialização já foi tratada pelo script no HTML.
  useEffect(() => {
    localStorage.setItem("darkMode", JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  const toggleDarkMode = () => {
    setDarkMode((prevMode) => !prevMode);
  };

  return (
    <DarkModeContext.Provider value={{ darkMode, toggleDarkMode }}>
      {children}
    </DarkModeContext.Provider>
  );
};
