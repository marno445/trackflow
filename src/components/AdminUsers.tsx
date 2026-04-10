import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  UserPlus, 
  ShieldCheck, 
  Crown, 
  Ban, 
  CheckCircle, 
  Trash2, 
  Eye, 
  EyeOff,
  ArrowUpCircle,
  Loader2
} from 'lucide-react';
import { User } from '../App';

type AdminUsersProps = {
  user: User;
};

export default function AdminUsers({ user }: AdminUsersProps) {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showPass, setShowPass] = useState<Record<string, boolean>>({});
  
  // Form state
  const [newUsername, setNewUsername] = useState('');
  const [newName, setNewName] = useState('');
  const [newPass, setNewPass] = useState('');
  const [newRole, setNewRole] = useState('free');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await axios.get('/api/admin/users');
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const isAdmin = newRole === 'admin';
      const isPremium = newRole === 'premium' || isAdmin;
      
      await axios.post('/api/admin/users', {
        username: newUsername,
        pass: newPass,
        name: newName,
        role: isAdmin ? 'admin' : 'user',
        isPremium,
        isBanned: false,
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(newName)}&background=random&color=fff`,
        readNotifs: []
      });
      
      alert('User berhasil dibuat!');
      setNewUsername(''); setNewName(''); setNewPass('');
      fetchUsers();
    } catch (err) {
      alert('Gagal membuat user.');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleBan = async (username: string, currentBan: boolean) => {
    try {
      await axios.patch(`/api/admin/users/${username}`, { isBanned: !currentBan });
      fetchUsers();
    } catch (err) {
      alert('Gagal mengubah status ban.');
    }
  };

  const togglePremium = async (username: string, currentPremium: boolean) => {
    try {
      await axios.patch(`/api/admin/users/${username}`, { isPremium: !currentPremium });
      fetchUsers();
    } catch (err) {
      alert('Gagal mengubah status premium.');
    }
  };

  const handleDelete = async (username: string) => {
    if (username === user.username) return alert('Tidak bisa hapus diri sendiri!');
    if (!confirm(`Hapus user ${username}?`)) return;
    try {
      await axios.delete(`/api/admin/users/${username}`);
      fetchUsers();
    } catch (err) {
      alert('Gagal menghapus user.');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-xl font-bold flex items-center gap-2 dark:text-white">
          <ShieldCheck className="w-6 h-6 text-purple-600" /> Manajemen Pengguna
        </h3>
        <p className="text-sm text-gray-500">Kelola akun dan hak akses pengguna sistem.</p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-6">
        <h4 className="text-lg font-bold mb-4 flex items-center gap-2 dark:text-white">
          <UserPlus className="w-5 h-5 text-blue-600" /> Tambah Pengguna Baru
        </h4>
        <form onSubmit={handleAddUser} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input 
            placeholder="Username" 
            value={newUsername} onChange={e => setNewUsername(e.target.value)}
            className="bg-gray-50 border border-gray-300 text-sm rounded-lg p-2.5 dark:bg-gray-900 dark:border-gray-600 dark:text-white"
            required
          />
          <input 
            placeholder="Nama Tampilan" 
            value={newName} onChange={e => setNewName(e.target.value)}
            className="bg-gray-50 border border-gray-300 text-sm rounded-lg p-2.5 dark:bg-gray-900 dark:border-gray-600 dark:text-white"
            required
          />
          <input 
            placeholder="Password" 
            value={newPass} onChange={e => setNewPass(e.target.value)}
            className="bg-gray-50 border border-gray-300 text-sm rounded-lg p-2.5 dark:bg-gray-900 dark:border-gray-600 dark:text-white"
            required
          />
          <select 
            value={newRole} onChange={e => setNewRole(e.target.value)}
            className="bg-gray-50 border border-gray-300 text-sm rounded-lg p-2.5 dark:bg-gray-900 dark:border-gray-600 dark:text-white"
          >
            <option value="free">User (Gratis)</option>
            <option value="premium">User (Premium)</option>
            <option value="admin">Administrator</option>
          </select>
          <div className="md:col-span-2">
            <button 
              disabled={submitting}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium flex items-center gap-2 transition-colors disabled:opacity-50"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
              Buat Akun
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-500 uppercase bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
              <tr>
                <th className="px-6 py-4">Pengguna</th>
                <th className="px-6 py-4">Autentikasi</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4 text-center">Kontrol</th>
                <th className="px-6 py-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {users.map((u) => (
                <tr key={u.username} className="hover:bg-gray-50 dark:hover:bg-gray-800/60 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img src={u.avatar} className="w-8 h-8 rounded-full object-cover" />
                      <div>
                        <div className="font-semibold dark:text-white">{u.name}</div>
                        <div className="text-xs text-gray-500">{u.role.toUpperCase()}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-xs dark:text-white font-mono">ID: {u.username}</div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs font-mono text-gray-500">
                        {showPass[u.username] ? u.pass : '••••••••'}
                      </span>
                      <button onClick={() => setShowPass(prev => ({...prev, [u.username]: !prev[u.username]}))}>
                        {showPass[u.username] ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                      </button>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    {u.isBanned ? (
                      <span className="bg-red-100 text-red-800 text-[10px] px-2 py-0.5 rounded-full font-bold">BANNED</span>
                    ) : u.role === 'admin' ? (
                      <span className="bg-purple-100 text-purple-800 text-[10px] px-2 py-0.5 rounded-full font-bold">ADMIN</span>
                    ) : u.isPremium ? (
                      <span className="bg-yellow-100 text-yellow-800 text-[10px] px-2 py-0.5 rounded-full font-bold">PREMIUM</span>
                    ) : (
                      <span className="bg-gray-100 text-gray-600 text-[10px] px-2 py-0.5 rounded-full font-bold">FREE</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-2">
                      <button 
                        onClick={() => togglePremium(u.username, u.isPremium)}
                        className="p-1.5 bg-yellow-50 text-yellow-600 rounded-lg hover:bg-yellow-100"
                        title="Toggle Premium"
                      >
                        <ArrowUpCircle className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => toggleBan(u.username, u.isBanned)}
                        className={cn("p-1.5 rounded-lg", u.isBanned ? "bg-green-50 text-green-600 hover:bg-green-100" : "bg-red-50 text-red-600 hover:bg-red-100")}
                        title={u.isBanned ? "Unban" : "Ban"}
                      >
                        {u.isBanned ? <CheckCircle className="w-4 h-4" /> : <Ban className="w-4 h-4" />}
                      </button>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <button 
                      onClick={() => handleDelete(u.username)}
                      className="text-gray-400 hover:text-red-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
