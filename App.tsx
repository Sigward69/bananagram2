
import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { Sidebar } from './components/Sidebar.tsx';
import { ChatWindow } from './components/ChatWindow.tsx';
import { CallOverlay } from './components/CallOverlay.tsx';
import { Auth } from './components/Auth.tsx';
import { Onboarding } from './components/Onboarding.tsx';
import { NotificationToast } from './components/NotificationToast.tsx';
import { SettingsModal } from './components/SettingsModal.tsx';
import { Chat, Message, User, ThemeConfig, CallState, Language, CallType, CallStatus, NotificationData, AppSettings, Translation } from './types.ts';
import { getAiReply, translateText, HistoryItem } from './services/geminiService.ts';
import { LocalDB } from './services/database.ts';

const THEMES: ThemeConfig[] = [
  { 
    id: 'default', 
    name: 'Aurora', 
    color: '#60a5fa', 
    preview: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', 
    bgStyle: { 
      backgroundColor: '#0f172a',
      backgroundImage: 'radial-gradient(at 0% 0%, hsla(253,16%,7%,1) 0, transparent 50%), radial-gradient(at 50% 0%, hsla(225,39%,30%,1) 0, transparent 50%), radial-gradient(at 100% 0%, hsla(339,49%,30%,1) 0, transparent 50%)' 
    } 
  },
];

