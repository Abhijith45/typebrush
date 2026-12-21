export type PassageLanguage = "en" | "hi";

export type PassageDifficulty = "easy" | "medium" | "hard";

export type EnglishPassagePack =
  | "polity"
  | "economy"
  | "schemes"
  | "judiciary"
  | "environment"
  | "technology";

export type HindiPassagePack =
  | "governance"
  | "economy"
  | "environment"
  | "judiciary";

export type PassagePack = EnglishPassagePack | HindiPassagePack;

export interface PassageMeta {
  id: string;
  title: string;
  topic: string;
  language: PassageLanguage;
  pack: PassagePack;
  difficulty: PassageDifficulty;
  wordCount: number;
  kdCount: number;
  sourceNote: string;
}

export interface ExamPassage extends PassageMeta {
  text: string;
}

export interface PassageFilter {
  pack?: PassagePack;
  difficulty?: PassageDifficulty;
  minWords?: number;
  maxWords?: number;
}
