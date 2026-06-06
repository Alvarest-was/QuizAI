export interface Question {
  id: string;
  questionText: string;
  options: string[];
  correctAnswer: string;
}

const GROQ_API_KEY = "VOTRE_CLE_GROQ_ICI";
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

export const generateQuizFromAI = async (theme: string): Promise<Question[]> => {
  const prompt = "Génère un quiz de 5 questions sur le thème " + theme + ". Réponds UNIQUEMENT en JSON valide, sans texte avant ou après, avec ce format exact: [{\"id\": \"q1\",\"questionText\": \"La question ici ?\",\"options\": [\"Option A\", \"Option B\", \"Option C\", \"Option D\"],\"correctAnswer\": \"Option A\"}]";

  const response = await fetch(GROQ_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer " + GROQ_API_KEY
    },
    body: JSON.stringify({
      model: "llama-3.1-8b-instant",
      messages: [{ role: "user", content: prompt }]
    })
  });

  const data = await response.json();
  const text = data.choices[0].message.content;
  const clean = text.replace(/```json|```/g, "").trim();
  const questions: Question[] = JSON.parse(clean);
  return questions;
};



