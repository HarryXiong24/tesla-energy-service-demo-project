import { Outlet, useNavigate, useLocation } from 'react-router';
import { observer } from 'mobx-react-lite';

import { Button } from '@/components/ui/button';
import ThemeSwitcher from '@/components/common/theme-switcher';
import AuthDialog from '@/components/common/auth-dialog';
import TeslaLogo from '@/assets/tesla-logo';
import { Toaster } from '@/components/ui/sonner';
import { appStore, userStore } from '@/stores';
import { CircleUserRound } from 'lucide-react';
import { useState } from 'react';

const RootLayout = observer(() => {
  const [openAuthDialog, setOpenAuthDialog] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { label: 'Site Configuration', path: '/' },
    { label: 'My Site Plans', path: '/plans', requiresAuth: true },
  ];

  const handleNavClick = (item: (typeof navItems)[number]) => {
    if (item.requiresAuth && !userStore.user) {
      setOpenAuthDialog(true);
      return;
    }
    navigate(item.path);
  };

  return (
    <div className="bg-background flex min-h-screen flex-col">
      <header className="border-border/60 bg-background/50 sticky top-0 z-50 h-16 border-b px-8">
        <nav className="grid h-full w-full grid-cols-3 items-center">
          <div className="flex cursor-pointer items-center gap-2" onClick={() => navigate('/')}>
            <TeslaLogo className="h-12! w-26!" color={appStore.effectiveTheme === 'dark' ? '#FFFFFF' : '#231F20'} />
          </div>

          <div className="flex justify-center gap-1">
            {navItems.map((item) => (
              <Button
                key={item.path}
                variant="ghost"
                className={location.pathname === item.path ? 'bg-accent' : ''}
                onClick={() => handleNavClick(item)}
              >
                {item.label}
              </Button>
            ))}
          </div>

          <div className="flex justify-end gap-2">
            <AuthDialog open={openAuthDialog} setOpen={setOpenAuthDialog}>
              <Button variant="ghost" size="icon" className="rounded-full">
                <CircleUserRound className="h-6 w-6" />
              </Button>
            </AuthDialog>
            <ThemeSwitcher />
          </div>
        </nav>
      </header>

      <main className="w-full flex-1 px-8 py-4">
        <Outlet />
        <Toaster />
      </main>

      <footer className="border-border/40 bg-muted/50 text-muted-foreground border-t py-4 text-center text-xs">
        <p>&copy; {new Date().getFullYear()} Tesla Energy Service Platform. All rights reserved.</p>
      </footer>
    </div>
  );
});

export default RootLayout;
