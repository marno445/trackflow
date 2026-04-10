import React, { useState } from 'react';
import axios from 'axios';
import { 
  Save, 
  CheckCircle, 
  Copy, 
  MapPin, 
  Camera, 
  Video, 
  Mic, 
  Clipboard,
  Loader2,
  ArrowLeft
} from 'lucide-react';
import { User } from '../App';

type GenerateLinkProps = {
  user: User;
};

export default function GenerateLink({ user }: GenerateLinkProps) {
  const [targetUrl, setTargetUrl] = useState('');
  const [modules, setModules] = useState({
    modLoc: false,
    modPhotoFront: false,
    modPhotoBack: false,
    modVideoFront: false,
    modVideoBack: false,
    modAudio: false,
    modClipboard: false
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ shortUrl: string, shortCode: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const handleToggle = (key: keyof typeof modules) => {
    setModules(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await axios.post('/api/links', {
        ownerId: user.username,
        targetUrl,
        ...modules
      });
      setResult(res.data);
    } catch (err) {
      alert('Gagal membuat tautan.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result.shortUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (result) {
    return (
      <div className="max-w-2xl mx-auto text-center space-y-6">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 text-green-600 mb-4">
          <CheckCircle className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold dark:text-white">Tautan Berhasil Disimpan!</h3>
        <p className="text-sm text-gray-500">Tautan ini sekarang aktif dan siap digunakan untuk pelacakan.</p>
        
        <div className="flex items-center gap-2 bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
          <input 
            type="text" 
            readOnly 
            value={result.shortUrl} 
            className="flex-1 bg-transparent border-none outline-none font-mono text-sm dark:text-white"
          />
          <button 
            onClick={handleCopy}
            className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all ${
              copied ? 'bg-green-500 text-white' : 'bg-gray-900 text-white dark:bg-white dark:text-gray-900'
            }`}
          >
            {copied ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Tersalin' : 'Salin'}
          </button>
        </div>

        <button 
          onClick={() => { setResult(null); setTargetUrl(''); setModules({
            modLoc: false, modPhotoFront: false, modPhotoBack: false, modVideoFront: false, modVideoBack: false, modAudio: false, modClipboard: false
          }); }}
          className="text-sm text-blue-600 font-medium hover:underline flex items-center justify-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" /> Buat Tautan Lain
        </button>
      </div>
    );
  }

  const moduleList = [
    { id: 'modLoc', label: 'GPS Presisi', icon: MapPin, color: 'text-green-500', desc: 'Minta Izin Lokasi Akurat' },
    { id: 'modPhotoFront', label: 'Foto Depan', icon: Camera, color: 'text-blue-500', desc: 'Minta Izin Kamera Depan' },
    { id: 'modPhotoBack', label: 'Foto Belakang', icon: Camera, color: 'text-blue-700', desc: 'Minta Izin Kamera Belakang' },
    { id: 'modVideoFront', label: 'Video Depan 3s', icon: Video, color: 'text-red-500', desc: 'Rekam Video Depan Singkat' },
    { id: 'modVideoBack', label: 'Video Belakang 3s', icon: Video, color: 'text-red-700', desc: 'Rekam Video Belakang' },
    { id: 'modAudio', label: 'Voice 3s', icon: Mic, color: 'text-purple-500', desc: 'Minta Izin Mikrofon' },
    { id: 'modClipboard', label: 'Papan Klip', icon: Clipboard, color: 'text-yellow-600', desc: 'Minta Izin Akses Clipboard' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h3 className="text-xl font-bold dark:text-white">Pembuat Tautan Pelacak</h3>
        <p className="text-sm text-gray-500">Tentukan izin perangkat apa yang ingin diminta saat target mengklik tautan.</p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4 border-b border-gray-200 dark:border-gray-700 pb-6">
            <div>
              <label className="block text-sm font-medium mb-1 dark:text-gray-300">URL Tujuan Akhir (Destinasi) <span className="text-red-500">*</span></label>
              <input 
                type="url" 
                required 
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                placeholder="https://contoh-website.com..." 
                className="w-full bg-gray-50 border border-gray-300 text-sm rounded-lg p-2.5 dark:bg-gray-900 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 outline-none transition-all dark:text-white"
              />
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold mb-3 dark:text-white">Modul Ekstraksi Data Target</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="flex items-start p-3 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800/80 opacity-70">
                <div className="flex items-center h-5"><input type="checkbox" checked disabled className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded" /></div>
                <div className="ml-3 text-sm"><span className="font-medium dark:text-white">Data Jaringan Dasar</span><p className="text-[10px] text-gray-500 mt-0.5">IP, OS, Browser, Baterai.</p></div>
              </div>

              {moduleList.map((mod) => (
                <label key={mod.id} className="flex items-start p-3 border border-gray-200 dark:border-gray-700 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                  <div className="flex items-center h-5">
                    <input 
                      type="checkbox" 
                      checked={modules[mod.id as keyof typeof modules]}
                      onChange={() => handleToggle(mod.id as keyof typeof modules)}
                      className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded" 
                    />
                  </div>
                  <div className="ml-3 text-sm">
                    <span className="font-medium flex items-center gap-1 dark:text-white">
                      <mod.icon className={`w-3.5 h-3.5 ${mod.color}`} /> {mod.label}
                    </span>
                    <p className="text-[10px] text-gray-500 mt-0.5">{mod.desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full sm:w-auto px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium flex items-center justify-center gap-2 shadow-sm transition-colors disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Buat & Simpan ke Database
          </button>
        </form>
      </div>
    </div>
  );
}
