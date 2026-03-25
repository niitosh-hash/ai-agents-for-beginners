import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import ActivityLayout from '../components/ActivityLayout';
import CharStage from '../components/CharStage';
import FeedbackBanner from '../components/FeedbackBanner';
import SpeakButton from '../components/SpeakButton';
import NextButton from '../components/NextButton';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';
import { typography } from '../theme/typography';
import { shadows } from '../theme/shadows';
import { LETTERS } from '../data/letters';
import { shuffle, pickRandom } from '../utils/shuffle';
import { computeStars, computeScore } from '../utils/scoring';
import { useSpeech, randomPraise, randomEncourage } from '../hooks/useSpeech';
import { updateProfile } from '../utils/storage';
import { todayString } from '../utils/date';
import { getNextSticker } from '../data/stickers';

const QUESTIONS_PER_SESSION = 10;
const CHOICES_PER_QUESTION = 6;

function buildQuestions() {
  const selected = pickRandom(LETTERS, QUESTIONS_PER_SESSION);
  return selected.map((target) => {
    const others = LETTERS.filter((l) => l.letter !== target.letter);
    const wrongChoices = pickRandom(others, CHOICES_PER_QUESTION - 1);
    const all = shuffle([target, ...wrongChoices]);
    return {
      target,
      choices: all,
      correctIndex: all.findIndex((c) => c.letter === target.letter),
    };
  });
}

export default function LettersScreen({ navigation, route }) {
  const profile = route.params?.profile;
  const { speakInstruction, speakPraise, speakEncourage } = useSpeech();

  const [questions] = useState(buildQuestions);
  const [qIndex, setQIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState({ message: '', type: null });
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const question = questions[qIndex];

  const speakQuestion = useCallback(() => {
    const { target } = question;
    speakInstruction(
      `Find the letter ${target.letter}. The letter ${target.letter} makes the ${target.sound} sound, like in ${target.word}.`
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
      speakEncourage(msg);
    }
  };

  const handleNext = async () => {
    if (qIndex < questions.length - 1) {
      setQIndex((i) => i + 1);
      setSelected(null);
      setFeedback({ message: '', type: null });
    } else {
      // Done
      const finalCorrect = correctCount + (selected === question.correctIndex ? 1 : 0);
      const stars = computeStars(finalCorrect, questions.length);
      const score = computeScore(finalCorrect, questions.length);
      const sticker = getNextSticker(profile?.stickers ?? []);

      if (profile) {
        const histEntry = {
          id: Date.now().toString(),
          date: todayString(),
          activity: 'letters',
          score,
          stars,
          stickerUnlocked: sticker.id,
          completedAt: new Date().toISOString(),
        };
        const updated = {
          ...profile,
          stars: (profile.stars ?? 0) + stars,
          stickers: [...(profile.stickers ?? []), sticker.id],
          history: [histEntry, ...(profile.history ?? [])].slice(0, 50),
          done: { ...profile.done, letters: true },
        };
        await updateProfile(updated);
        navigation.replace('Reward', { stars, sticker, score, activity: 'Letters', profile: updated });
      } else {
        navigation.replace('Reward', { stars: computeStars(finalCorrect, questions.length), sticker, score, activity: 'Letters', profile });
      }
    }
  };

  return (
    <ActivityLayout
      title="Letters"
      questionIndex={qIndex}
      totalQuestions={questions.length}
      onBack={() => navigation.goBack()}
    >
      {/* Prompt */}
      <Text style={styles.prompt}>
        Find the letter  <Text style={styles.target}>{question.target.letter}</Text>
      </Text>
      <CharStage subtitle={`"${question.target.sound}" — ${question.target.word} ${question.target.emoji}`}>
        {question.target.letter}
      </CharStage>

      <SpeakButton onPress={speakQuestion} />

      {/* Letter choices grid */}
      <View style={styles.grid}>
        {question.choices.map((choice, i) => {
          const state =
            selected === null
              ? null
              : i === question.correctIndex
              ? 'correct'
              : i === selected
              ? 'wrong'
              : null;
          return (
            <LetterChoice
              key={choice.letter}
              letter={choice.letter}
              state={state}
              index={i}
              onPress={() => handleSelect(i)}
            />
          );
        })}
      </View>

      <FeedbackBanner message={feedback.message} type={feedback.type} />
      <NextButton onPress={handleNext} disabled={selected === null} label={qIndex < questions.length - 1 ? 'Next ➡️' : 'Finish 🎉'} />
    </ActivityLayout>
  );
}

function LetterChoice({ letter, state, index, onPress }) {
  const scale = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(scale, {
      toValue: 1,
      delay: index * 60,
      useNativeDriver: true,
      tension: 80,
      friction: 8,
    }).start();
  }, []);

  useEffect(() => {
    if (state === 'correct') {
      Animated.sequence([
        Animated.spring(scale, { toValue: 1.2, useNativeDriver: true }),
        Animated.spring(scale, { toValue: 1, useNativeDriver: true }),
      ]).start();
    }
  }, [state]);

  const bg =
    state === 'correct' ? colors.success : state === 'wrong' ? colors.danger : colors.white;

  return (
    <Animated.View style={[styles.choiceWrap, { transform: [{ scale }] }]}>
      <TouchableOpacity
        style={[styles.choice, { backgroundColor: bg }]}
        onPress={onPress}
        disabled={state !== null}
        activeOpacity={0.75}
      >
        <Text style={[styles.choiceLetter, state && styles.choiceLetterLight]}>{letter}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  prompt: {
    ...typography.h3,
    color: colors.white,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  target: {
    color: colors.gold,
    fontSize: 26,
    fontWeight: '900',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
    marginVertical: spacing.md,
    width: '100%',
  },
  choiceWrap: { width: '28%' },
  choice: {
    borderRadius: radius.lg,
    height: 72,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.cardBorder,
    ...shadows.md,
  },
  choiceLetter: {
    fontSize: 36,
    fontWeight: '900',
    color: colors.text,
  },
  choiceLetterLight: {
    color: colors.white,
  },
});
