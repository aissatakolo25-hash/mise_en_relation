import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

export type Theme = 'light' | 'dark';
export type Language = 'fr' | 'en';

interface UiState {
  theme: Theme;
  language: Language;
}

const savedTheme = (localStorage.getItem('theme') as Theme) || 'light';
const savedLang  = (localStorage.getItem('language') as Language) || 'fr';

const initialState: UiState = {
  theme: savedTheme,
  language: savedLang,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleTheme: (state) => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
      localStorage.setItem('theme', state.theme);
    },
    setTheme: (state, action: PayloadAction<Theme>) => {
      state.theme = action.payload;
      localStorage.setItem('theme', state.theme);
    },
    setLanguage: (state, action: PayloadAction<Language>) => {
      state.language = action.payload;
      localStorage.setItem('language', state.language);
    },
  },
});

export const { toggleTheme, setTheme, setLanguage } = uiSlice.actions;
export default uiSlice.reducer;
