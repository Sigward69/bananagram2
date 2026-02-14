
import React, { useState, useRef } from 'react';
import { User } from '../types.ts';
import { LocalDB } from '../services/database.ts';

interface AuthProps {
  t: any;
  onAuth: (user: User, rememberMe: boolean, isNewUser: boolean) => void;
}

export const Auth: React.FC<AuthProps> = ({ t, onAuth }): React.ReactElement => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [avatar, setAvatar] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    const trimmedUsername = username.trim();
    if (!trimmedUsername || !password) {
      setError(t.fillFields);
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      try {
        if (isLogin) {
          const user = LocalDB.verifyUser(trimmedUsername, password);
          if (user) {
            onAuth(user, rememberMe, false);
          } else {
            setError(t.invalidAuth);
          }
        } else {
          if (LocalDB.userExists(trimmedUsername)) {
            setError(t.userExists);
          } else {
            const newUser: User = {
              id: Math.random().toString(36).substr(2, 9),
              name: trimmedUsername,
              status: 'online',
              avatar: avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(trimmedUsername)}`
            };
            const success = LocalDB.saveUser(trimmedUsername, { password, user: newUser });
            if (success) {
              onAuth(newUser, rememberMe, true);
            } else {
              setError("Failed to register");
            }
          }
        }
      } catch (err) {
        setError("System Error");
      } finally {
        setIsLoading(false);
      }
    }, 800);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#000] p-6 font-sans relative overflow-hidden">
      {/* Dynamic Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 via-gray-900 to-black animate-gradient"></div>
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600 rounded-full mix-blend-screen filter blur-[120px] opacity-40 animate-float"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600 rounded-full mix-blend-screen filter blur-[120px] opacity-40 animate-float" style={{ animationDelay: '2s' }}></div>

      <div className="w-full max-w-[400px] bg-white/5 backdrop-blur-2xl rounded-[3rem] p-10 shadow-[0_40px_80px_-12px_rgba(0,0,0,0.5)] border border-white/10 relative z-10 animate-fade-in flex flex-col items-center">
        
        {/* Logo / Brand */}
        <div className="w-24 h-24 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-3xl flex items-center justify-center text-5xl shadow-2xl mb-6 transform rotate-6 border border-white/10">
           🍌
        </div>

        <h1 className="text-3xl font-black text-white mb-2 tracking-tight">{isLogin ? "Welcome Back" : "Join the Party"}</h1>
        <p className="text-white/50 text-sm mb-10 text-center leading-relaxed">
          {isLogin ? "Enter your credentials to access your secure chats." : "Create your unique identity and start messaging instantly."}
        </p>

        <form onSubmit={handleSubmit} className="w-full space-y-5">
          {!isLogin && (
            <div className="flex justify-center mb-6">
               <div 
                 onClick={() => fileInputRef.current?.click()}
                 className="w-24 h-24 rounded-full bg-white/5 border-2 border-dashed border-white/20 flex items-center justify-center cursor-pointer hover:border-white/50 transition-all relative overflow-hidden group"
               >
                  {avatar ? (
                     <img src={avatar} className="w-full h-full object-cover" />
                  ) : (
                     <svg className="w-8 h-8 text-white/50 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                  )}
               </div>
               <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleAvatarUpload} />
            </div>
          )}

          <div className="space-y-2">
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-500 group-focus-within:text-blue-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <input 
                type="text" 
                value={username} 
                onChange={e => setUsername(e.target.value)} 
                className="w-full bg-black/20 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder-gray-500 focus:outline-none focus:bg-black/40 focus:border-blue-500/50 transition-all font-medium"
                placeholder={t.username}
              />
            </div>
          </div>

          <div className="space-y-2">
             <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-500 group-focus-within:text-blue-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <input 
                type="password" 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                className="w-full bg-black/20 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder-gray-500 focus:outline-none focus:bg-black/40 focus:border-blue-500/50 transition-all font-medium"
                placeholder={t.password}
              />
            </div>
          </div>

          <div className="flex items-center gap-3 pl-1">
            <div className="relative flex items-center">
              <input 
                type="checkbox" 
                id="remember"
                checked={rememberMe} 
                onChange={e => setRememberMe(e.target.checked)}
                className="peer h-5 w-5 cursor-pointer appearance-none rounded-md border border-white/20 bg-white/5 checked:border-blue-500 checked:bg-blue-500 transition-all"
              />
              <svg className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white opacity-0 peer-checked:opacity-100 transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <label htmlFor="remember" className="text-sm text-gray-400 cursor-pointer select-none hover:text-white transition-colors">{t.rememberMe}</label>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-center animate-pulse">
              <p className="text-red-400 text-xs font-bold">{error}</p>
            </div>
          )}

          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 rounded-2xl font-bold text-sm hover:shadow-lg hover:shadow-blue-600/30 transition-all active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed mt-4"
          >
            {isLoading ? (
              <svg className="animate-spin h-5 w-5 text-white mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : (isLogin ? t.login : t.register)}
          </button>
        </form>

        <button 
            onClick={() => { setIsLogin(!isLogin); setError(''); }} 
            className="mt-8 text-white/40 text-xs font-bold hover:text-white transition-colors tracking-wide uppercase"
          >
            {isLogin ? t.noAccount : t.hasAccount}
        </button>
      </div>
    </div>
  );
};
