'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

export default function AdminSettingsPage() {
  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Platform Settings</h1>
        <p className="text-muted-foreground">Configure global marketplace settings.</p>
      </div>

      <div className="grid gap-6">
        <section className="bg-white p-6 rounded-lg border border-gray-200">
          <h2 className="text-lg font-semibold mb-4">General Configuration</h2>
          <div className="grid gap-4 max-w-xl">
            <div className="grid gap-2">
              <Label>Site Name</Label>
              <Input defaultValue="White Market" />
            </div>
            <div className="grid gap-2">
              <Label>Support Email</Label>
              <Input defaultValue="support@whitemarket.com" />
            </div>
          </div>
        </section>

        <section className="bg-white p-6 rounded-lg border border-gray-200">
          <h2 className="text-lg font-semibold mb-4">Marketplace Features</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>User Registration</Label>
                <p className="text-sm text-muted-foreground">Allow new users to sign up</p>
              </div>
              <Switch defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Listing Approval</Label>
                <p className="text-sm text-muted-foreground">Require admin approval for new listings</p>
              </div>
              <Switch />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Maintenance Mode</Label>
                <p className="text-sm text-muted-foreground">Disable public access to the marketplace</p>
              </div>
              <Switch />
            </div>
          </div>
        </section>

        <div className="flex justify-end">
          <Button>Save Configuration</Button>
        </div>
      </div>
    </div>
  );
}
