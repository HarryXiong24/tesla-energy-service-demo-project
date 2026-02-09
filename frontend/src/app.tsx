import { useEffect } from 'react';
import { RouterProvider } from 'react-router';

import { router } from '@/router';
import { appStore, userStore } from '@/stores';
import '@/styles/global.css';

const App = () => {
  useEffect(() => {
    appStore.initTheme();
    userStore.initUser();
  }, []);

  return (
    <>
      <RouterProvider router={router} />
    </>
  );
};

export default App;
