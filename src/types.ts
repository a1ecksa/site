export interface QuizQuestion {
  id: string;
  question: string;
  type?: "multiple" | "open" | "boolean";
  options?: string[];
  correctIndex?: number;
  correctAnswer?: string; // For open text-input questions
  explanation: string;
}

export interface CodeTemplate {
  title: string;
  description: string;
  code: string;
  expectedOutput: string;
}

export interface Lecture {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  duration: string;
  category: "Базовый уровень" | "Средний уровень" | "Продвинутый уровень";
  summary: string;
  contentPages: string[]; // exactly 7 pages for each lecture
  quiz: QuizQuestion[];
  codeTemplate: CodeTemplate;
}

export interface PracticeTask {
  id: number;
  title: string;
  description: string;
  instructions: string;
  startCode: string;
  solutionTemplate: string; // Key substring or pattern
  expectedOutput: string;
  category: string;
}

export interface StudentProgress {
  theme: 'light' | 'dark';
  completedLectures: number[]; // lecture IDs
  quizScores: Record<number, number>; // lecture ID -> score
  savedNotes: Record<number, string>; // lecture ID -> student notes
  completedPractices: number[]; // completed practice IDs (out of 10)
}
