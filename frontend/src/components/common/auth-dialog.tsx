import { useState, useEffect } from 'react';
import { LogOut, UserPen } from 'lucide-react';
import { toast } from 'sonner';
import { observer } from 'mobx-react-lite';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { signin, signup } from '@/api/auth';
import { signout } from '@/api/user';
import { userStore } from '@/stores';
import { useNavigate } from 'react-router';

type AuthView = 'signin' | 'signup';

// get first letter of email for avatar
const getAvatarLetter = (email: string) => {
  return email.charAt(0).toUpperCase();
};

const AuthDialog = observer(
  ({ open, setOpen, children }: { open: boolean; setOpen: (open: boolean) => void; children?: React.ReactNode }) => {
    const [view, setView] = useState<AuthView>('signin');
    const [loading, setLoading] = useState(false);

    const [signinEmail, setSigninEmail] = useState('');
    const [signinPassword, setSigninPassword] = useState('');

    const [signupEmail, setSignupEmail] = useState('');
    const [signupPassword, setSignupPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const navigate = useNavigate();

    const resetForm = () => {
      setSigninEmail('');
      setSigninPassword('');
      setSignupEmail('');
      setSignupPassword('');
      setConfirmPassword('');
    };

    useEffect(() => {
      if (open) {
        setView('signin');
      }
    }, [open]);

    const handleSignin = async () => {
      setLoading(true);

      try {
        const res = await signin({ email: signinEmail, password: signinPassword });

        if (res.status === 0 && res.data) {
          setOpen(false);
          resetForm();
          userStore.setUser({
            id: res.data.id,
            email: res.data.email,
          });
          localStorage.setItem('token', res.data.token);
          toast.success('Sign in successful!');
        }
      } catch (error) {
        console.error('Sign in failed:', error);
        toast.error('Sign in failed. Please check your email and password.');
      } finally {
        setLoading(false);
      }
    };

    const handleSignup = async () => {
      if (signupPassword !== confirmPassword) {
        toast.error('Passwords do not match');
        return;
      }

      setLoading(true);

      try {
        const res = await signup({
          email: signupEmail,
          password: signupPassword,
        });

        if (res.status === 0) {
          setOpen(false);
          resetForm();
          userStore.setUser({
            id: res.data.id,
            email: res.data.email,
          });
          localStorage.setItem('token', res.data.token);
          toast.success('Account created successfully!');
        }
      } catch (error) {
        console.error('Sign up failed:', error);
        toast.error('Sign up failed. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    const handleSignout = async () => {
      try {
        await signout();
        localStorage.removeItem('token');
        userStore.setUser(null);
        toast.success('Signed out successfully');
      } catch (error) {
        console.error('Sign out failed:', error);
        localStorage.removeItem('token');
        userStore.setUser(null);
      }
    };

    const switchView = (newView: AuthView) => {
      resetForm();
      setView(newView);
    };

    if (userStore.user) {
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full focus-visible:ring-0 focus-visible:ring-offset-0"
            >
              <div className="bg-primary text-primary-foreground flex h-6 w-6 items-center justify-center rounded-full">
                {getAvatarLetter(userStore.user.email)}
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>{userStore.user.email}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => {
                navigate('/profile');
              }}
            >
              <UserPen className="mr-1 h-4 w-4" />
              <span>Profile</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleSignout}>
              <LogOut className="mr-1 h-4 w-4 text-red-500" />
              <span className="text-red-500">Sign out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    }

    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>{children}</DialogTrigger>
        <DialogContent className="sm:max-w-[400px]">
          {view === 'signin' ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSignin();
              }}
            >
              <DialogHeader>
                <DialogTitle>Sign In</DialogTitle>
              </DialogHeader>
              <div>
                <FieldGroup className="py-4">
                  <Field>
                    <FieldLabel htmlFor="signin-email">Email</FieldLabel>
                    <Input
                      id="signin-email"
                      type="email"
                      placeholder="name@example.com"
                      value={signinEmail}
                      onChange={(e) => setSigninEmail(e.target.value)}
                      required
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="signin-password">Password</FieldLabel>
                    <Input
                      id="signin-password"
                      type="password"
                      placeholder="Enter your password"
                      value={signinPassword}
                      onChange={(e) => setSigninPassword(e.target.value)}
                      required
                    />
                  </Field>
                </FieldGroup>
                <DialogFooter className="pt-4">
                  <Button type="submit" className="w-[50%]" disabled={loading}>
                    {loading ? 'Signing in...' : 'Sign In'}
                  </Button>
                  <Button variant="outline" className="w-[50%]" onClick={() => switchView('signup')}>
                    Create Account
                  </Button>
                </DialogFooter>
              </div>
            </form>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSignup();
              }}
            >
              <DialogHeader>
                <DialogTitle>Create Account</DialogTitle>
              </DialogHeader>
              <FieldGroup className="py-4">
                <Field>
                  <FieldLabel htmlFor="signup-email">Email</FieldLabel>
                  <Input
                    id="signup-email"
                    type="email"
                    placeholder="name@example.com"
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    required
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="signup-password">Password</FieldLabel>
                  <Input
                    id="signup-password"
                    type="password"
                    placeholder="At least 6 characters"
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="confirm-password">Confirm Password</FieldLabel>
                  <Input
                    id="confirm-password"
                    type="password"
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </Field>
              </FieldGroup>
              <DialogFooter className="pt-4">
                <Button type="submit" className="w-[50%]" disabled={loading}>
                  {loading ? 'Creating...' : 'Create Account'}
                </Button>
                <Button variant="outline" className="w-[50%]" onClick={() => switchView('signin')}>
                  Back to Sign In
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    );
  }
);

export default AuthDialog;
