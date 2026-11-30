export type AnimalId = 'elephant' | 'tiger' | 'hornbill' | 'sunbear' | 'rhino';

export type ConceptTag =
  | 'Level 1: Identification'
  | 'Level 2: Description (Ciri Fisik)'
  | 'Boss Level: Menulis Paragraf';

export type ForestObjectType = 'crate' | 'bamboo' | 'bush' | 'coconut' | 'log';

export interface Level1Item {
  id: string;
  forestObjectType: ForestObjectType;
  forestObjectName: string;
  targetAnimalId: AnimalId;
  animalNameEn: string;
  animalNameId: string;
  // Exactly 2 general sentences about origin & type of animal
  clueSentences: [string, string];
  options: {
    id: AnimalId;
    nameEn: string;
    nameId: string;
  }[];
  hints: [string, string];
  explanation: string;
}

export interface MissionBlank {
  id: string;
  beforeText: string;
  afterText: string;
  correctPhrase: string;
  distractors: string[];
  bodyPartIdLabel: string;
}

export interface Level2Card {
  id: string;
  animalId: AnimalId;
  animalNameEn: string;
  animalNameId: string;
  cardTitle: string;
  introSentence: string;
  blanks: MissionBlank[];
  hints: [string, string];
  explanation: string;
}

export interface BossAnimalChoice {
  id: AnimalId;
  nameEn: string;
  nameId: string;
  scientificName: string;
  originNote: string;
  vocabTraits: string[];
  vocabFood: string[];
  vocabHabitat: string[];
  starterExample: string;
}

export interface BadgeConfig {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export interface GameConfigType {
  appTitle: string;
  subject: string;
  gradeLevel: string;
  topic: string;
  schoolName: string;
  authorCredit: string;
  estimatedMinutes: number;
  maxLives: number;
  level1Points: number; // +10 Poin
  level2Points: number; // +20 Poin
  bossBonusPoints: number;
  assets: {
    backdrop: string;
    raka: string;
    elephant: string;
    tiger: string;
    hornbill: string;
    sunbear: string;
  };
  badges: BadgeConfig[];
  level1Material: {
    title: string;
    points: string[];
    exampleEn: string;
    exampleNote: string;
  };
  level2Material: {
    title: string;
    points: string[];
    exampleEn: string;
    exampleNote: string;
  };
  bossMaterial: {
    title: string;
    points: string[];
    exampleEn: string;
    exampleNote: string;
  };
  level1Items: Level1Item[];
  level2Cards: Level2Card[];
  bossAnimals: BossAnimalChoice[];
}

export interface AnswerRecord {
  stage: 'Level 1' | 'Level 2' | 'Boss Level';
  itemId: string;
  concept: ConceptTag;
  prompt: string;
  studentAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  explanation: string;
  pointsEarned: number;
}

export interface StageProgress {
  completed: boolean;
  score: number;
  stars: number; // 0..3
  correctCount: number;
  totalCount: number;
}

export interface ScoreboardEntry {
  id: string;
  studentName: string;
  score: number;
  totalStars: number;
  badgesCount: number;
  date: string;
}

export interface GameSaveState {
  studentName: string;
  totalScore: number;
  streak: number;
  maxStreak: number;
  badges: string[];
  stageProgress: {
    level1?: StageProgress;
    level2?: StageProgress;
    boss?: StageProgress;
  };
  bossParagraph: string;
  bossAnimalId: AnimalId | null;
  history: AnswerRecord[];
  lastUpdated: string;
}
