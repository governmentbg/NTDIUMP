import { createContext, useContext } from "react";

interface ThemeContextType {
  forceDark: boolean;
  setForceDark: (value: boolean) => void;
}

export const ThemeContext = createContext<ThemeContextType>({
  forceDark: false,
  setForceDark: () => { },
});

export const useThemeContext = () => useContext(ThemeContext);