import { type ReactNode, useState } from 'react';
import { useNavigate } from 'react-router';
import { observer } from 'mobx-react-lite';
import { Button } from '@/components/ui/button';
import { userStore } from '@/stores';
import AuthDialog from '@/components/common/auth-dialog';

interface AuthGuardProps {
  children: ReactNode;
}

const AuthGuard = observer(({ children }: AuthGuardProps) => {
  const [showAuth, setShowAuth] = useState(true);
  const navigate = useNavigate();

  if (userStore.loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (userStore.user) {
    return <>{children}</>;
  }

  return (
    <div className="flex flex-col items-center justify-center py-12">
      <h1 className="mb-2 text-2xl font-semibold">Authentication Required</h1>
      <p className="text-muted-foreground mb-4">Please sign in to access this page.</p>
      <Button onClick={() => navigate('/')}>Back to Home</Button>
      <AuthDialog
        open={showAuth}
        setOpen={(open) => {
          setShowAuth(open);
        }}
      />
    </div>
  );
});

export default AuthGuard;
