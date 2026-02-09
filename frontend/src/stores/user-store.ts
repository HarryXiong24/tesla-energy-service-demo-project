import { makeAutoObservable, runInAction } from 'mobx';
import { type User, getUser } from '../api/user';

class UserStore {
  user: User | null = null;
  loading: boolean = false;

  constructor() {
    makeAutoObservable(this);
  }

  setUser(user: User | null) {
    this.user = user;
  }

  getUser() {
    return this.user;
  }

  // initialize user from local storage token
  async initUser() {
    const token = localStorage.getItem('token');
    if (!token) {
      return;
    }

    runInAction(() => {
      this.loading = true;
    });

    try {
      const res = await getUser();
      if (res.status === 0 && res.data) {
        runInAction(() => {
          this.user = res.data;
        });
      } else {
        // token might be invalid/expired, remove it from local storage
        localStorage.removeItem('token');
      }
    } catch (error) {
      console.error('Failed to init user:', error);
      localStorage.removeItem('token');
    } finally {
      runInAction(() => {
        this.loading = false;
      });
    }
  }
}

// when Vite HMR is enabled, the store instance is preserved across updates, so we don't need to create a new instance every time
// see: https://vite.dev/guide/api-hmr.html#hot-data
const createStore = (): UserStore => {
  if (import.meta.hot) {
    if (!import.meta.hot.data.store) {
      import.meta.hot.data.store = new UserStore();
    }
    import.meta.hot.accept();
    return import.meta.hot.data.store;
  }
  return new UserStore();
};

export const userStore = createStore();
