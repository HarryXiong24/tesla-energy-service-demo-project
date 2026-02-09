import { makeAutoObservable } from 'mobx';

export type Theme = 'light' | 'dark' | 'system';

const THEME_STORAGE_KEY = 'global-theme';

class AppStore {
  theme: Theme = 'system';

  constructor() {
    makeAutoObservable(this);
  }

  get effectiveTheme(): Theme {
    if (this.theme === 'system') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return this.theme;
  }

  initTheme = (): void => {
    const saved = localStorage.getItem(THEME_STORAGE_KEY) as Theme | null;
    if (saved && ['light', 'dark', 'system'].includes(saved)) {
      this.theme = saved;
    }
    this.applyTheme();
  };

  setTheme = (theme: Theme): void => {
    this.theme = theme;
    localStorage.setItem(THEME_STORAGE_KEY, theme);
    this.applyTheme();
  };

  private applyTheme = (): void => {
    document.documentElement.classList.remove('light', 'dark');
    document.documentElement.classList.add(this.effectiveTheme);
  };
}

// when Vite HMR is enabled, the store instance is preserved across updates, so we don't need to create a new instance every time
// see: https://vite.dev/guide/api-hmr.html#hot-data
const createStore = (): AppStore => {
  if (import.meta.hot) {
    if (!import.meta.hot.data.store) {
      import.meta.hot.data.store = new AppStore();
    }
    import.meta.hot.accept();
    return import.meta.hot.data.store;
  }
  return new AppStore();
};

export const appStore = createStore();
