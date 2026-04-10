import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Send, Loader2, ShieldCheck, Crown } from 'lucide-react';
import { User } from '../App';
import { cn } from '../lib/utils';

type ChatProps = {
  user: User;
};

export default function Chat({ user }: ChatProps) {
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const fetchMessages = async () => {
    try {
      const res = await axios.get('/api/chats');
      setMessages(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    setLoading(true);
    try {
      await axios.post('/api/chats', {
        senderId: user.username,
        senderName: user.name,
        senderAvatar: user.avatar,
        senderRole: user.role,
        isPremium: user.isPremium,
        message: input.trim()
      });
      setInput('');
      fetchMessages();
    } catch (err) {
      alert('Gagal mengirim pesan.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-12rem)] bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
      <div ref={scrollRef} className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-6 custom-scrollbar">
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center text-gray-500 text-sm">
            Belum ada pesan. Mulai ngobrol!
          </div>
        ) : (
          messages.map((msg, i) => {
            const isMe = msg.senderId === user.username;
            const isAdmin = msg.senderRole === 'admin';
            const isPremium = msg.isPremium;

            return (
              <div key={i} className={cn("flex gap-3", isMe ? "flex-row-reverse" : "flex-row")}>
                <img src={msg.senderAvatar} className="w-10 h-10 rounded-full object-cover shrink-0 border border-gray-100" />
                <div className={cn("flex flex-col max-w-[75%] sm:max-w-[60%]", isMe ? "items-end" : "items-start")}>
                  <div className="flex items-center gap-2 mb-1">
                    <span className={cn(
                      "text-xs font-bold flex items-center gap-1",
                      isAdmin ? "text-purple-600" : isPremium ? "text-yellow-600" : "text-gray-500"
                    )}>
                      {isAdmin && <ShieldCheck className="w-3 h-3" />}
                      {isPremium && !isAdmin && <Crown className="w-3 h-3 fill-current" />}
                      {msg.senderName}
                    </span>
                    <span className="text-[10px] text-gray-400">
                      {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '...'}
                    </span>
                  </div>
                  <div className={cn(
                    "p-3 rounded-2xl text-sm shadow-sm border",
                    isMe 
                      ? "bg-blue-600 border-blue-700 text-white rounded-tr-none" 
                      : isAdmin 
                        ? "bg-purple-50 border-purple-100 text-purple-900 dark:bg-purple-900/20 dark:border-purple-800 dark:text-purple-100 rounded-tl-none"
                        : isPremium
                          ? "bg-yellow-50 border-yellow-100 text-yellow-900 dark:bg-yellow-900/20 dark:border-yellow-800 dark:text-yellow-100 rounded-tl-none"
                          : "bg-gray-50 border-gray-100 text-gray-800 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-200 rounded-tl-none"
                  )}>
                    {msg.message}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="p-4 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-800">
        <form onSubmit={handleSend} className="flex gap-2 max-w-5xl mx-auto">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ketik pesan..." 
            className="flex-1 bg-white dark:bg-gray-900 text-sm rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-200 dark:border-gray-700 dark:text-white"
          />
          <button 
            type="submit" 
            disabled={!input.trim() || loading}
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 rounded-xl flex items-center justify-center transition-colors shadow-md disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
          </button>
        </form>
      </div>
    </div>
  );
}
