import { create } from 'zustand';
import { generateQuizFromAI, Question } from '../api/geminiService';
import { db } from '../firebase/firebaseConfig';

interface QuizState {
  currentQuiz: Question[];
  loading: boolean;
  error: string | null;
  fetchQuiz: (theme: string) => Promise<void>;
  clearQuiz: () => void;
}

export const useQuizStore = create<QuizState>((set) => ({
  currentQuiz: [],
  loading: false,
  error: null,

  fetchQuiz: async (theme: string) => {
    set({ loading: true, error: null, currentQuiz: [] });
    try {
      // 1. Appel au service Gemini
      const questions = await generateQuizFromAI(theme);
      
      // 2. Mise à jour de l'état Zustand
      set({ currentQuiz: questions, loading: false });

      // 3. Sauvegarde de l'historique dans Firebase Firestore
      await db.collection('quizzes').add({
        theme: theme,
        questions: questions,
        createdAt: new Date().toISOString(),
      });
      
    } catch (err: any) {
      set({ error: err.message || "Une erreur est survenue", loading: false });
    }
  },

  clearQuiz: () => set({ currentQuiz: [], error: null })
}));