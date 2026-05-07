export type LanguageLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phoneNumber?: string;
  points: number;
  level: number;
  streak: number;
  lastActive: string;
  dailyGoal: number;
  learningLanguage: string;
  nativeLanguage: string;
}

export interface Word {
  id: string;
  text: string;
  translation: string;
  phonetic?: string;
  category: string;
  level: LanguageLevel;
  imageUrl?: string;
  audioUrl?: string;
  exampleSentence?: string;
  exampleTranslation?: string;
}

export interface UserWord {
  userId: string;
  wordId: string;
  lastReview?: string;
  nextReview: string;
  interval: number;
  repetition: number;
  ease: number;
  status: 'learning' | 'reviewing' | 'mastered';
  tags?: string[];
}

export interface ActivityLog {
  userId: string;
  date: string;
  wordsLearned: number;
  wordsReviewed: number;
  studyTimeMinutes: number;
}
