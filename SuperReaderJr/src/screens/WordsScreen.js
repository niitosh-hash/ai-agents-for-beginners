import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Text, View, StyleSheet, Animated } from 'react-native';
import ActivityLayout from '../components/ActivityLayout';
import ChoiceGrid from '../components/ChoiceGrid';
import FeedbackBanner from '../components/FeedbackBanner';
import SpeakButton from '../components/SpeakButton';
import NextButton from '../components/NextButton';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';
import { typography } from '../theme/typography';
import { shadows } from '../theme/shadows';
import { SIGHT_WORDS } from '../data/words';
import { shuffle } from '../utils/shuffle';
import { computeStars, computeScore } from '../utils/scoring';
import { useSpeech, randomPraise, randomEncourage } from '../hooks/useSpeech';
import { updateProfile } from '../utils/storage';
import { todayString } from '../utils/date';
import { getNextSticker } from '../data/stickers';

function buildQuestions() {
  return shuffle(SIGHT_WORDS).map((item) => {
    const choices = shuffle([item.correct, ...item.wrong]);
    return {
      ...item,
      choices,
      correctIndex: choices.findIndex((c) => c.word === item.correct.word),
    };
  });
}

function WordCard({ word }) {
  const scale = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    scale.setValue(0.5);
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      tension: 80,
      friction: 7,
    }).start();
  }, [word]);

  return (
    <Animated.View style={[styles.wordCard, { transform: [{ scale }] }]}>
      <Text style={styles.wordText}>{word}</Text>
    </Animated.View>
  );
}

export default function WordsScreen({ navigation, route }) {
  const profile = route.params?.profile;
  const { speakInstruction, speakPraise, speakEncourage } = useSpeech();

  const [questions] = useState(buildQuestions);
  const [qIndex, setQIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState({ message: '', type: null });
  const [correctCount, setCorrectCount] = useState(0);

  const question = questions[qIndex];

  const speakQuestion = useCallback(() => {
    speakInstruction(`Find the picture for the word: ${question.word}. ${question.word}.`);
  }, [question]);

  useEffect(() => {
    speakQuestion();
  }, [qIndex]);

  const handleSelect = (index) => {
    if (selected !== null) return;
    setSelected(index);
    const isCorrect = index === question.correctIndex;
    if (isCorrect) {
      const msg = randomPraise();
      setFeedback({ message: msg, type: 'correct' });
      speakPraise(`${msg} ${question.word} matches ${question.correct.word}.`);
      setCorrectCount((c) => c + 1);
    } else {
      const msg = randomEncourage();
      setFeedback({ message: msg, type: 'wrong' });
      speakEncourage(msg);
    }
  };

  const handleNext = async () => {
    if (qIndex < questions.length - 1) {
      setQIndex((i) => i + 1);
      setSelected(null);
      setFeedback({ message: '', type: null });
    } else {
      const finalCorrect = correctCount + (selected === question.correctIndex ? 1 : 0);
      const stars = computeStars(finalCorrect, questions.length);
      const score = computeScore(finalCorrect, questions.length);
      const sticker = getNextSticker(profile?.stickers ?? []);
      if (profile) {
        const histEntry = {
          id: Date.now().toString(), date: todayString(), activity: 'words',
          score, stars, stickerUnlocked: sticker.id, completedAt: new Date().toISOString(),
        };
        const updated = {
          ...profile, stars: (profile.stars ?? 0) + stars,
          stickers: [...(profile.stickers ?? []), sticker.id],
          history: [histEntry, ...(profile.history ?? [])].slice(0, 50),
          done: { ...profile.done, words: true },
        };
        await updateProfile(updated);
        navigation.replace('Reward', { stars, sticker, score, activity: 'Words', profile: updated });
      } else {
        navigation.replace('Reward', { stars: 1, sticker, score, activity: 'Words', profile });
      }
    }
  };

  return (
    <ActivityLayout
      title="Sight Words"
      questionIndex={qIndex}
      totalQuestions={questions.length}
      onBack={() => navigation.goBack()}
    >
      <Text style={styles.prompt}>Find the picture for this word:</Text>

      <WordCard word={question.word} />

      <SpeakButton onPress={speakQuestion} />

      <ChoiceGrid
        choices={question.choices}
        onSelect={handleSelect}
        selectedIndex={selected}
        correctIndex={question.correctIndex}
        columns={question.choices.length === 3 ? 3 : 2}
      />

      <FeedbackBanner message={feedback.message} type={feedback.type} />
      <NextButton
        onPress={handleNext}
        disabled={selected === null}
        label={qIndex < questions.length - 1 ? 'Next ➡️' : 'Finish 🎉'}
      />
    </ActivityLayout>
  );
}

const styles = StyleSheet.create({
  prompt: {
    ...typography.h3,
    color: colors.white,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  wordCard: {
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xxl,
    marginBottom: spacing.md,
    borderWidth: 3,
    borderColor: colors.cardBorder,
    ...shadows.lg,
  },
  wordText: {
    fontSize: 48,
    fontWeight: '900',
    color: colors.primary,
    textAlign: 'center',
    letterSpacing: 2,
  },
});
