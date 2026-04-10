import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  LayoutDashboard, 
  Link as LinkIcon, 
  Database, 
  MessageSquare, 
  UserCog, 
  Radio, 
  Settings as SettingsIcon,
  LogOut,
  Bell,
  Moon,
  Sun,
  Menu,
  X,
  Radar,
  Cloud,
  ShieldCheck,
  Crown
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';

// Components (will be created in separate files)
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import GenerateLink from './components/GenerateLink';
import ViewLogs from './components/ViewLogs';
import Chat from './components/Chat';
import Settings from './components/Settings';
import AdminUsers from './components/AdminUsers';
import AdminBroadcast from './components/AdminBroadcast';

export type User = {
  username: string;
  name: string;
  role: 'admin' | 'user';
  isPremium: boolean;
  avatar: string;
  isBanned: boolean;
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [isDark, setIsDark] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifs, setShowNotifs] = useState(false);

  useEffect(() => {
    // Check session
    const savedUser = localStorage.getItem('trackflow_session');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    
    // Check theme
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setIsDark(true);
      document.documentElement.classList.add('dark');
    }
    
    setLoading(false);
  }, []);

  useEffect(() => {
    if (user) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const fetchNotifications = async () => {
    try {
      const res = await axios.get('/api/notifications');
      setNotifications(res.data);
      // In a real app, we'd track read status in DB. 
      // For now, we'll just show a dot if there are new ones.
      setUnreadCount(res.data.length); 
    } catch (err) {
      console.error(err);
    }
  };

  const toggleTheme = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle('dark');
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('trackflow_session');
  };

  if (loading) {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center bg-white dark:bg-gray-900">
        <Cloud className="w-12 h-12 text-blue-600 animate-bounce mb-4" />
        <h1 className="text-xl font-bold dark:text-white">TrackFlow Cloud</h1>
        <p className="text-xs text-gray-500 mt-2 font-mono">Memeriksa Sesi...</p>
      </div>
    );
  }

  if (!user) {
    return <Login onLogin={(u) => { setUser(u); localStorage.setItem('trackflow_session', JSON.stringify(u)); }} isDark={isDark} toggleTheme={toggleTheme} />;
  }

  const navItems = [
    { id: 'dashboard', label: 'Dasbor', icon: LayoutDashboard },
    { id: 'generate', label: 'Buat Tautan', icon: LinkIcon },
    { id: 'view', label: 'Lihat Data Terekam', icon: Database },
    { id: 'chat', label: 'Obrolan Global', icon: MessageSquare, badge: 'Live' },
  ];

  const adminItems = [
    { id: 'users', label: 'Manajemen Pengguna', icon: UserCog, color: 'text-purple-500' },
    { id: 'broadcast', label: 'Broadcast Notifikasi', icon: Radio, color: 'text-purple-500' },
  ];

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard': return <Dashboard user={user} />;
      case 'generate': return <GenerateLink user={user} />;
      case 'view': return <ViewLogs user={user} />;
      case 'chat': return <Chat user={user} />;
      case 'settings': return <Settings user={user} onUpdate={(u) => setUser({...user, ...u})} />;
      case 'users': return <AdminUsers user={user} />;
      case 'broadcast': return <AdminBroadcast user={user} />;
      default: return <Dashboard user={user} />;
    }
  };

  return (
    <div className="flex h-screen w-full bg-gray-50 dark:bg-[#0B0F19] text-gray-800 dark:text-gray-200 overflow-hidden">
      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-40 w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 transform transition-transform duration-300 md:relative md:translate-x-0",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="h-16 flex items-center px-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-center gap-2 text-blue-600">
            <Radar className="w-6 h-6" />
            <span className="text-lg font-bold">TrackFlow</span>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="ml-auto md:hidden text-gray-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          <p className="px-3 text-xs font-semibold text-gray-400 uppercase mb-2 mt-4">Menu Utama</p>
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => { setCurrentPage(item.id); setIsSidebarOpen(false); }}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                currentPage === item.id 
                  ? "bg-blue-50 text-blue-700 dark:bg-gray-800 dark:text-white" 
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
              )}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
              {item.badge && (
                <span className="ml-auto bg-green-100 text-green-600 py-0.5 px-2 rounded-full text-[10px] animate-pulse">
                  {item.badge}
                </span>
              )}
            </button>
          ))}

          {user.role === 'admin' && (
            <>
              <p className="px-3 text-xs font-semibold text-purple-500 uppercase mb-2 mt-6">Administrasi</p>
              {adminItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => { setCurrentPage(item.id); setIsSidebarOpen(false); }}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                    currentPage === item.id 
                      ? "bg-purple-50 text-purple-700 dark:bg-gray-800 dark:text-white" 
                      : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                  )}
                >
                  <item.icon className={cn("w-5 h-5", item.color)} />
                  {item.label}
                </button>
              ))}
            </>
          )}

          <p className="px-3 text-xs font-semibold text-gray-400 uppercase mb-2 mt-6">Sistem</p>
          <button
            onClick={() => { setCurrentPage('settings'); setIsSidebarOpen(false); }}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
              currentPage === 'settings' 
                ? "bg-blue-50 text-blue-700 dark:bg-gray-800 dark:text-white" 
                : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
            )}
          >
            <SettingsIcon className="w-5 h-5" />
            Pengaturan Akun
          </button>
        </div>

        <div className="p-4 border-t border-gray-200 dark:border-gray-800 flex items-center justify-between bg-gray-50/50 dark:bg-gray-800/20">
          <div className="flex items-center gap-3 w-[75%] cursor-pointer group" onClick={() => setCurrentPage('settings')}>
            <img src={user.avatar} className="w-9 h-9 rounded-full object-cover shadow-sm border border-gray-200 dark:border-gray-700 group-hover:ring-2 ring-blue-500 transition-all" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{user.name}</p>
              <p className="text-xs text-gray-500 font-medium truncate flex items-center gap-1">
                {user.role === 'admin' ? <ShieldCheck className="w-3 h-3 text-purple-500" /> : user.isPremium ? <Crown className="w-3 h-3 text-yellow-500" /> : null}
                {user.role === 'admin' ? 'Admin' : user.isPremium ? 'Premium' : 'Gratis'}
              </p>
            </div>
          </div>
          <button onClick={handleLogout} className="text-red-500 hover:text-white hover:bg-red-500 p-2 rounded-lg transition-colors">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Overlay for mobile sidebar */}
      {isSidebarOpen && (
        <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm z-30 md:hidden" onClick={() => setIsSidebarOpen(false)} />
      )}

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 flex items-center justify-between px-4 sm:px-6 border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md sticky top-0 z-20">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(true)} className="md:hidden text-gray-500">
              <Menu className="w-6 h-6" />
            </button>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white capitalize">
              {currentPage === 'view' ? 'Laporan Data' : currentPage}
            </h2>
          </div>
          
          <div className="flex items-center gap-4 relative">
            <button 
              onClick={() => setShowNotifs(!showNotifs)}
              className="text-gray-400 hover:text-blue-600 transition-colors relative"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full animate-ping" />
              )}
              {unreadCount > 0 && (
                <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full" />
              )}
            </button>

            {showNotifs && (
              <div className="absolute top-full right-0 mt-4 w-80 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 z-50">
                <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50/50 dark:bg-gray-800/50 rounded-t-xl">
                  <h3 className="font-bold text-sm">Notifikasi Server</h3>
                  <button onClick={() => setUnreadCount(0)} className="text-xs text-blue-600 font-medium hover:underline">Tandai dibaca</button>
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="p-4 text-xs text-center text-gray-500">Belum ada notifikasi.</p>
                  ) : (
                    notifications.map((n, i) => (
                      <div key={i} className="p-4 border-b border-gray-50 dark:border-gray-700/50 flex gap-3">
                        <div className="bg-purple-100 text-purple-600 rounded-full p-2 h-max"><Radio className="w-4 h-4" /></div>
                        <div>
                          <p className="text-sm font-medium dark:text-white">{n.title}</p>
                          <p className="text-xs text-gray-500 mt-0.5">{n.message}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            <button onClick={toggleTheme} className="text-gray-400">
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
