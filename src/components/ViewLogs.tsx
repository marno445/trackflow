import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Search, 
  Eye, 
  Trash2, 
  Camera, 
  Video, 
  Mic, 
  Clipboard,
  FileSearch,
  X,
  Server,
  Smartphone,
  MapPin,
  Zap,
  MapPinOff,
  ClipboardX
} from 'lucide-react';
import { User } from '../App';

type ViewLogsProps = {
  user: User;
};

export default function ViewLogs({ user }: ViewLogsProps) {
  const [logs, setLogs] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [selectedLog, setSelectedLog] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const res = await axios.get(`/api/logs?username=${user.username}`);
      setLogs(res.data.sort((a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteLog = async (id: string) => {
    if (!confirm('Hapus data ini?')) return;
    try {
      await axios.delete(`/api/logs/${id}`);
      setLogs(logs.filter(l => l.id !== id));
    } catch (err) {
      alert('Gagal menghapus log.');
    }
  };

  const filteredLogs = logs.filter(log => 
    log.ipAddress?.toLowerCase().includes(search.toLowerCase()) ||
    log.linkCode?.toLowerCase().includes(search.toLowerCase()) ||
    log.hardware?.os?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-xl font-bold dark:text-white">Data Ekstensif Masuk (Logs)</h3>
          <p className="text-sm text-gray-500">Data hasil tracking dari tautan Anda.</p>
        </div>
        <div className="relative w-full sm:w-72">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="w-4 h-4 text-gray-400" />
          </div>
          <input 
            type="text" 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari IP, OS, Kode..." 
            className="w-full bg-white border border-gray-300 text-sm rounded-xl pl-10 p-2.5 dark:bg-gray-800 dark:border-gray-700 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 transition-all shadow-sm"
          />
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
        <div className="overflow-x-auto min-h-[300px]">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-500 uppercase bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
              <tr>
                <th className="px-6 py-4">Waktu</th>
                <th className="px-6 py-4">Asal Tautan</th>
                <th className="px-6 py-4">Sistem Dasar</th>
                <th className="px-6 py-4 text-center">Data Media</th>
                <th className="px-6 py-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-gray-500">
                    {loading ? 'Memuat data...' : 'Tidak ada data ditemukan.'}
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/60 transition-colors">
                    <td className="px-6 py-4 text-xs text-gray-500 dark:text-gray-400">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-mono text-xs text-blue-600 bg-blue-50 dark:bg-blue-900/30 px-1.5 py-0.5 rounded">
                        {log.linkCode}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-mono text-xs font-medium text-gray-900 dark:text-white">{log.ipAddress}</div>
                      <div className="text-[10px] text-gray-500 mt-1">{log.hardware?.os}</div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex justify-center gap-2">
                        {log.media?.photoFrontUrl && <Camera className="w-4 h-4 text-blue-500" />}
                        {log.media?.videoFrontUrl && <Video className="w-4 h-4 text-red-500" />}
                        {log.media?.audioUrl && <Mic className="w-4 h-4 text-purple-500" />}
                        {log.clipboardText && <Clipboard className="w-4 h-4 text-yellow-600" />}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button 
                          onClick={() => setSelectedLog(log)}
                          className="px-3 py-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-900/30 dark:hover:bg-blue-900/50 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 shadow-sm"
                        >
                          <Eye className="w-3.5 h-3.5" /> Lihat
                        </button>
                        <button 
                          onClick={() => handleDeleteLog(log.id)}
                          className="px-3 py-1.5 bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/30 dark:hover:bg-red-900/50 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 shadow-sm"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-gray-900/70 backdrop-blur-sm p-4 sm:p-6">
          <div className="bg-white dark:bg-gray-800 w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[95vh] sm:max-h-[90vh]">
            <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center bg-gray-50/50 dark:bg-gray-900/50 shrink-0">
              <h3 className="font-bold text-lg flex items-center gap-2 dark:text-white">
                <FileSearch className="w-5 h-5 text-blue-600" /> Detail Laporan Data
              </h3>
              <button 
                onClick={() => setSelectedLog(null)}
                className="text-gray-400 hover:text-red-500 transition-colors bg-gray-100 hover:bg-red-50 dark:bg-gray-700 p-1.5 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-5 overflow-y-auto flex-1 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-gray-50 dark:bg-gray-900/50 p-4 rounded-xl border border-gray-200 dark:border-gray-700">
                  <h4 className="text-sm font-bold mb-3 flex items-center gap-1.5 dark:text-white">
                    <Server className="w-4 h-4 text-blue-500" /> Info Jaringan
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between border-b border-gray-200 dark:border-gray-700 pb-1">
                      <span className="text-gray-500">IP Address</span>
                      <span className="font-mono font-medium dark:text-white">{selectedLog.ipAddress}</span>
                    </div>
                    <div className="flex justify-between border-b border-gray-200 dark:border-gray-700 pb-1">
                      <span className="text-gray-500">Provider (ISP)</span>
                      <span className="font-medium text-right dark:text-white">{selectedLog.network?.isp || '-'}</span>
                    </div>
                  </div>
                </div>
                
                <div className="bg-gray-50 dark:bg-gray-900/50 p-4 rounded-xl border border-gray-200 dark:border-gray-700">
                  <h4 className="text-sm font-bold mb-3 flex items-center gap-1.5 dark:text-white">
                    <Smartphone className="w-4 h-4 text-purple-500" /> Hardware
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between border-b border-gray-200 dark:border-gray-700 pb-1">
                      <span className="text-gray-500">Sistem Operasi</span>
                      <span className="font-medium dark:text-white">{selectedLog.hardware?.os}</span>
                    </div>
                    <div className="flex justify-between border-b border-gray-200 dark:border-gray-700 pb-1">
                      <span className="text-gray-500">Baterai</span>
                      <span className="font-medium flex items-center dark:text-white">
                        {selectedLog.hardware?.batteryLevel || '-'} 
                        {selectedLog.hardware?.isCharging && <Zap className="w-3 h-3 text-yellow-500 ml-1" />}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {selectedLog.location?.lat && (
                <div className="space-y-2">
                  <h4 className="text-sm font-bold flex items-center gap-1.5 dark:text-white">
                    <MapPin className="w-4 h-4 text-green-500" /> Lokasi (GPS)
                  </h4>
                  <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                    <div className="p-3 border-b border-gray-200 dark:border-gray-700 text-sm">
                      <span className="text-gray-500 font-medium">Koordinat:</span> 
                      <span className="font-mono dark:text-white ml-2">{selectedLog.location.lat}, {selectedLog.location.lng}</span>
                    </div>
                    <div className="w-full h-64 bg-gray-200 dark:bg-gray-800">
                      <iframe 
                        width="100%" 
                        height="100%" 
                        frameBorder="0" 
                        style={{ border: 0 }} 
                        src={`https://maps.google.com/maps?q=${selectedLog.location.lat},${selectedLog.location.lng}&z=16&output=embed`}
                      />
                    </div>
                  </div>
                </div>
              )}

              {selectedLog.clipboardText && (
                <div className="space-y-2">
                  <h4 className="text-sm font-bold flex items-center gap-1.5 dark:text-white">
                    <Clipboard className="w-4 h-4 text-yellow-600" /> Papan Klip
                  </h4>
                  <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
                    <pre className="text-sm dark:text-gray-200 whitespace-pre-wrap font-mono break-words">
                      {selectedLog.clipboardText}
                    </pre>
                  </div>
                </div>
              )}

              {selectedLog.media && (
                <div className="space-y-2">
                  <h4 className="text-sm font-bold flex items-center gap-1.5 dark:text-white">
                    <FileSearch className="w-4 h-4 text-orange-500" /> Media Terpilih
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedLog.media.photoFrontUrl && (
                      <div className="bg-gray-50 dark:bg-gray-900/50 p-3 rounded-xl border border-gray-200 dark:border-gray-700">
                        <p className="text-xs font-bold mb-2 dark:text-white">Foto Depan</p>
                        <img src={selectedLog.media.photoFrontUrl} className="rounded-lg w-full bg-black max-h-48 object-contain" />
                      </div>
                    )}
                    {selectedLog.media.videoFrontUrl && (
                      <div className="bg-gray-50 dark:bg-gray-900/50 p-3 rounded-xl border border-gray-200 dark:border-gray-700">
                        <p className="text-xs font-bold mb-2 dark:text-white">Video Depan</p>
                        <video src={selectedLog.media.videoFrontUrl} controls className="rounded-lg w-full bg-black max-h-48" />
                      </div>
                    )}
                    {selectedLog.media.audioUrl && (
                      <div className="bg-gray-50 dark:bg-gray-900/50 p-3 rounded-xl border border-gray-200 dark:border-gray-700 md:col-span-2">
                        <p className="text-xs font-bold mb-2 dark:text-white">Rekaman Suara</p>
                        <audio src={selectedLog.media.audioUrl} controls className="w-full" />
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
