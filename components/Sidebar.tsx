
import React, { useMemo } from 'react';
import { Chat, User, ThemeConfig } from '../types.ts';

interface SidebarProps {
  chats: Chat[];
  activeChatId: string;
  onChatSelect: (id: string) => void;
  currentUser: User;
  themes: ThemeConfig[];
  currentTheme: string;
  t: any;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  chats, 
  activeChatId, 
  onChatSelect, 
  themes, 
  currentTheme, 
}) => {
  const theme = useMemo(() => themes.find(t => t.id === currentTheme) || themes[0], [themes, currentTheme]);

  const formatTime = (ts?: number) => {
    if (!ts) return '';
    const date = new Date(ts);
    const now = new Date();
    if (date.toDateString() === now.toDateString()) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    }
    const diff = now.getTime() - date.getTime();
    if (diff < 86400000 * 7) return date.toLocaleDateString([], { weekday: 'short' });
    return date.toLocaleDateString([], { day: 'numeric', month: 'short' });
  };

  return (
    <div className="flex flex-col h-full px-3 custom-scrollbar overflow-y-auto pt-2 space-y-1">
      {chats.map(chat => {
        const isActive = activeChatId === chat.id;
        return (
          <button 
            key={chat.id} 
            onClick={() => onChatSelect(chat.id)} 
            className={`w-full flex items-center gap-3.5 px-3 py-3 rounded-2xl transition-all duration-300 relative overflow-hidden group
              ${isActive ? 'shadow-lg ring-1 ring-white/10' : 'hover:bg-white/5'}`}
            style={{ 
              background: isActive ? 'linear-gradient(90deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 100%)' : 'transparent',
            }}
          >
            {isActive && <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-blue-400 to-purple-500" />}

            <div className="relative flex-shrink-0">
              <img src={chat.avatar} className={`w-12 h-12 rounded-full object-cover shadow-md transition-transform duration-500 ${isActive ? 'scale-105' : 'group-hover:scale-105'}`} />
              {chat.isOnline && (
                <div className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-[#1e293b] bg-emerald-400 shadow-sm" />
              )}
            </div>
            
            <div className="flex-grow min-w-0 flex flex-col justify-center h-full text-left">
              <div className="flex justify-between items-baseline mb-1">
                <span className={`font-semibold text-[15px] truncate pr-2 ${isActive ? 'text-white' : 'text-gray-200'}`}>
                  {chat.name}
                </span>
                <span className={`text-[11px] font-medium ${isActive ? 'text-white/70' : 'text-gray-500'}`}>
                  {formatTime(chat.lastTimestamp)}
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <p className={`text-[13px] truncate pr-2 ${isActive ? 'text-white/80' : 'text-gray-400 group-hover:text-gray-300'}`}>
                  {chat.id === 'banana-bot' && !isActive && <span className="text-blue-400 font-medium text-xs mr-1">Bot</span>}
                  {chat.lastMessage}
                </p>
                {chat.unreadCount > 0 && (
                  <div className="min-w-[1.25rem] h-5 px-1.5 flex items-center justify-center rounded-full text-[10px] font-bold bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-md shadow-blue-500/20">
                    {chat.unreadCount}
                  </div>
                )}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
};
