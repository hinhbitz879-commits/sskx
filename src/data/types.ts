export interface ExperimentItem {
  name: string;
  steps: string;
  phenomenon: string;
  conclusion: string;
}

export type QuestionType = "choice" | "judgment";

export interface QuestionItem {
  id: number;
  type?: QuestionType; // "choice" = 选择题, "judgment" = 判断题
  question: string;
  options: string[];
  answer: string;
  explanation: string;
  relatedKnowledge: string;
}

export interface LessonData {
  id: number;
  unitId: number;
  unitName: string;
  lessonTitle: string;
  shortName: string;
  icon: string;
  plantName?: string;
  themeColor: string;
  learningGoals: string[];
  corePoints: { title: string; content: string }[];
  experiments: ExperimentItem[];
  misconceptions: { wrong: string; correct: string }[];
  mustMemorize: string[];
  mnemonic: string;
  questions: QuestionItem[];
}

export interface WrongQuestionRecord {
  id: number; // Question ID
  lessonId: number;
  lessonTitle: string;
  lessonIcon?: string;
  plantName?: string;
  unitId: number;
  unitName: string;
  type: QuestionType; // "choice" | "judgment"
  question: string;
  options: string[];
  answer: string;
  explanation: string;
  relatedKnowledge: string;
  wrongCount: number; // 累计答错次数
  userWrongAnswers: string[]; // 历史答错选项
  firstWrongAt: number; // 首次做错时间戳
  lastWrongAt: number; // 最近做错时间戳
  mastered: boolean; // 是否已攻克/掌握
}
