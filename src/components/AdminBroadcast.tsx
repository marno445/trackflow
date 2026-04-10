import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Radio, Send, Trash2, Loader2 } from 'lucide-react';
import { User } from '../App';

type AdminBroadcastProps = {
  user: User;
};

export default function AdminBroadcast({ user }: AdminBroadcastProps) {
  const [notifs, setNotifs] = useState<any[]>([]);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchNotifs();
  }, []);

  const fetchNotifs = async () => {
    try {
      const res = await axios.get('/api/notifications');
      setNotifs(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // We'll use the chats endpoint or a new one for notifications
      // For this app, let's assume we have a dedicated broadcast endpoint
      await axios.post('/api/chats', {
        title,
        message,
        sender: user.username,
        type: 'notification' // Distinguish from normal chat
      });
      alert('Broadcast terkirim!');
      setTitle(''); setMessage('');
      fetchNotifs();
    } catch (err) {
      alert('Gagal mengirim broadcast.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-xl font-bold dark:text-white">Broadcast Notifikasi Server</h3>
        <p className="text-sm text-gray-500">Kirim pengumuman server secara global.</p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-purple-200 dark:border-purple-800/50 shadow-sm p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
        <h4 className="text-lg font-bold mb-1 flex items-center gap-2 dark:text-white">
          <Radio className="w-5 h-5 text-purple-600" /> Kirim Notifikasi Global
        </h4>
        <p className="text-xs text-gray-500 mb-5">Pesan akan masuk ke panel bel seluruh pengguna.</p>
        
        <form onSubmit={handleSend} className="space-y-4 max-w-2xl relative z-10">
          <div>
            <label className="block text-sm font-medium mb-1 dark:text-gray-300">Judul Notifikasi</label>
            <input 
              type="text" 
              required 
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Contoh: Info Update Server v2.0" 
              className="w-full bg-gray-50 border border-gray-300 text-sm rounded-lg p-2.5 dark:bg-gray-900 dark:border-gray-600 focus:ring-2 focus:ring-purple-500 outline-none transition-all dark:text-white"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 dark:text-gray-300">Isi Pesan Singkat</label>
            <textarea 
              required 
              rows={2} 
              value={message}
              onChange={e => setMessage(e.target.value)}
              placeholder="Tulis pengumuman di sini..." 
              className="w-full bg-gray-50 border border-gray-300 text-sm rounded-lg p-2.5 dark:bg-gray-900 dark:border-gray-600 focus:ring-2 focus:ring-purple-500 outline-none transition-all dark:text-white"
            />
          </div>
          <button 
            type="submit" 
            disabled={loading}
            className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors w-full sm:w-auto shadow-md disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            Siarkan Pesan
          </button>
        </form>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h4 className="font-bold dark:text-white">Riwayat Notifikasi</h4>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-500 uppercase bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
              <tr>
                <th className="px-6 py-4">Waktu</th>
                <th className="px-6 py-4">Pesan Broadcast</th>
                <th className="px-6 py-4 text-center">Pengirim</th>
                <th className="px-6 py-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {notifs.map((n, i) => (
                <tr key={i} className="hover:bg-gray-50 dark:hover:bg-gray-800/60 transition-colors">
                  <td className="px-6 py-4 text-xs text-gray-500">
                    {new Date(n.timestamp).toLocaleString()}
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-medium text-sm dark:text-white">{n.title}</p>
                    <p className="text-xs text-gray-500">{n.message}</p>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="font-mono text-xs bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300 px-2 py-1 rounded">
                      {n.sender}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <button className="text-gray-400 hover:text-red-500">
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
