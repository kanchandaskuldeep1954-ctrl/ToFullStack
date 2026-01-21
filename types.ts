export interface Message {
  id: string;
  role: 'user' | 'ai';
  text: string;
  timestamp: number;
}

export interface Badge {
  id: string;
  name: string;
  icon: string;
  description: string;
  unlocked: boolean;
}

export interface Lesson {
  id: number;
  title: string;
  objective: string;
  initialCode: string;
  // We now use the AI to validate, but keep keywords as a fallback/hint
  validationCriteria: string; 
  xpReward: number;
  badgeReward?: string; // ID of badge to unlock
}

export enum GameState {
  IDLE = 'IDLE',
  LISTENING = 'LISTENING',
  PROCESSING = 'PROCESSING',
  SPEAKING = 'SPEAKING',
}

// Extend Window interface for Web Speech API
declare global {
  interface Window {
    webkitSpeechRecognition: any;
    SpeechRecognition: any;
    webkitAudioContext: any;
  }
}
