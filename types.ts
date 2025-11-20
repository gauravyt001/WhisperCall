export enum AppView {
  HOME = 'HOME',
  CALLING = 'CALLING', // Connecting state
  IN_CALL = 'IN_CALL', // Active conversation
  ERROR = 'ERROR',
  ABOUT = 'ABOUT'
}

export enum CallRole {
  HOST = 'HOST',
  GUEST = 'GUEST'
}

export interface RoomConfig {
  roomId: string;
  role: CallRole;
}

export interface ThemeContextType {
  isDarkMode: boolean;
  toggleTheme: () => void;
}

// Global PeerJS types since we are loading via CDN for reliability in this demo env
declare global {
  interface Window {
    Peer: any;
  }
}