const INITIAL_CHATS: Chat[] = [
  { id: 'banana-bot', name: 'Banana Bot', avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=banana', lastMessage: 'Supercharged AI 🍌', lastTimestamp: Date.now(), unreadCount: 0, isOnline: true, type: 'bot' },
  { id: 'user-1', name: 'Alice', avatar: 'https://picsum.photos/seed/alice/200', lastMessage: 'Hey! Check this out.', lastTimestamp: Date.now() - 3600000, unreadCount: 2, isOnline: true, type: 'user' },
  { id: 'user-2', name: 'Bob', avatar: 'https://picsum.photos/seed/bob/200', lastMessage: 'Meeting at 5?', lastTimestamp: Date.now() - 7200000, unreadCount: 0, isOnline: false, type: 'user' },
];

const TRANSLATIONS: Record<Language, Translation> = {
  en: {
    settings: "Settings", chats: "Messages", search: "Search", typing: "typing...", online: "Online", placeholder: "Type a message...",
    login: "Welcome Back", register: "Create Account", username: "Username", password: "Password", rememberMe: "Remember me",
    noAccount: "New here? Create account", hasAccount: "Have an account? Login",
    fillFields: "Please fill all fields", invalidAuth: "Invalid credentials",
    userExists: "Username taken", uploadPhoto: "Upload Photo",
    sharePack: "Share Stickers", installPack: "Install Pack", sources: "Sources",
    thinking: "Deep Thinking", fastMode: "Fast Mode", maps: "Maps Grounding",
    genImage: "Generate Image", genVideo: "Generate Video", transcribe: "Transcribe",
    aspectRatio: "Ratio", size: "Size",
    translate: "Translate", showOriginal: "Show Original", autoTranslate: "Auto-translate outgoing",
    incomingCall: "Incoming Call", acceptAndEnd: "Accept & End", holdAndAccept: "Hold & Accept", decline: "Decline",
    activeCall: "Active Call", onHold: "On Hold", manageCalls: "Manage Calls",
    theme: "Theme",
    editSticker: "Edit Sticker", brightness: "Brightness", contrast: "Contrast", zoom: "Zoom", rotate: "Rotate",
    grayscale: "Grayscale", sepia: "Sepia", invert: "Invert", reset: "Reset", cancel: "Cancel", save: "Save"
  },
  ru: {
    settings: "Настройки", chats: "Сообщения", search: "Поиск", typing: "печатает...", online: "В сети", placeholder: "Сообщение...",
    login: "С возвращением", register: "Создать аккаунт", username: "Имя пользователя", password: "Пароль", rememberMe: "Запомнить меня",
    noAccount: "Нет аккаунта? Создать", hasAccount: "Есть аккаунт? Войти",
    fillFields: "Заполните все поля", invalidAuth: "Неверные данные",
    userExists: "Имя занято", uploadPhoto: "Загрузить фото",
    sharePack: "Поделиться", installPack: "Установить", sources: "Источники",
    thinking: "Глубокое мышление", fastMode: "Быстрый режим", maps: "Карты",
    genImage: "Создать фото", genVideo: "Создать видео", transcribe: "Транскрипция",
    aspectRatio: "Соотношение", size: "Размер",
    translate: "Перевести", showOriginal: "Показать оригинал", autoTranslate: "Авто-перевод исходящих",
    incomingCall: "Входящий вызов", acceptAndEnd: "Принять и завершить", holdAndAccept: "На удержание и принять", decline: "Отклонить",
    activeCall: "Активный вызов", onHold: "На удержании", manageCalls: "Управление вызовами",
    theme: "Тема оформления",
    editSticker: "Редактор", brightness: "Яркость", contrast: "Контраст", zoom: "Зум", rotate: "Поворот",
    grayscale: "Ч/Б", sepia: "Сепия", invert: "Инверсия", reset: "Сброс", cancel: "Отмена", save: "Сохранить"
  }
};

const App: React.FC = () => {
  const initialUser = useMemo(() => LocalDB.getSession(), []);
  const [currentUser, setCurrentUser] = useState<User | null>(initialUser);
  const [isLoggedIn, setIsLoggedIn] = useState(!!initialUser);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  
  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('bananagram_settings');
    const defaultSettings: AppSettings = { theme: 'default', fontSize: 15, language: 'ru', soundId: 'default', thinking: false, fastMode: false, useMaps: false, autoTranslate: false };
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (!THEMES.find(t => t.id === parsed.theme)) parsed.theme = 'default';
        return { ...defaultSettings, ...parsed };
      } catch (e) {
        return defaultSettings;
      }
    }
    return defaultSettings;
  });

  const [activeChatId, setActiveChatId] = useState<string>(INITIAL_CHATS[0].id);
  const [messages, setMessages] = useState<Message[]>([]);
  const [chats, setChats] = useState<Chat[]>(INITIAL_CHATS);
  const [isTyping, setIsTyping] = useState(false);
  const [notification, setNotification] = useState<NotificationData | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [call, setCall] = useState<CallState & { participants?: number }>({ 
    isActive: false, type: 'voice', status: 'dialing', chatId: '', participants: 1 
  });
  const [waitingCall, setWaitingCall] = useState<(CallState & { participants?: number }) | null>(null);
  const [onHoldCall, setOnHoldCall] = useState<(CallState & { participants?: number }) | null>(null);

  useEffect(() => { setMessages(LocalDB.getMessages(activeChatId)); }, [activeChatId]);
  useEffect(() => { localStorage.setItem('bananagram_settings', JSON.stringify(settings)); }, [settings]);

  const t = useMemo(() => TRANSLATIONS[settings.language as Language], [settings.language]);
  const activeChat = chats.find(c => c.id === activeChatId) || chats[0];
  const activeTheme = THEMES.find(t => t.id === settings.theme) || THEMES[0];

  const triggerNotification = useCallback((chat: Chat, text: string) => {
    setNotification({
      id: Date.now().toString(),
      chatId: chat.id,
      title: chat.name,
      body: text,
      avatar: chat.avatar
    });
  }, []);

  const handleUpdateUser = useCallback((name: string, avatar?: string) => {
    if (!currentUser) return;
    const updated = LocalDB.updateUser(currentUser.name, { name, avatar });
    if (updated) {
      setCurrentUser(updated);
      LocalDB.setSession(updated, LocalDB.isPersistent());
    }
  }, [currentUser]);

  const handleSendMessage = useCallback(async (
    text: string, 
    image?: string, 
    audio?: string, 
    video?: string, 
    options: { stickerPack?: { name: string; stickers: string[] }, forceAi?: boolean } = {}
  ) => {
    if (!text.trim() && !image && !audio && !video && !options.stickerPack) return;
    
    let processedText = text;
    if (settings.autoTranslate && text.trim()) {
      const target = settings.language === 'ru' ? 'English' : 'Russian';
      processedText = await translateText(text, target);
    }

    const newMessageId = Date.now().toString();
    const newMessage: Message = { 
      id: newMessageId, 
      text: processedText, 
      senderId: 'me', 
      timestamp: Date.now(), 
      status: 'sending',
      image, audio, video, stickerPack: options.stickerPack 
    };
    
    setMessages(prev => [...prev, newMessage]);
    setChats(prev => prev.map(c => c.id === activeChatId ? { ...c, lastMessage: processedText || (image ? 'Photo' : 'Media'), lastTimestamp: Date.now() } : c));

    setTimeout(async () => {
      LocalDB.saveMessage(activeChatId, newMessage);
      setMessages(prev => prev.map(m => m.id === newMessageId ? { ...m, status: 'sent' as const } : m));
      
      setTimeout(() => {
        setMessages(prev => prev.map(m => m.id === newMessageId ? { ...m, status: 'delivered' as const } : m));
        LocalDB.updateMessage(newMessageId, { status: 'delivered' });

        if (activeChat.type === 'bot') {
           setTimeout(() => {
            setMessages(prev => prev.map(m => m.id === newMessageId ? { ...m, status: 'read' as const, isRead: true } : m));
            LocalDB.updateMessage(newMessageId, { status: 'read', isRead: true });
           }, 500);
        }
      }, 400);
    }, 100);

    if (activeChat.type === 'bot' || options.forceAi) {
      setIsTyping(true);
      const history: HistoryItem[] = messages.slice(-5).map(m => ({ 
        role: m.senderId === 'me' ? 'user' : 'model', 
        parts: [{ text: m.text }] 
      }));

      const reply = await getAiReply(history, processedText || "Attachment", { 
        thinking: settings.thinking, 
        fast: settings.fastMode, 
        useMaps: settings.useMaps,
        image, video
      });

      const botMsg: Message = { 
        id: (Date.now() + 1).toString(), 
        text: reply.text, 
        senderId: activeChatId, 
        timestamp: Date.now(), 
        isAi: true,
        status: 'read', 
        isRead: true,
        sources: reply.sources 
      };
      LocalDB.saveMessage(activeChatId, botMsg);
      setMessages(prev => [...prev, botMsg]);
      setIsTyping(false);

      if (document.hidden) triggerNotification(activeChat, reply.text);
    }
  }, [activeChatId, activeChat, settings, messages, triggerNotification]);

  const handleTranslateMessage = useCallback(async (msgId: string) => {
    const msg = messages.find(m => m.id === msgId);
    if (!msg || msg.translatedText) return;

    const target = settings.language === 'ru' ? 'Russian' : 'English';
    const translated = await translateText(msg.text, target);
    
    LocalDB.updateMessage(msgId, { translatedText: translated });
    setMessages(prev => prev.map(m => m.id === msgId ? { ...m, translatedText: translated } : m));
  }, [messages, settings.language]);

  const handleAuth = (user: User, rememberMe: boolean, isNewUser: boolean) => { 
    setCurrentUser(user); 
    setIsLoggedIn(true); 
    LocalDB.setSession(user, rememberMe); 
    if (isNewUser) setShowOnboarding(true);
  };

  const startCall = (type: CallType) => {
    const newCall = { isActive: true, type, status: 'dialing' as CallStatus, chatId: activeChatId, participants: type === 'group' ? 3 : 1 };
    if (call.isActive) setWaitingCall(newCall); else setCall(newCall);
  };

  if (!isLoggedIn) return <Auth t={t} onAuth={handleAuth} />;

  const filteredChats = chats.filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="flex w-full h-full bg-[#0f172a] overflow-hidden select-none relative text-white font-sans" style={{ fontSize: `${settings.fontSize}px` }}>
      {/* Dynamic Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 via-slate-900 to-black z-0 pointer-events-none" />
      <div className="absolute inset-0 z-0 opacity-40 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] brightness-100 contrast-150 pointer-events-none" />
      
      {showOnboarding && <Onboarding onComplete={() => setShowOnboarding(false)} t={t} />}
      
      {showSettings && currentUser && (
        <SettingsModal 
          user={currentUser}
          onClose={() => setShowSettings(false)}
          onUpdateUser={handleUpdateUser}
          settings={settings}
          onUpdateSettings={(upd: Partial<AppSettings>) => setSettings(s => ({ ...s, ...upd }))}
          themes={THEMES}
          t={t}
          onLogout={() => { setIsLoggedIn(false); LocalDB.clearSession(); }}
        />
      )}
      
      {/* Sidebar Area */}
      <div className="w-[380px] flex-shrink-0 flex flex-col z-20 glass-panel relative">
        <div className="px-5 py-4 flex items-center gap-4 shrink-0">
           <button 
             onClick={() => setShowSettings(true)}
             className="w-10 h-10 rounded-xl hover:bg-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-all duration-300"
           >
             <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
           </button>
           <div className="relative flex-grow group">
             <input 
               type="text"
               value={searchQuery}
               onChange={(e) => setSearchQuery(e.target.value)}
               placeholder={t.search}
               className="w-full bg-white/5 text-white py-2.5 pl-10 pr-4 rounded-xl text-[14px] outline-none border border-white/5 focus:border-white/20 focus:bg-white/10 transition-all placeholder-gray-500 shadow-inner"
             />
             <svg className="w-5 h-5 text-gray-500 absolute left-3 top-2.5 group-focus-within:text-white/80 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
           </div>
        </div>

        <div className="flex-grow overflow-hidden relative">
          <Sidebar 
            chats={filteredChats} activeChatId={activeChatId} onChatSelect={setActiveChatId} currentUser={currentUser!}
            themes={THEMES} currentTheme={settings.theme} 
            t={t} 
          />
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-grow flex flex-col relative overflow-hidden z-10 min-w-0">
        <ChatWindow 
          chat={activeChat} messages={messages} onSendMessage={handleSendMessage}
          onTranslateMessage={handleTranslateMessage}
          onStartCall={startCall}
          isTyping={isTyping} theme={activeTheme} t={t}
          settings={settings}
        />
      </div>

      {notification && (
        <NotificationToast 
          notification={notification} 
          onClose={() => setNotification(null)} 
          onClick={(cid) => { setActiveChatId(cid); setNotification(null); }}
        />
      )}

      {call.isActive && (
        <CallOverlay 
          chat={chats.find(c => c.id === call.chatId) || activeChat} 
          waitingChat={waitingCall ? (chats.find(c => c.id === waitingCall.chatId) || activeChat) : undefined}
          onHoldChat={onHoldCall ? (chats.find(c => c.id === onHoldCall.chatId) || activeChat) : undefined}
          currentUser={currentUser!} 
          type={call.type} theme={activeTheme} initialParticipants={call.participants} t={t}
          onEndCall={() => onHoldCall ? (setCall({ ...onHoldCall, onHold: false }), setOnHoldCall(null)) : setCall(p => ({ ...p, isActive: false }))}
          onAcceptWaiting={(end) => {
            if (!waitingCall) return;
            if (end) { setCall({ ...waitingCall, status: 'connected' }); setWaitingCall(null); setOnHoldCall(null); }
            else { setOnHoldCall({ ...call, onHold: true }); setCall({ ...waitingCall, status: 'connected' }); setWaitingCall(null); }
          }}
          onDeclineWaiting={() => setWaitingCall(null)}
          onSwitchCalls={() => { if (!onHoldCall) return; const c = { ...call }; const h = { ...onHoldCall }; setCall({ ...h, onHold: false }); setOnHoldCall({ ...c, onHold: true }); }}
        />
      )}
    </div>
  );
};

export default App;
