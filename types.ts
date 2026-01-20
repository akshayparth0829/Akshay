
export type Category = 'Sales & Growth' | 'Operations' | 'Finance' | 'Team & Talent' | 'Strategy';

export interface User {
  name: string;
  email: string;
  sessionCount: number;
  referralCode?: string;
  isPaid?: boolean;
}

export interface Option {
  id: string;
  text: string;
  weight: number; // 0 to 10
}

export interface Question {
  id: string;
  category: Category;
  text: string;
  options: Option[];
}

export interface UserAnswer {
  questionId: string;
  optionId: string;
  score: number;
  category: Category;
}

export interface Diagnosis {
  overallScore: number;
  bluntAssessment: string;
  criticalFixes: {
    issue: string;
    fix: string;
    urgency: 'High' | 'Medium';
  }[];
  hiddenRisks: string[];
  nextSteps: string[];
  valueAddedSolution: {
    title: string;
    description: string;
    impact: string;
  };
}
