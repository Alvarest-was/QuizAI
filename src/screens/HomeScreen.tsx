import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { TextInput, Button, Card, Text, ActivityIndicator, HelperText, RadioButton } from 'react-native-paper';
import { useQuizStore } from '../store/quizStore';
import { Question } from '../api/geminiService';
import { useEffect, useState as useStateHistory } from 'react';
import { db } from '../firebase/firebaseConfig';

export default function HomeScreen() {
  const [themeInput, setThemeInput] = useState('');
  const { currentQuiz, loading, error, fetchQuiz, clearQuiz } = useQuizStore();
  
  // État local pour stocker les réponses sélectionnées par l'utilisateur
  // Format: { [questionId]: "Réponse sélectionnée" }
  const [selectedAnswers, setSelectedAnswers] = useState<{ [key: string]: string }>({});
  const [showResults, setShowResults] = useState(false);
  const [history, setHistory] = useStateHistory<any[]>([]);

  useEffect(() => {
    const unsubscribe = db.collection('quizzes')
      .orderBy('createdAt', 'desc')
      .limit(5)
      .onSnapshot((snapshot: any) => {
        const topics: any[] = [];
        snapshot.forEach((doc: any) => topics.push({ id: doc.id, ...doc.data() }));
        setHistory(topics);
      }, (err: any) => console.log('Erreur historique:', err));
    return () => unsubscribe();
  }, []);

  const handleGenerate = () => {
    if (!themeInput.trim()) return;
    setSelectedAnswers({});
    setShowResults(false);
    fetchQuiz(themeInput);
  };

  const handleSelectAnswer = (questionId: string, answer: string) => {
    if (showResults) return; // Bloquer la modification après validation
    setSelectedAnswers({
      ...selectedAnswers,
      [questionId]: answer,
    });
  };

  const handleValidateQuiz = () => {
    setShowResults(true);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text variant="headlineSmall" style={styles.title}>
        Générateur de Quiz IA 🧠
      </Text>

      {/* Formulaire de saisie */}
      <TextInput
        label="Entrez un thème (ex: Langage Python, Astrologie...)"
        value={themeInput}
        onChangeText={setThemeInput}
        mode="outlined"
        disabled={loading}
        style={styles.input}
      />
      
      <Button 
        mode="contained" 
        onPress={handleGenerate} 
        loading={loading}
        disabled={loading || !themeInput.trim()}
        style={styles.button}
      >
        Générer le quiz avec Gemini
      </Button>

      {/* Gestion des erreurs */}
      {error && (
        <HelperText type="error" visible={true} style={styles.error}>
          {error}
        </HelperText>
      )}

      {/* Indicateur de chargement customisé */}
      {loading && (
        <View style={styles.center}>
          <ActivityIndicator animating={true} size="large" color="#6200ee" />
          <Text style={styles.loadingText}>Gemini réfléchit et prépare vos questions...</Text>
        </View>
      )}

      {/* Affichage du Quiz généré */}
      {currentQuiz.length > 0 && !loading && (
        <View style={styles.quizContainer}>
          {currentQuiz.map((question: Question, index: number) => {
            const userAnswer = selectedAnswers[question.id];
            return (
              <Card key={question.id} style={styles.card}>
                <Card.Content>
                  <Text variant="titleMedium" style={styles.questionText}>
                    {index + 1}. {question.questionText}
                  </Text>
                  
                  {question.options.map((option: string) => {
                    // Logique de couleur pour le feedback de correction
                    let optionStyle = {};
                    if (showResults) {
                      if (option === question.correctAnswer) {
                        optionStyle = styles.correctOption; // En vert si c'est la bonne réponse
                      } else if (userAnswer === option && userAnswer !== question.correctAnswer) {
                        optionStyle = styles.wrongOption; // En rouge si l'utilisateur s'est trompé ici
                      }
                    }

                    return (
                      <View 
                        key={option} 
                        style={[styles.radioContainer, optionStyle]}
                      >
                        <RadioButton
                          value={option}
                          status={userAnswer === option ? 'checked' : 'unchecked'}
                          onPress={() => handleSelectAnswer(question.id, option)}
                          disabled={showResults}
                        />
                        <Text style={styles.optionText}>{option}</Text>
                      </View>
                    );
                  })}
                </Card.Content>
              </Card>
            );
          })}

          {/* Bouton de validation */}
          {!showResults ? (
            <Button 
              mode="contained-tonal" 
              onPress={handleValidateQuiz}
              disabled={Object.keys(selectedAnswers).length < currentQuiz.length}
              style={styles.button}
            >
              Valider mes réponses
            </Button>
          ) : (
            <Button mode="outlined" onPress={clearQuiz} style={styles.button}>
              Recommencer un autre Quiz
            </Button>
          )}
        </View>
      )}
          {history.length > 0 && (
        <View style={{ marginTop: 30 }}>
          <Text variant="titleMedium" style={{ marginBottom: 10, fontWeight: 'bold' }}>
            Anciens th�mes g�n�r�s :
          </Text>
          {history.map((item: any) => (
            <Card key={item.id} style={{ marginBottom: 8, backgroundColor: '#f0f0f0' }}>
              <Card.Title
                title={item.theme}
                subtitle={new Date(item.createdAt).toLocaleDateString('fr-FR')}
              />
            </Card>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#f5f5f5',
    flexGrow: 1,
  },
  title: {
    textAlign: 'center',
    marginVertical: 16,
    fontWeight: 'bold',
  },
  input: {
    marginBottom: 12,
  },
  button: {
    marginBottom: 20,
  },
  error: {
    textAlign: 'center',
    marginBottom: 10,
  },
  center: {
    alignItems: 'center',
    marginVertical: 30,
  },
  loadingText: {
    marginTop: 10,
    color: '#666',
  },
  quizContainer: {
    marginTop: 10,
  },
  card: {
    marginBottom: 16,
    backgroundColor: '#fff',
  },
  questionText: {
    marginBottom: 12,
    fontWeight: '600',
  },
  radioContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
    borderRadius: 8,
    paddingHorizontal: 4,
  },
  optionText: {
    flex: 1,
    marginLeft: 8,
  },
  correctOption: {
    backgroundColor: '#d4edda', // Vert clair
  },
  wrongOption: {
    backgroundColor: '#f8d7da', // Rouge clair
  },
});






