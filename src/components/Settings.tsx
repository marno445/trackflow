import React, { useState } from 'react';
import axios from 'axios';
import { Save, Camera, Crown, ShieldCheck, Loader2 } from 'lucide-react';
import { User } from '../App';

type SettingsProps = {
  user: User;
  onUpdate: (data: Partial<User>) => void;
};

export default function Settings({ user, onUpdate }: SettingsProps) {
  const [name, setName] = useState(user.name);
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!name.trim() || loading) return;
    setLoading(true);
    try {
      await axios.patch(`/api/profile/${user.username}`, { name: name.trim() });
      onUpdate({ name: name.trim() });
      alert('Profil diperbarui!');
    } catch (err) {
      alert('Gagal memperbarui profil.');
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 1000000) {
      alert('Ukuran file maksimal 1MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = async (evt) => {
      const base64 = evt.target?.result as string;
      try {
        await axios.patch(`/api/profile/${user.username}`, { avatar: base64 });
        onUpdate({ avatar: base64 });
        alert('Foto profil diperbarui!');
      } catch (err) {
        alert('Gagal mengunggah foto.');
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h3 className="text-xl font-bold dark:text-white">Pengaturan Akun</h3>
      
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
        <div className="p-6 space-y-6">
          <div className="flex items-center gap-6">
            <div className="relative group">
              <img src={user.avatar} className="w-20 h-20 rounded-full object-cover border-2 border-white dark:border-gray-700 shadow-md" />
              <label className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
                <Camera className="w-6 h-6 text-white" />
                <input type="file" className="hidden" accept="image/*" onChange={handleAvatarChange} />
              </label>
            </div>
            <div>
              <h4 className="font-bold dark:text-white">{user.name}</h4>
              <p className="text-sm text-gray-500">@{user.username}</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1.5 dark:text-gray-300">Nama Tampilan</label>
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-gray-50 border border-gray-300 text-sm rounded-lg p-2.5 dark:bg-gray-900 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 outline-none transition-all dark:text-white"
              />
            </div>

            <div className="pt-4 border-t border-gray-100 dark:border-gray-700 flex justify-between items-center">
              <div>
                <p className="font-medium text-sm dark:text-white">Status Lisensi</p>
                <p className="text-xs text-gray-500">Tipe akun Anda saat ini</p>
              </div>
              <div className={cn(
                "px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 border",
                user.role === 'admin' 
                  ? "bg-purple-50 text-purple-700 border-purple-100 dark:bg-purple-900/30 dark:text-purple-400 dark:border-purple-800"
                  : user.isPremium
                    ? "bg-yellow-50 text-yellow-700 border-yellow-100 dark:bg-yellow-900/30 dark:text-yellow-500 dark:border-yellow-800"
                    : "bg-gray-50 text-gray-600 border-gray-100 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600"
              )}>
                {user.role === 'admin' ? <ShieldCheck className="w-3 h-3" /> : user.isPremium ? <Crown className="w-3 h-3 fill-current" /> : null}
                {user.role === 'admin' ? 'Administrator' : user.isPremium ? 'Premium' : 'Gratis'}
              </div>
            </div>
          </div>

          <button 
            onClick={handleSave}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium flex items-center gap-2 transition-all shadow-sm disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Perbarui Profil
          </button>
        </div>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
