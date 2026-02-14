
import React, { useRef } from 'react';
import { User, ThemeConfig, AppSettings } from '../types.ts';

interface SettingsModalProps {
  user: User;
  onClose: () => void;
  onUpdateUser: (name: string, avatar?: string) => void;
  settings: AppSettings;
  onUpdateSettings: (s: Partial<AppSettings>) => void;
  themes: ThemeConfig[];
  t: any;
  onLogout: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ 
  user, onClose, onUpdateUser, settings, onUpdateSettings, themes, t, onLogout 
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const SettingRow = ({ label, children }: { label: string, children: React.ReactNode }) => (
    <div className="flex items-center justify-between py-4 border-b border-white/5 last:border-none group">
      <span className="text-[15px] font-medium text-white/90 group-hover:text-white transition-colors">{label}</span>
      {children}
    </div>
  );

  return (
    <div className="fixed inset-0 z-[150] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div 
        className="bg-[#17212b] w-full max-w-[400px] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-300 border border-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Header */}
        <div className="relative pt-8 pb-6 px-6 flex flex-col items-center bg-gradient-to-b from-[#202b36] to-[#17212b]">
          <button onClick={onClose} className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
          
          <div className="relative group cursor-pointer mb-4" onClick={() => fileInputRef.current?.click()}>
            <div className="relative w-28 h-28">
               <img src={user.avatar} className="w-full h-full rounded-full object-cover border-4 border-[#17212b] shadow-xl group-hover:brightness-75 transition-all" />
               <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                 <svg className="w-8 h-8 text-white drop-shadow-md" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
               </div>
            </div>
            <input type="file" ref={fileInputRef} hidden accept="image/*" onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                 const reader = new FileReader();
                 reader.onloadend = () => onUpdateUser(user.name, reader.result as string);
                 reader.readAsDataURL(file);
              }
            }} />
          </div>
          
          <input 
             value={user.name}
             onChange={(e) => onUpdateUser(e.target.value)}
             className="bg-transparent text-center text-2xl font-bold text-white outline-none border-b-2 border-transparent focus:border-[#3390ec] w-3/4 hover:border-white/10 transition-colors pb-1"
          />
          <span className="text-[#3390ec] text-sm mt-1 font-medium">{t.online}</span>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[50vh] custom-scrollbar bg-[#17212b]">
          
          <div className="mb-8">
            <h3 className="text-[#3390ec] text-[11px] font-black uppercase tracking-widest mb-4 opacity-80">{t.settings}</h3>
            
            <SettingRow label={t.language === 'ru' ? 'Язык' : 'Language'}>
              <button 
                onClick={() => onUpdateSettings({ language: settings.language === 'ru' ? 'en' : 'ru' })}
                className="text-white font-bold text-sm bg-white/10 px-3 py-1 rounded-lg hover:bg-white/20 transition-colors"
              >
                {settings.language === 'ru' ? '🇷🇺 Русский' : '🇺🇸 English'}
              </button>
            </SettingRow>

            <SettingRow label={t.language === 'ru' ? 'Размер текста' : 'Text Size'}>
              <div className="flex items-center gap-3">
                 <span className="text-xs text-gray-500">A</span>
                 <input 
                  type="range" min="12" max="20" step="1" 
                  value={settings.fontSize} 
                  onChange={(e) => onUpdateSettings({ fontSize: Number(e.target.value) })}
                  className="w-24 h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-[#3390ec]"
                />
                <span className="text-base text-gray-300">A</span>
              </div>
            </SettingRow>

            <div className="py-4">
              <span className="text-[15px] font-medium text-white/90 mb-3 block">{t.theme}</span>
              <div className="flex gap-3 overflow-x-auto pb-4 custom-scrollbar">
                {themes.map(th => (
                  <button 
                    key={th.id}
                    onClick={() => onUpdateSettings({ theme: th.id })}
                    className={`w-14 h-14 rounded-2xl flex-shrink-0 transition-all shadow-lg relative overflow-hidden group ${settings.theme === th.id ? 'ring-2 ring-offset-2 ring-offset-[#17212b] ring-[#3390ec]' : 'opacity-70 hover:opacity-100 hover:scale-105'}`}
                    style={{ background: th.preview }}
                  >
                     {settings.theme === th.id && (
                       <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                         <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                       </div>
                     )}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button 
            onClick={onLogout}
            className="w-full py-4 bg-red-500/10 text-red-500 font-bold rounded-2xl hover:bg-red-500/20 transition-all active:scale-95 border border-red-500/20"
          >
            {t.language === 'ru' ? 'Выйти из аккаунта' : 'Log Out'}
          </button>
          
          <div className="text-center mt-6 opacity-40">
             <p className="text-white text-[10px] font-mono tracking-widest">BANANAGRAM DESKTOP v2.0</p>
          </div>
        </div>
      </div>
    </div>
  );
};
