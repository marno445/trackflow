import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Link as LinkIcon, 
  MousePointerClick, 
  HardDrive, 
  CloudLightning,
  Plus,
  Trash2,
  Monitor,
  MapPin,
  Camera,
  Video,
  Mic,
  Clipboard
} from 'lucide-react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { User } from '../App';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

type DashboardProps = {
  user: User;
};

export default function Dashboard({ user }: DashboardProps) {
  const [links, setLinks] = useState<any[]>([]);
  const [logsCount, setLogsCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [linksRes, logsRes] = await Promise.all([
        axios.get(`/api/links?username=${user.username}`),
        axios.get(`/api/logs?username=${user.username}`)
      ]);
      setLinks(linksRes.data);
      setLogsCount(logsRes.data.length);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteLink = async (id: string) => {
    if (!confirm('Hapus tautan ini?')) return;
    try {
      await axios.delete(`/api/links/${id}`);
      setLinks(links.filter(l => l.id !== id));
    } catch (err) {
      alert('Gagal menghapus tautan.');
    }
  };

  const totalClicks = links.reduce((acc, curr) => acc + (curr.clicks || 0), 0);

  const chartData = {
    labels: ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'],
    datasets: [{
      label: 'Klik',
      data: [12, 19, 3, 5, 2, 3, 7], // Mock data for trend
      borderColor: '#2563eb',
      backgroundColor: 'rgba(37, 99, 235, 0.1)',
      borderWidth: 2,
      tension: 0.4,
      fill: true
    }]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: { y: { beginAtZero: true } }
  };

  const stats = [
    { label: 'Tautan Dibuat', value: links.length, icon: LinkIcon, color: 'bg-blue-50 text-blue-600' },
    { label: 'Total Klik', value: totalClicks, icon: MousePointerClick, color: 'bg-green-50 text-green-600' },
    { label: 'Data Berhasil Diambil', value: logsCount, icon: HardDrive, color: 'bg-orange-50 text-orange-600' },
    { label: 'Sistem Cloud', value: 'Aktif', icon: CloudLightning, color: 'bg-purple-50 text-purple-600' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-xl font-bold dark:text-white">Ringkasan Sistem</h3>
          <p className="text-sm text-gray-500">Pantau statistik tautan yang Anda buat secara Real-time.</p>
        </div>
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 shadow-md transition-colors">
          <Plus className="w-4 h-4" /> Tautan Baru
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white dark:bg-gray-800 p-5 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-gray-500 font-medium">{stat.label}</p>
                <p className="text-3xl font-bold mt-1 dark:text-white">{stat.value}</p>
              </div>
              <div className={`p-2 rounded-lg ${stat.color} dark:bg-opacity-20`}>
                <stat.icon className="w-5 h-5" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-5 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
          <h4 className="text-base font-semibold mb-4 dark:text-white">Tren Aktivitas</h4>
          <div className="h-64">
            <Line data={chartData} options={chartOptions} />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-5 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
          <h4 className="text-base font-semibold mb-4 dark:text-white">Status Akun</h4>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
              <span className="text-sm text-gray-500">Limit Tautan</span>
              <span className="text-sm font-bold dark:text-white">
                {user.role === 'admin' || user.isPremium ? 'Tak Terbatas' : `${links.length} / 3`}
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
              <span className="text-sm text-gray-500">Penyimpanan Cloud</span>
              <span className="text-sm font-bold text-green-500">Aktif</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
              <span className="text-sm text-gray-500">Keamanan API</span>
              <span className="text-sm font-bold text-blue-500">Tinggi</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 p-5 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h4 className="text-base font-semibold dark:text-white">Riwayat Tautan Saya</h4>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-500 uppercase bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
              <tr>
                <th className="px-4 py-3 font-medium">Tautan Singkat</th>
                <th className="px-4 py-3 font-medium">URL Tujuan</th>
                <th className="px-4 py-3 font-medium">Modul Aktif</th>
                <th className="px-4 py-3 font-medium text-center">Klik</th>
                <th className="px-4 py-3 font-medium text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {links.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-gray-500">Anda belum membuat tautan.</td>
                </tr>
              ) : (
                links.map((link) => (
                  <tr key={link.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/60 transition-colors">
                    <td className="px-4 py-3 font-mono text-blue-600 dark:text-blue-400">
                      <a href={link.shortUrl} target="_blank" rel="noreferrer" className="hover:underline">{link.shortCode}</a>
                    </td>
                    <td className="px-4 py-3 truncate max-w-[200px] text-xs text-gray-500">{link.targetUrl}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <Monitor className="w-4 h-4 text-gray-400" />
                        {link.modLoc && <MapPin className="w-4 h-4 text-green-500" />}
                        {(link.modPhotoFront || link.modPhotoBack) && <Camera className="w-4 h-4 text-blue-500" />}
                        {(link.modVideoFront || link.modVideoBack) && <Video className="w-4 h-4 text-red-500" />}
                        {link.modAudio && <Mic className="w-4 h-4 text-purple-500" />}
                        {link.modClipboard && <Clipboard className="w-4 h-4 text-yellow-600" />}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-bold text-center dark:text-white">{link.clicks || 0}</td>
                    <td className="px-4 py-3 text-center">
                      <button 
                        onClick={() => handleDeleteLink(link.id)}
                        className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
