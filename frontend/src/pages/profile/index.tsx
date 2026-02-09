import { useState } from 'react';
import { observer } from 'mobx-react-lite';
import { toast } from 'sonner';
import { Check, Pencil, X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { userStore } from '@/stores';
import { updateUser } from '@/api/user';
import { runInAction } from 'mobx';
import AuthDialog from '@/components/common/auth-dialog';

const ProfilePage = observer(() => {
  const [loadingPassword, setLoadingPassword] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const [loadingEmail, setLoadingEmail] = useState(false);
  const [isEditingEmail, setIsEditingEmail] = useState(false);
  const [email, setEmail] = useState(userStore.user?.email || '');

  const [openAuthDialog, setOpenAuthDialog] = useState(false);

  const handleUpdateEmail = async () => {
    if (!userStore.user) {
      toast.error('User not found');
      return;
    }

    if (!email) {
      toast.error('Please enter an email');
      return;
    }

    if (email === userStore.user.email) {
      toast.warning('Email is already the same');
      setIsEditingEmail(false);
      return;
    }

    setLoadingEmail(true);
    try {
      const res = await updateUser(userStore.user.id, {
        ...userStore.user,
        email,
      });

      if (res.status === 0 && res.data) {
        toast.success('Email updated successfully');
        setIsEditingEmail(false);
        runInAction(() => {
          userStore.setUser(res.data);
        });
      } else {
        toast.error(res.message || 'Failed to update email');
      }
    } catch (error) {
      console.error('Update email failed: ' + error);
      toast.error('Failed to update email: ' + error);
    } finally {
      setLoadingEmail(false);
    }
  };

  const handleUpdatePassword = async () => {
    if (!userStore.user) {
      toast.error('User not found');
      return;
    }

    if (!password || !confirmPassword) {
      toast.error('Please enter both password and confirm password');
      return;
    }

    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    setLoadingPassword(true);
    try {
      const res = await updateUser(userStore.user.id, {
        ...userStore.user,
        password,
      });

      if (res.status === 0 && res.data) {
        toast.success('Password updated successfully');
        setPassword('');
        setConfirmPassword('');
        setIsChangingPassword(false);
        runInAction(() => {
          userStore.setUser(res.data);
        });
      } else {
        toast.error(res.message || 'Failed to update password');
      }
    } catch (error) {
      console.error('Update password failed:  ' + error);
      toast.error('Failed to update password: ' + error);
    } finally {
      setLoadingPassword(false);
    }
  };

  const cancelEditEmail = () => {
    setIsEditingEmail(false);
    if (userStore.user) {
      setEmail(userStore.user.email);
    }
  };

  // if user is not signed in, don't show profile page
  if (!userStore.user) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <h1 className="text-2xl font-bold">Please sign in to view your profile</h1>
        <AuthDialog open={openAuthDialog} setOpen={setOpenAuthDialog}>
          <Button variant="default" size="lg" className="mt-8" onClick={() => setOpenAuthDialog(true)}>
            Sign In
          </Button>
        </AuthDialog>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md py-12">
      <h1 className="mb-8 text-2xl font-bold">Profile Settings</h1>

      <div className="space-y-8">
        <section>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Email</h2>
            {!isEditingEmail && (
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => setIsEditingEmail(true)}>
                <Pencil className="h-4 w-4" />
              </Button>
            )}
          </div>

          {isEditingEmail ? (
            <div className="flex gap-2">
              <Input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                required
                className="flex-1"
                autoFocus
              />
              <Button type="button" variant="ghost" size="icon" onClick={cancelEditEmail} disabled={loadingEmail}>
                <X className="h-4 w-4 text-red-500" />
              </Button>
              <Button type="button" variant="ghost" size="icon" onClick={handleUpdateEmail} disabled={loadingEmail}>
                <Check className="h-4 w-4 text-green-500" />
              </Button>
            </div>
          ) : (
            <div className="bg-muted/50 text-muted-foreground rounded-md border p-2">{userStore.user.email}</div>
          )}
        </section>

        <section className="pt-4">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Password</h2>
            {!isChangingPassword && (
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => setIsChangingPassword(true)}>
                <Pencil className="h-4 w-4" />
              </Button>
            )}
          </div>

          {isChangingPassword ? (
            <>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="password">New Password</FieldLabel>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter new password"
                    minLength={6}
                    required
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="confirm-password">Confirm New Password</FieldLabel>
                  <Input
                    id="confirm-password"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    required
                  />
                </Field>
              </FieldGroup>

              <div className="flex justify-end gap-2">
                <Button
                  variant="ghost"
                  onClick={() => {
                    setIsChangingPassword(false);
                    setPassword('');
                    setConfirmPassword('');
                  }}
                  disabled={loadingPassword}
                >
                  <X className="h-4 w-4 text-red-500" />
                </Button>
                <Button variant="ghost" onClick={handleUpdatePassword} disabled={loadingPassword}>
                  <Check className="h-4 w-4 text-green-500" />
                </Button>
              </div>
            </>
          ) : (
            <p className="text-muted-foreground text-sm">Password is secure. Click edit to change.</p>
          )}
        </section>
      </div>
    </div>
  );
});

export default ProfilePage;
