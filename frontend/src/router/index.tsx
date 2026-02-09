import { createHashRouter } from 'react-router';
import RootLayout from '@/layouts/root-layout';
import ErrorBoundary from '@/components/common/error-boundary';
import AuthGuard from '@/components/common/auth-guard';
import SiteConfigurationPage from '@/pages/site-configuration';
import ProfilePage from '@/pages/profile';
import MyPlanPage from '@/pages/my-plan';
import NotFoundPage from '@/pages/not-found';

export const router = createHashRouter([
  {
    path: '/',
    element: (
      <ErrorBoundary>
        <RootLayout />
      </ErrorBoundary>
    ),
    children: [
      {
        index: true,
        element: <SiteConfigurationPage />,
      },
      {
        path: 'profile',
        element: (
          <AuthGuard>
            <ProfilePage />
          </AuthGuard>
        ),
      },
      {
        path: 'plans',
        element: (
          <AuthGuard>
            <MyPlanPage />
          </AuthGuard>
        ),
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
]);
