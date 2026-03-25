import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import ActivityLayout from '../components/ActivityLayout';
import FeedbackBanner from '../components/FeedbackBanner';
import SpeakButton from '../components/SpeakButton';
import NextButton from '../components/NextButton';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';
import { typography } from '../theme/typography';
import { shadows } from '../theme/shadows';
import { generateNumberQuestions, COUNT_EMOJI } from '../data/numbers';
import { shuffle, pickRandom } from '../utils/shuffle';
import { computeStars, computeScore } from '../utils/scoring';
import { useSpeech, randomPraise, randomEncourage } from '../hooks/useSpeech';
import { updateProfile } from '../utils/storage';
import { todayString } from '../utils/date';
import { getNextSticker } from '../data/stickers';

const SESSION_SIZE = 8;

function DotGrid({ count, emoji, animate }) {
  const anims = useRef(
    Array.from({ length: count }, () => new Animated.Value(0))
  ).current;

  useEffect(() => {
    anims.forEach((a) => a.setValue(0));
    const animations = anims.map((a, i) =>
      Animated.spring(a, {
        toValue: 1,
        delay: i * 80,
        useNativeDriver: true,
        tension: 80,
        friction: 7,
      })
    );
    Animated.stagger(80, animations).start();
  }, [count]);

  return (
    <View style={styles.dotGrid}>
      {anims.map((anim, i) => (
        <Animated.Text
          key={i}
          style={[styles.dot, { opacity: anim, transform: [{ scale: anim }] }]}
        >
          {emoji}
        </Animated.Text>
      ))}
    </View>
  );
}

function NumberDisplay({ num }) {
  const scale = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    scale.setValue(0.4);
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, tension: 70, friction: 7 }).start();
  }, [num]);

  return (
    <Animated.View style={[styles.numCard, { transform: [{ scale }] }]}>
      <Text style={styles.numText}>{num}</Text>
    </Animated.View>
  );
}

function ChoiceRow({ choices, correct, onSelect, selected }) {
  return (
    <View style={styles.choiceRow}>
      {choices.map((choice, i) => {
        const state =
          selected === null
            ? null
            : choice === correct
            ? 'correct'
            : choice === selected
            ? 'wrong'
            : null;
        const bg =
          state === 'correct'
            ? colors.success
            : state === 'wrong'
            ? colors.danger
            : colors.white;
        return (
          <TouchableOpacity
            key={i}
            style={[styles.choiceBtn, { backgroundColor: bg }]}
            onPress={() => onSelect(choice)}
            disabled={selected !== null}
            activeOpacity={0.8}
          >
            <Text style={[styles.choiceNum, state && { color: colors.white }]}>
              {choice}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export default function NumbersScreen({ navigation, route }) {
  const profile = route.params?.profile;
  const age = profile?.age ?? 4;
  const { speakInstruction, speakPraise, speakEncourage } = useSpeech();

  const [questions] = useState(() => {
    const all = generateNumberQuestions(age);
    return pickRandom(all, SESSION_SIZE);
  });

  const [qIndex, setQIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState({ message: '', type: null });
  const [correctCount, setCorrectCount] = useState(0);

  const question = questions[qIndex];

  const speakQuestion = useCallback(() => {
    if (!question) return;
    if (question.type === 'countDots') {
      speakInstruction(`Count the ${question.emoji} and find the right number.`);
    } else if (question.type === 'recognition') {
      speakInstruction(`Which number is shown? Look carefully and tap the right answer.`);
    } else if (question.type === 'addition') {
      speakInstruction(`${question.countA} plus ${question.countB}. Count both groups and find the total.`);
    } else if (question.type === 'matchQuantity') {
      speakInstruction(`Tap the answer that shows ${question.answer}.`);
    }
  }, [question]);

  useEffect(() => {
    speakQuestion();
  }, [qIndex]);

  const handleSelect = (value) => {
    if (selected !== null) return;
    setSelected(value);
    const isCorrect = value === question.answer;
    if (isCorrect) {
      const msg = randomPraise();
      setFeedback({ message: msg, type: 'correct' });
      speakPraise(msg);
      setCorrectCount((c) => c + 1);
    } else {
      const msg = randomEncourage();
      setFeedback({ message: msg, type: 'wrong' });
      speakEncourage(`${msg} The answer is ${question.answer}.`);
    }
  };

  const handleNext = async () => {
    if (qIndex < questions.length - 1) {
      setQIndex((i) => i + 1);
      setSelected(null);
      setFeedback({ message: '', type: null });
    } else {
      const finalCorrect = correctCount + (selected === question.answer ? 1 : 0);
      const stars = computeStars(finalCorrect, questions.length);
      const score = computeScore(finalCorrect, questions.length);
      const sticker = getNextSticker(profile?.stickers ?? []);
      if (profile) {
        const histEntry = {
          id: Date.now().toString(), date: todayString(), activity: 'numbers',
          score, stars, stickerUnlocked: sticker.id, completedAt: new Date().toISOString(),
        };
        const updated = {
          ...profile, stars: (profile.stars ?? 0) + stars,
          stickers: [...(profile.stickers ?? []), sticker.id],
          history: [histEntry, ...(profile.history ?? [])].slice(0, 50),
          done: { ...profile.done, numbers: true },
        };
        await updateProfile(updated);
        navigation.replace('Reward', { stars, sticker, score, activity: 'Numbers', profile: updated });
      } else {
        navigation.replace('Reward', { stars: 1, sticker, score, activity: 'Numbers', profile });
      }
    }
  };

  if (!question) return null;

  return (
    <ActivityLayout
      title="Numbers"
      questionIndex={qIndex}
      totalQuestions={questions.length}
      onBack={() => navigation.goBack()}
    >
      <Text style={styles.prompt}>{question.prompt}</Text>

      {question.type === 'countDots' && (
        <DotGrid count={question.count} emoji={question.emoji} />
      )}

      {question.type === 'recognition' && (
        <NumberDisplay num={question.displayNumber} />
      )}

      {question.type === 'addition' && (
        <View style={styles.addRow}>
          <DotGrid count={question.countA} emoji={question.emojiA} />
          <Text style={styles.plusSign}>+</Text>
          <DotGrid count={question.countB} emoji={question.emojiB} />
          <Text style={styles.plusSign}>=  ?</Text>
        </View>
      )}

      {question.type === 'matchQuantity' && (
        <NumberDisplay num={question.answer} />
      )}

      <SpeakButton onPress={speakQuestion} />

      <ChoiceRow
        choices={question.choices}
        correct={question.answer}
        onSelect={handleSelect}
        selected={selected}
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
  dotGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.xs,
    marginVertical: spacing.md,
    maxWidth: 280,
    alignSelf: 'center',
  },
  dot: { fontSize: 36 },
  numCard: {
    backgroundColor: colors.white,
    width: 140,
    height: 140,
    borderRadius: radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: spacing.md,
    borderWidth: 3,
    borderColor: colors.cardBorder,
    ...shadows.lg,
  },
  numText: {
    fontSize: 72,
    fontWeight: '900',
    color: colors.primary,
  },
  addRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginVertical: spacing.md,
  },
  plusSign: {
    fontSize: 32,
    color: colors.gold,
    fontWeight: '900',
  },
  choiceRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
    marginVertical: spacing.md,
  },
  choiceBtn: {
    width: 72,
    height: 72,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.cardBorder,
    ...shadows.md,
  },
  choiceNum: {
    fontSize: 32,
    fontWeight: '900',
    color: colors.text,
  },
});
