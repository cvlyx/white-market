'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useAuthStore } from '@/store/useAuthStore';
import { useState, useEffect } from 'react';
import { userService } from '@/services/api';
import { toast } from 'sonner';
import Cookies from 'js-cookie';

export default function SettingsPage() {
  const { user, login } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user?.email) {
      setEmail(user.email);
    }
  }, [user]);

  const handleUpdateSecurity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('user_id', String(user.id));
      formData.append('email', email);
      
      if (password) {
        formData.append('password', password);
      }

      const response = await userService.updateProfile(formData);
      
      if (response.success && response.user) {
         // Update local user store
         const updatedUser = { ...user, ...response.user };
         login(updatedUser); 
         // Update Cookie
         Cookies.set('user', JSON.stringify(updatedUser), { expires: 7 });
         
         toast.success('Security settings updated successfully');
         setPassword(''); // Clear password field
      } else {
        toast.error('Failed to update settings');
      }
    } catch (error) {
      console.error(error);
      toast.error('An error occurred while updating settings');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">Manage your account settings and preferences.</p>
      </div>

      <div className="space-y-6">
        <section className="bg-white p-6 rounded-lg border border-gray-200">
          <h2 className="text-lg font-semibold mb-4">Account Security</h2>
          <form onSubmit={handleUpdateSecurity} className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="email">Email Address</Label>
              <Input 
                id="email" 
                type="email" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">New Password</Label>
              <Input 
                id="password" 
                type="password" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Leave blank to keep current password"
              />
            </div>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Updating...' : 'Update Security Settings'}
            </Button>
          </form>
        </section>

        <section className="bg-white p-6 rounded-lg border border-gray-200">
          <h2 className="text-lg font-semibold mb-4">Notifications</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Email Notifications</Label>
                <p className="text-sm text-muted-foreground">Receive emails about new messages and orders</p>
              </div>
              <Switch defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Marketing Emails</Label>
                <p className="text-sm text-muted-foreground">Receive emails about new features and promotions</p>
              </div>
              <Switch />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
