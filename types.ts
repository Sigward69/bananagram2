
export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read';

export interface Sticker {
  id: string;
  url: string;
  category: string;
}

export interface Message {
  id: string;
  text: string;
  senderId: string;
  timestamp: number;
  isAi?: boolean;
  isThinking?: boolean;
  isRead?: boolean; // Deprecated in favor of status
  status?: MessageStatus;
  image?: string; // Base64 or URL
  audio?: string; // Base64 audio data
  video?: string; // Base64 video data
  stickerPack?: { name: string; stickers: string[] }; 
  sources?: { uri: string; title: string }[]; 
  reactions?: { emoji: string; count: number; me: boolean }[];
  translatedText?: string; // Optional field for translated content
}

export interface Chat {
  id: string;
  name: string;
  avatar: string;
  lastMessage?: string;
  lastTimestamp?: number;
  unreadCount: number;
  isOnline: boolean;
  type: 'user' | 'group' | 'bot';
}

export interface User {
  id: string;
  name: string;
  avatar: string;
  status: string;
}

export type ThemeKey = 'default' | 'banana' | 'matrix' | 'cyber' | 'space';

export interface ThemeConfig {
  id: ThemeKey;
  name: string;
  color: string;
  bgStyle: React.CSSProperties;
  preview: string;
}

export type CallType = 'voice' | 'video' | 'group';
export type CallStatus = 'dialing' | 'connected' | 'ended' | 'waiting';

export interface CallState {
  isActive: boolean;
  type: CallType;
  status: CallStatus;
  chatId: string;
  participants?: number;
  onHold?: boolean;
}

export type Language = 'en' | 'ru';

export interface NotificationData {
  id: string;
  chatId: string;
  title: string;
  body: string;
  avatar: string;
}

export interface AppSettings {
  theme: string;
  fontSize: number;
  language: string;
  soundId: string;
  thinking: boolean;
  fastMode: boolean;
  useMaps: boolean;
  autoTranslate: boolean;
}

export interface Translation {
  settings: string;
  chats: string;
  search: string;
  typing: string;
  online: string;
  placeholder: string;
  login: string;
  register: string;
  username: string;
  password: string;
  rememberMe: string;
  noAccount: string;
  hasAccount: string;
  fillFields: string;
  invalidAuth: string;
  userExists: string;
  uploadPhoto: string;
  sharePack: string;
  installPack: string;
  sources: string;
  thinking: string;
  fastMode: string;
  maps: string;
  genImage: string;
  genVideo: string;
  transcribe: string;
  aspectRatio: string;
  size: string;
  translate: string;
  showOriginal: string;
  autoTranslate: string;
  incomingCall: string;
  acceptAndEnd: string;
  holdAndAccept: string;
  decline: string;
  activeCall: string;
  onHold: string;
  manageCalls: string;
  theme: string;
  editSticker: string;
  brightness: string;
  contrast: string;
  zoom: string;
  rotate: string;
  grayscale: string;
  sepia: string;
  invert: string;
  reset: string;
  cancel: string;
  save: string;
}
