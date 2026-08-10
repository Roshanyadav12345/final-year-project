import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import ConfirmModal from '../components/ConfirmModal';

export default function UserManagementPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirmConfig, setConfirmConfig] = useState({
    isOpen: false,
    userId: null,
    currentStatus: null,
    isLoading: false
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/admin/users');
      setUsers(res.data.data);
    } catch (error) {
      toast.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleClick = (userId, currentStatus) => {
    setConfirmConfig({ isOpen: true, userId, currentStatus, isLoading: false });
  };

  const executeToggle = async () => {
    const { userId, currentStatus } = confirmConfig;
    if (!userId) return;

    setConfirmConfig(prev => ({ ...prev, isLoading: true }));
    try {
      const newStatus = !currentStatus;
      await api.patch(`/admin/users/${userId}/status`, { isBanned: newStatus });
      toast.success(`User ${newStatus ? 'banned' : 'unbanned'} successfully`);
      setUsers(users.map(u => u.id === userId ? { ...u, isBanned: newStatus } : u));
    } catch (error) {
      toast.error('Failed to update user status');
    } finally {
      setConfirmConfig({ isOpen: false, userId: null, currentStatus: null, isLoading: false });
    }
  };

  if (loading) return <div className="p-8 text-center">Loading users...</div>;

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">User Management</h1>

      <div className="bg-white shadow overflow-hidden sm:rounded-lg border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {users.map(user => (
              <tr key={user.id}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">{user.name}</div>
                  <div className="text-sm text-gray-500">{user.email}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                    {user.role}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {user.isBanned ? (
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">Banned</span>
                  ) : (
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">Active</span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  {user.role !== 'SUPER_ADMIN' && (
                    <button
                      onClick={() => handleToggleClick(user.id, user.isBanned)}
                      className={`inline-flex items-center px-3 py-1 border border-transparent rounded-md text-xs font-medium ${
                        user.isBanned ? 'text-green-700 bg-green-100 hover:bg-green-200' : 'text-red-700 bg-red-100 hover:bg-red-200'
                      }`}
                    >
                      {user.isBanned ? <><ShieldCheck className="w-3 h-3 mr-1"/> Unban</> : <><ShieldAlert className="w-3 h-3 mr-1"/> Ban</>}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        isOpen={confirmConfig.isOpen}
        title={confirmConfig.currentStatus ? "Unban User?" : "Ban User?"}
        message={confirmConfig.currentStatus 
          ? "Are you sure you want to unban this user? They will regain full access to the platform."
          : "Are you sure you want to ban this user? They will be immediately blocked from accessing their account."}
        confirmText={confirmConfig.currentStatus ? "Unban User" : "Ban User"}
        cancelText="Cancel"
        type={confirmConfig.currentStatus ? "success" : "danger"}
        isLoading={confirmConfig.isLoading}
        onConfirm={executeToggle}
        onCancel={() => setConfirmConfig({ isOpen: false, userId: null, currentStatus: null, isLoading: false })}
      />
    </div>
  );
}
