export type QuestionType = 'MULTIPLE_CHOICE' | 'ESSAY';

export interface Question {
  id: string;
  type: QuestionType;
  text: string;
  options: string[]; // Used for MULTIPLE_CHOICE
  correctOptionIndex: number; // Used for MULTIPLE_CHOICE
  correctAnswerText?: string; // Used for ESSAY
  explanation: string;
}

export interface QuestionFile {
  id: string;
  name: string;
  questions: Question[];
}

export type ViewState = 'HOME' | 'QUESTION_TYPE_SELECT' | 'EDITOR' | 'FILE_SELECT_FOR_SAVE' | 'FILE_SELECT_FOR_PLAY' | 'QUIZ' | 'FILE_DETAILS';

export interface AppState {
  files: QuestionFile[];
  currentView: ViewState;
  tempQuestion: Question | null; 
  activeFileId: string | null;
}