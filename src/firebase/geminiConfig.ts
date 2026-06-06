import axios from 'axios';

const GEMINI_API_KEY = 'VOTRE_CLE_OPENROUTER_ICI'; // Remplace par ta vraie clé
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;

// Définition du type d'une question
export interface Question {
  id: string;
  questionText: string;
  options: string[];
  correctAnswer: string;
}

export const generateQuizFromAI = async (theme: string): Promise<Question[]> => {
  // Un prompt d'ingénierie strict pour forcer Gemini à répondre en JSON pur
  const prompt = `Génère un quiz de 3 questions à choix multiples sur le thème suivant : "${theme}".
  La réponse doit être obligatoirement un tableau JSON valide, sans markdown (pas de \`\`\`json), respectant exactement cette structure TypeScript :
  [
    {
      "id": "1",
      "questionText": "Texte de la question ?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": "Option A"
    }
  ]`;

  try {
    const response = await axios.post(GEMINI_URL, {
      contents: [{ parts: [{ text: prompt }] }]
    });

    // Extraction du texte brut de la réponse de Gemini
    const rawText = response.data.candidates[0].content.parts[0].text.trim();
    
    // Nettoyage au cas où Gemini ajouterait du texte superflu
    const cleanJsonText = rawText.replace(/```json|```/g, '');
    
    const questions: Question[] = JSON.parse(cleanJsonText);
    return questions;
  } catch (error) {
    console.error("Erreur lors de la génération avec Gemini:", error);
    throw new Error("Impossible de générer le quiz. Vérifie ton prompt ou ta clé API.");
  }
};
