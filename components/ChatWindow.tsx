
import React, { useEffect, useRef, useState } from 'react';
import { Chat, Message, ThemeConfig, CallType, AppSettings, Translation } from '../types.ts';
import { StickerPicker } from './StickerPicker.tsx';

interface ChatWindowProps {
  chat: Chat;
  messages: Message[];
  onSendMessage: (text: string, image?: string, audio?: string, video?: string, options?: { stickerPack?: { name: string; stickers: string[] }, forceAi?: boolean }) => void;
  onTranslateMessage: (msgId: string) => void;
  onStartCall: (type: CallType) => void;
  isTyping: boolean;
  theme: ThemeConfig;
  t: Translation;
  settings: AppSettings;
}

const DateSeparator: React.FC<{ date: string }> = ({ date }) => (
  <div className="flex justify-center my-6 sticky top-4 z-10 pointer-events-none">
    <div className="glass-bubble px-4 py-1.5 rounded-full text-xs font-semibold text-white/90 shadow-lg">
      {date}
    </div>
  </div>
);

export const ChatWindow: React.FC<ChatWindowProps> = ({ chat, messages, onSendMessage, onTranslateMessage, onStartCall, isTyping, theme, t, settings }) => {
  const [inputText, setInputText] = useState('');
  const [showPicker, setShowPicker] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' }); }, [messages, isTyping]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      mediaRecorderRef.current = mr;
      audioChunksRef.current = [];
      mr.ondataavailable = (e) => e.data.size > 0 && audioChunksRef.current.push(e.data);
      mr.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(blob);
        reader.onloadend = () => reader.result && onSendMessage('', undefined, reader.result as string);
        stream.getTracks().forEach(t => t.stop());
      };
      mr.start();
      setIsRecording(true);
    } catch (e) { alert("Mic Error"); }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
  };

  const getDateLabel = (ts: number) => {
    const date = new Date(ts);
    const today = new Date();
    if (date.toDateString() === today.toDateString()) return settings.language === 'ru' ? 'Сегодня' : 'Today';
    
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    if (date.toDateString() === yesterday.toDateString()) return settings.language === 'ru' ? 'Вчера' : 'Yesterday';
    
    return date.toLocaleDateString(undefined, { day: 'numeric', month: 'long' });
  };

  const renderMessages = () => {
    const rendered: React.ReactNode[] = [];
    let lastDate = '';

    messages.forEach((msg, idx) => {
      const dateLabel = getDateLabel(msg.timestamp);
      if (dateLabel !== lastDate) {
        rendered.push(<DateSeparator key={`date-${msg.id}`} date={dateLabel} />);
        lastDate = dateLabel;
      }

      const isMe = msg.senderId === 'me';
      const prevIsSame = messages[idx - 1]?.senderId === msg.senderId;
      const nextIsSame = messages[idx + 1]?.senderId === msg.senderId;
      
      rendered.push(
        <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} mb-1.5 group px-4 animate-fade-in`}>
           {/* Avatar for other users */}
           {!isMe && !nextIsSame && (
             <img src={chat.avatar} className="w-8 h-8 rounded-full self-end mr-2 shadow-sm mb-1" />
           )}
           {!isMe && nextIsSame && <div className="w-10" />}

           <div className={`relative max-w-[65%] text-[15px] leading-relaxed
             ${isMe ? 'gradient-bubble text-white rounded-2xl rounded-tr-sm' : 'glass-bubble text-gray-100 rounded-2xl rounded-tl-sm'}
             ${prevIsSame && isMe ? 'rounded-tr-2xl' : ''}
             ${nextIsSame && isMe ? 'rounded-br-2xl' : ''}
             ${prevIsSame && !isMe ? 'rounded-tl-2xl' : ''}
             ${nextIsSame && !isMe ? 'rounded-bl-2xl' : ''}
             px-4 py-2.5 shadow-md break-words transition-all duration-300 hover:scale-[1.01]
             `}
           >
             {msg.image && <img src={msg.image} className="rounded-xl mb-2 max-w-sm max-h-80 object-cover cursor-pointer hover:opacity-95 transition-opacity" />}
             {msg.video && <video src={msg.video} controls className="rounded-xl mb-2 max-w-sm" />}
             
             <div className="relative z-10">
               <span className="whitespace-pre-wrap font-light tracking-wide">{msg.translatedText || msg.text}</span>
               
               <div className={`float-right flex items-center gap-1 ml-3 h-[18px] translate-y-[4px] select-none opacity-70`}>
                 <span className="text-[10px] font-medium">{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                 {isMe && (
                   msg.status === 'read' || msg.isRead ? 
                   <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor"><path d="M0.41,13.41L6,19L7.41,17.58L1.83,12M22.24,5.58L11.66,16.17L7.5,12L6.07,13.41L11.66,19L23.66,7M18,7L16.59,5.58L10.24,11.93L11.66,13.34L18,7Z" /></svg> :
                   <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>
                 )}
               </div>
             </div>
           </div>
        </div>
      );
    });
    return rendered;
  };

  return (
    <div className="flex flex-col h-full relative z-10">
      {/* Glass Header */}
      <div className="h-20 flex items-center justify-between px-6 z-20 shrink-0 glass-header">
        <div className="flex items-center gap-4 cursor-pointer group">
          <div className="relative">
            <img src={chat.avatar} className="w-11 h-11 rounded-full object-cover shadow-lg group-hover:scale-105 transition-transform duration-300" />
            {chat.isOnline && <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-400 rounded-full border-2 border-[#1e293b]" />}
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-white text-[17px] tracking-tight">{chat.name}</span>
            <span className="text-[13px] text-gray-400 group-hover:text-blue-400 transition-colors">
              {isTyping ? <span className="animate-pulse">{t.typing}</span> : t.online}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
           <button onClick={() => onStartCall('voice')} className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-white transition-all"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg></button>
           <button className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-white transition-all"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" /></svg></button>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-grow overflow-y-auto pt-4 pb-2 custom-scrollbar">
        {renderMessages()}
      </div>

      {showPicker && (
        <div className="absolute bottom-24 left-6 z-50">
          <StickerPicker 
            onSelect={(c, t) => { 
              if (t === 'emoji') setInputText(p => p+c); 
              else { 
                // Treat sticker/gif as an image URL
                onSendMessage('', c); 
                setShowPicker(false); 
              } 
            }} 
            theme={theme} t={t} onClose={() => setShowPicker(false)}
          />
        </div>
      )}

      {/* Floating Modern Input */}
      <div className="p-5 z-30 flex items-end justify-center">
        <div className="w-full max-w-4xl bg-white/5 backdrop-blur-2xl border border-white/10 rounded-[2rem] p-1.5 flex items-end gap-2 shadow-2xl">
          <button 
            className="p-3 text-gray-400 hover:text-blue-400 transition-colors rounded-full hover:bg-white/5"
          >
             <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" /></svg>
          </button>

          <div className="flex-grow py-2.5">
              <textarea
                rows={1}
                value={inputText}
                onChange={e => setInputText(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); onSendMessage(inputText); setInputText(''); } }}
                placeholder={t.placeholder}
                className="w-full bg-transparent text-white placeholder-gray-500 text-[16px] resize-none outline-none custom-scrollbar max-h-32 leading-relaxed"
              />
          </div>

          <button 
              onClick={() => setShowPicker(!showPicker)}
              className={`p-3 transition-colors rounded-full hover:bg-white/5 ${showPicker ? 'text-blue-400' : 'text-gray-400 hover:text-white'}`}
          >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </button>

          {inputText.trim() ? (
              <button 
                onClick={() => { onSendMessage(inputText); setInputText(''); }}
                className="p-3 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full text-white hover:shadow-lg hover:shadow-blue-500/30 transition-all transform hover:-translate-y-0.5"
              >
                <svg className="w-6 h-6 translate-x-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
              </button>
          ) : (
              <button 
                onMouseDown={startRecording} onMouseUp={stopRecording} onMouseLeave={stopRecording}
                className={`p-3 rounded-full transition-all ${isRecording ? 'bg-red-500 text-white animate-pulse shadow-lg shadow-red-500/40' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
              </button>
          )}
        </div>
      </div>
    </div>
  );
};
