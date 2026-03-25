import React, { useState, useEffect, useCallback } from 'react';
import { Text, StyleSheet } from 'react-native';
import ActivityLayout from '../components/ActivityLayout';
import CharStage from '../components/CharStage';
import ChoiceGrid from '../components/ChoiceGrid';
import FeedbackBanner from '../components/FeedbackBanner';
import SpeakButton from '../components/SpeakButton';
import NextButton from '../components/NextButton';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';
import { PHONICS } from '../data/phonics';
import { shuffle, pickRandom } from '../utils/shuffle';
import { computeStars, computeScore } from '../utils/scoring';
import { useSpeech, randomPraise, randomEncourage } from '../hooks/useSpeech';
import { updateProfile } from '../utils/storage';
import { todayString } from '../utils/date';
import { getNextSticker } from '../data/stickers';

const SESSION_SIZE = 8;

function buildQuestions() {
  return pickRandom(PHONICS, SESSION_SIZE).map((item) => {
    const allChoices = shuffle([item.correct, ...item.wrong]);
    return {
      ...item,
      choices: allChoices,
      correctIndex: allChoices.findIndex((c) => c.word === item.correct.word),
    };
  });
}

export default function PhonicsScreen({ navigation, route }) {
  const profile = route.params?.profile;
  const { speakInstruction, speakPraise, speakEncourage } = useSpeech();

  const [questions] = useState(buildQuestions);
  const [qIndex, setQIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState({ message: '', type: null });
  const [correctCount, setCorrectCount] = useState(0);

  const question = questions[qIndex];

  const speakQuestion = useCallback(() => {
    speakInstruction(
      `The letter ${question.letter}. ${question.prompt} Listen for the ${question.letter} sound.`
    );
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
      speakPraise(msg);
      setCorrectCount((c) => c + 1);
    } else {
      const msg = randomEncourage();
      setFeedback({ message: msg, type: 'wrong' });
      speakEncourage(`${msg} ${question.correct.word} starts with the ${question.letter} sound.`);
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
          id: Date.now().toString(), date: todayString(), activity: 'phonics',
          score, stars, stickerUnlocked: sticker.id, completedAt: new Date().toISOString(),
        };
        const updated = {
          ...profile, stars: (profile.stars ?? 0) + stars,
          stickers: [...(profile.stickers ?? []), sticker.id],
          history: [histEntry, ...(profile.history ?? [])].slice(0, 50),
          done: { ...profile.done, phonics: true },
        };
        await updateProfile(updated);
        navigation.replace('Reward', { stars, sticker, score, activity: 'Phonics', profile: updated });
      } else {
        navigation.replace('Reward', { stars: 1, sticker, score, activity: 'Phonics', profile });
      }
    }
  };

  return (
    <ActivityLayout
      title="Phonics"
      questionIndex={qIndex}
      totalQuestions={questions.length}
      onBack={() => navigation.goBack()}
    >
      <Text style={styles.prompt}>{question.prompt}</Text>

      <CharStage subtitle={`The "${question.letter}" sound`}>
        {question.letter}
      </CharStage>

      <SpeakButton onPress={speakQuestion} />

      <ChoiceGrid
        choices={question.choices}
        onSelect={handleSelect}
        selectedIndex={selected}
        correctIndex={question.correctIndex}
        columns={2}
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
    marginBottom: spacing.xs,
    paddingHorizontal: spacing.md,
  },
});
