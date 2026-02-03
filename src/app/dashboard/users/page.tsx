'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { MoreHorizontal } from 'lucide-react';
import { useEffect, useState } from 'react';
import { userService } from '@/services/api';

import { toast } from 'sonner';

function ActionMenu({ user, onUpdateRole, onDelete }: any) {
  const [isOpen, setIsOpen] = useState(false);

  if (!user || !user.id) return null;

  return (
    <div className="relative">
      <Button variant="ghost" size="icon" onClick={() => setIsOpen(!isOpen)} className="relative z-20">
        <MoreHorizontal className="w-4 h-4" />
      </Button>
      {isOpen && (
        <>
        <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)}></div>
        <div className="absolute right-0 mt-2 w-48 bg-white border rounded-md shadow-lg z-20">
            <div className="py-1">
                <button 
                  onClick={() => { onUpdateRole(user.id, 'admin'); setIsOpen(false); }} 
                  className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  Make Admin
                </button>
                <button 
                  onClick={() => { onUpdateRole(user.id, 'seller'); setIsOpen(false); }} 
                  className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  Make Seller
                </button>
                <button 
                  onClick={() => { onUpdateRole(user.id, 'customer'); setIsOpen(false); }} 
                  className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  Make Customer
                </button>
                <div className="border-t my-1"></div>
                <button 
                  onClick={() => { onDelete(user.id); setIsOpen(false); }} 
                  className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                >
                  Delete User
                </button>
            </div>
        </div>
        </>
      )}
    </div>
  );
}

export default function UsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
        const data = await userService.getAll();
        setUsers(data);
    } catch (error) {
        console.error('Failed to fetch users', error);
        toast.error('Failed to fetch users');
    } finally {
        setIsLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this user?')) {
        try {
            await userService.delete(id);
            toast.success('User deleted successfully');
            fetchUsers(); // Refresh
        } catch (error) {
            console.error('Failed to delete user', error);
            toast.error('Failed to delete user');
        }
    }
  };

  const handleRoleUpdate = async (id: number, newRole: string) => {
      try {
          await userService.update(id, { role: newRole });
          toast.success(`User role updated to ${newRole}`);
          fetchUsers();
      } catch (error) {
          console.error('Failed to update user role', error);
          toast.error('Failed to update user role');
      }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Users</h1>
          <p className="text-muted-foreground">Manage system users and their roles.</p>
        </div>
        {/* <Button>Add User</Button> */}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Users</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {isLoading ? (
                <p>Loading users...</p>
            ) : (
                users.map((user) => (
              <div key={user.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-4">
                  <Avatar>
                    <AvatarFallback>{user.name ? user.name.charAt(0) : '?'}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{user.name}</p>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${
                    user.role === 'admin' ? 'bg-purple-100 text-purple-700' :
                    user.role === 'seller' ? 'bg-blue-100 text-blue-700' :
                    'bg-green-100 text-green-700'
                  }`}>
                    {user.role}
                  </span>
                  <ActionMenu user={user} onUpdateRole={handleRoleUpdate} onDelete={handleDelete} />
                </div>
              </div>
            )))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
