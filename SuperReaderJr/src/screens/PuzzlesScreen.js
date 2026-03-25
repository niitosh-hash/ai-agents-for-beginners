import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  ScrollView,
} from 'react-native';
import ActivityLayout from '../components/ActivityLayout';
import FeedbackBanner from '../components/FeedbackBanner';
import NextButton from '../components/NextButton';
import SpeakButton from '../components/SpeakButton';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';
import { typography } from '../theme/typography';
import { shadows } from '../theme/shadows';
import {
  MEMORY_PAIRS,
  RIDDLES,
  SPOT_SCENES,
  JIGSAW_PUZZLES,
  PATTERNS,
} from '../data/puzzles';
import { shuffle, pickRandom } from '../utils/shuffle';
import { computeStars, computeScore } from '../utils/scoring';
import { useSpeech, randomPraise, randomEncourage } from '../hooks/useSpeech';
import { updateProfile } from '../utils/storage';
import { todayString } from '../utils/date';
import { getNextSticker } from '../data/stickers';

// ─── Puzzle types ─────────────────────────────────────────────────────────────
const PUZZLE_TYPES = ['memory', 'riddle', 'spotDiff', 'jigsaw', 'pattern'];

function buildRounds() {
  const types = shuffle(PUZZLE_TYPES);
  return types.map((type) => {
    switch (type) {
      case 'memory':
        return { type, pairs: pickRandom(MEMORY_PAIRS, 4) };
      case 'riddle':
        return { type, riddle: pickRandom(RIDDLES, 1)[0] };
      case 'spotDiff':
        return { type, scene: pickRandom(SPOT_SCENES, 1)[0] };
      case 'jigsaw':
        return { type, puzzle: pickRandom(JIGSAW_PUZZLES, 1)[0] };
      case 'pattern':
        return { type, pattern: pickRandom(PATTERNS, 1)[0] };
      default:
        return { type };
    }
  });
}

// ─── Memory sub-game ─────────────────────────────────────────────────────────
function MemoryGame({ round, onComplete }) {
  const pairs = round.pairs;
  // Create card deck: each pair appears twice
  const [deck] = useState(() => {
    const cards = [];
    pairs.forEach((p) => {
      cards.push({ ...p, uid: p.id + '_a' });
      cards.push({ ...p, uid: p.id + '_b' });
    });
    return shuffle(cards);
  });
  const [flipped, setFlipped] = useState(new Set());
  const [matched, setMatched] = useState(new Set());
  const [checking, setChecking] = useState(false);
  const [moves, setMoves] = useState(0);

  const handleFlip = (uid) => {
    if (checking || flipped.has(uid) || matched.has(uid)) return;
    const newFlipped = new Set(flipped);
    newFlipped.add(uid);
    setFlipped(newFlipped);

    if (flipped.size === 1) {
      setMoves((m) => m + 1);
      setChecking(true);
      const prev = [...flipped][0];
      const prevCard = deck.find((c) => c.uid === prev);
      const currCard = deck.find((c) => c.uid === uid);
      if (prevCard.id === currCard.id) {
        setTimeout(() => {
          const newMatched = new Set(matched);
          newMatched.add(prev);
          newMatched.add(uid);
          setMatched(newMatched);
          setFlipped(new Set());
          setChecking(false);
          if (newMatched.size === deck.length) {
            setTimeout(() => onComplete(true), 500);
          }
        }, 500);
      } else {
        setTimeout(() => {
          setFlipped(new Set());
          setChecking(false);
        }, 1000);
      }
    }
  };

  return (
    <View style={styles.memWrap}>
      <Text style={styles.subTitle}>Match the pairs! 🃏</Text>
      <View style={styles.memGrid}>
        {deck.map((card) => {
          const isFlipped = flipped.has(card.uid) || matched.has(card.uid);
          const isMatched = matched.has(card.uid);
          return (
            <TouchableOpacity
              key={card.uid}
              style={[styles.memCard, isMatched && styles.memCardMatched]}
              onPress={() => handleFlip(card.uid)}
              disabled={checking}
            >
              <Text style={styles.memEmoji}>
                {isFlipped ? card.emoji : '❓'}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
      {matched.size === deck.length && (
        <Text style={styles.completedText}>🎉 All matched in {moves} moves!</Text>
      )}
    </View>
  );
}

// ─── Riddle sub-game ─────────────────────────────────────────────────────────
function RiddleGame({ round, onComplete }) {
  const { riddle } = round;
  const [selected, setSelected] = useState(null);

  const handleSelect = (label) => {
    if (selected) return;
    setSelected(label);
    if (label === riddle.answer) {
      setTimeout(() => onComplete(true), 800);
    } else {
      setTimeout(() => onComplete(false), 800);
    }
  };

  return (
    <View style={styles.riddleWrap}>
      <Text style={styles.subTitle}>Riddle Time! 🤔</Text>
      <View style={styles.riddleBox}>
        <Text style={styles.riddleText}>{riddle.clue}</Text>
      </View>
      <View style={styles.choiceGrid2}>
        {riddle.choices.map((c, i) => {
          const state =
            selected === null
              ? null
              : c.label === riddle.answer
              ? 'correct'
              : c.label === selected
              ? 'wrong'
              : null;
          const bg =
            state === 'correct' ? colors.success : state === 'wrong' ? colors.danger : colors.white;
          return (
            <TouchableOpacity
              key={i}
              style={[styles.riddleChoice, { backgroundColor: bg }]}
              onPress={() => handleSelect(c.label)}
              disabled={!!selected}
            >
              <Text style={styles.riddleChoiceEmoji}>{c.emoji}</Text>
              <Text style={[styles.riddleChoiceLabel, state && { color: colors.white }]}>
                {c.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

// ─── Spot the Difference ─────────────────────────────────────────────────────
function SpotDiffGame({ round, onComplete }) {
  const { scene } = round;
  const [tapped, setTapped] = useState(null);

  const handleTap = (itemId) => {
    if (tapped) return;
    setTapped(itemId);
    if (itemId === scene.extraItem.id) {
      setTimeout(() => onComplete(true), 600);
    } else {
      setTimeout(() => onComplete(false), 600);
    }
  };

  const rightItems = [...scene.baseItems, scene.extraItem];

  return (
    <View style={styles.spotWrap}>
      <Text style={styles.subTitle}>Spot the Extra Item! 👀</Text>
      <Text style={styles.spotHint}>The right side has one extra item. Tap it!</Text>
      <View style={styles.spotRow}>
        {/* Left scene (base) */}
        <View style={styles.sceneBox}>
          <Text style={styles.sceneTitle}>{scene.title}</Text>
          {scene.baseItems.map((item) => (
            <Text key={item.id} style={styles.sceneItem}>{item.emoji}</Text>
          ))}
        </View>
        {/* Right scene (with extra) */}
        <View style={styles.sceneBox}>
          <Text style={styles.sceneTitle}>{scene.title}</Text>
          {rightItems.map((item) => (
            <TouchableOpacity
              key={item.id}
              onPress={() => handleTap(item.id)}
              disabled={!!tapped}
            >
              <Text
                style={[
                  styles.sceneItem,
                  tapped === item.id && item.id === scene.extraItem.id && styles.sceneItemCorrect,
                  tapped && item.id === scene.extraItem.id && styles.sceneItemCorrect,
                  tapped === item.id && item.id !== scene.extraItem.id && styles.sceneItemWrong,
                ]}
              >
                {item.emoji}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );
}

// ─── Jigsaw Ordering ─────────────────────────────────────────────────────────
function JigsawGame({ round, onComplete }) {
  const { puzzle } = round;
  const [pieces] = useState(() => shuffle(puzzle.pieces));
  const [slots, setSlots] = useState(Array(puzzle.pieces.length).fill(null));
  const [selectedPiece, setSelectedPiece] = useState(null);
  const [done, setDone] = useState(false);

  const handlePiecePress = (piece) => {
    if (done) return;
    setSelectedPiece(piece);
  };

  const handleSlotPress = (slotIndex) => {
    if (!selectedPiece || done) return;
    const newSlots = [...slots];
    newSlots[slotIndex] = selectedPiece;
    setSlots(newSlots);
    setSelectedPiece(null);
    // Check if all correct
    const allFilled = newSlots.every((s) => s !== null);
    if (allFilled) {
      const allCorrect = newSlots.every((s, i) => s && s.order === i);
      setDone(true);
      setTimeout(() => onComplete(allCorrect), 600);
    }
  };

  const placedIds = new Set(slots.filter(Boolean).map((p) => p.id));

  return (
    <View style={styles.jigsawWrap}>
      <Text style={styles.subTitle}>{puzzle.title} — Put in order!</Text>
      {/* Pieces */}
      <Text style={styles.jigsawHint}>Tap a piece, then tap its slot</Text>
      <View style={styles.pieceRow}>
        {pieces.filter((p) => !placedIds.has(p.id)).map((piece) => (
          <TouchableOpacity
            key={piece.id}
            style={[styles.jigsawPiece, selectedPiece?.id === piece.id && styles.jigsawPieceSelected]}
            onPress={() => handlePiecePress(piece)}
          >
            <Text style={styles.jigsawEmoji}>{piece.emoji}</Text>
            <Text style={styles.jigsawLabel}>{piece.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
      {/* Slots */}
      <View style={styles.slotRow}>
        {slots.map((slot, i) => (
          <TouchableOpacity
            key={i}
            style={[styles.jigsawSlot, slot && styles.jigsawSlotFilled]}
            onPress={() => handleSlotPress(i)}
          >
            {slot ? (
              <>
                <Text style={styles.jigsawEmoji}>{slot.emoji}</Text>
                <Text style={styles.jigsawLabel}>{slot.label}</Text>
              </>
            ) : (
              <Text style={styles.slotNum}>{i + 1}</Text>
            )}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

// ─── Pattern Completion ───────────────────────────────────────────────────────
function PatternGame({ round, onComplete }) {
  const { pattern } = round;
  const [selected, setSelected] = useState(null);

  const handleSelect = (choice) => {
    if (selected) return;
    setSelected(choice);
    if (choice === pattern.answer) {
      setTimeout(() => onComplete(true), 600);
    } else {
      setTimeout(() => onComplete(false), 600);
    }
  };

  return (
    <View style={styles.patternWrap}>
      <Text style={styles.subTitle}>Complete the Pattern! 🧠</Text>
      <View style={styles.patternSeq}>
        {pattern.sequence.map((item, i) => (
          <Text key={i} style={styles.patternItem}>{item}</Text>
        ))}
      </View>
      <Text style={styles.jigsawHint}>What comes in place of ❓?</Text>
      <View style={styles.patternChoices}>
        {pattern.choices.map((c, i) => {
          const state =
            selected === null
              ? null
              : c === pattern.answer
              ? 'correct'
              : c === selected
              ? 'wrong'
              : null;
          const bg =
            state === 'correct' ? colors.success : state === 'wrong' ? colors.danger : colors.white;
          return (
            <TouchableOpacity
              key={i}
              style={[styles.patternChoice, { backgroundColor: bg }]}
              onPress={() => handleSelect(c)}
              disabled={!!selected}
            >
              <Text style={styles.patternChoiceEmoji}>{c}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

// ─── Main Screen ─────────────────────────────────────────────────────────────
export default function PuzzlesScreen({ navigation, route }) {
  const profile = route.params?.profile;
  const { speakInstruction, speakPraise, speakEncourage } = useSpeech();

  const [rounds] = useState(buildRounds);
  const [rIndex, setRIndex] = useState(0);
  const [roundDone, setRoundDone] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const [feedback, setFeedback] = useState({ message: '', type: null });
  const [correctCount, setCorrectCount] = useState(0);

  const round = rounds[rIndex];

  useEffect(() => {
    setRoundDone(false);
    setFeedback({ message: '', type: null });
    setLastResult(null);
    const typeNames = {
      memory: 'Flip and match the pairs!',
      riddle: 'Listen to the riddle and choose the answer!',
      spotDiff: 'Find the extra item in the right picture!',
      jigsaw: 'Put the pieces in the correct order!',
      pattern: 'Find the missing piece in the pattern!',
    };
    speakInstruction(typeNames[round.type] ?? 'Solve the puzzle!');
  }, [rIndex]);

  const handleSubComplete = (correct) => {
    setRoundDone(true);
    setLastResult(correct);
    if (correct) {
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
    if (rIndex < rounds.length - 1) {
      setRIndex((i) => i + 1);
    } else {
      const finalCorrect = correctCount + (lastResult ? 1 : 0);
      const stars = computeStars(finalCorrect, rounds.length);
      const score = computeScore(finalCorrect, rounds.length);
      const sticker = getNextSticker(profile?.stickers ?? []);
      if (profile) {
        const histEntry = {
          id: Date.now().toString(), date: todayString(), activity: 'puzzles',
          score, stars, stickerUnlocked: sticker.id, completedAt: new Date().toISOString(),
        };
        const updated = {
          ...profile, stars: (profile.stars ?? 0) + stars,
          stickers: [...(profile.stickers ?? []), sticker.id],
          history: [histEntry, ...(profile.history ?? [])].slice(0, 50),
          done: { ...profile.done, puzzles: true },
        };
        await updateProfile(updated);
        navigation.replace('Reward', { stars, sticker, score, activity: 'Puzzles', profile: updated });
      } else {
        navigation.replace('Reward', { stars: 1, sticker, score, activity: 'Puzzles', profile });
      }
    }
  };

  const renderRound = () => {
    switch (round.type) {
      case 'memory':
        return <MemoryGame round={round} onComplete={handleSubComplete} />;
      case 'riddle':
        return <RiddleGame round={round} onComplete={handleSubComplete} />;
      case 'spotDiff':
        return <SpotDiffGame round={round} onComplete={handleSubComplete} />;
      case 'jigsaw':
        return <JigsawGame round={round} onComplete={handleSubComplete} />;
      case 'pattern':
        return <PatternGame round={round} onComplete={handleSubComplete} />;
      default:
        return null;
    }
  };

  return (
    <ActivityLayout
      title="Puzzles"
      questionIndex={rIndex}
      totalQuestions={rounds.length}
      onBack={() => navigation.goBack()}
    >
      {renderRound()}
      <FeedbackBanner message={feedback.message} type={feedback.type} />
      {roundDone && (
        <NextButton
          onPress={handleNext}
          label={rIndex < rounds.length - 1 ? 'Next Puzzle ➡️' : 'Finish 🎉'}
        />
      )}
    </ActivityLayout>
  );
}

const styles = StyleSheet.create({
  subTitle: { ...typography.h3, color: colors.white, textAlign: 'center', marginBottom: spacing.sm },
  completedText: { ...typography.bodyLarge, color: colors.gold, textAlign: 'center', marginTop: spacing.sm, fontWeight: '700' },

  // Memory
  memWrap: { width: '100%', alignItems: 'center' },
  memGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.sm, marginVertical: spacing.md },
  memCard: {
    width: 70, height: 70, borderRadius: radius.lg, backgroundColor: colors.white,
    alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.cardBorder, ...shadows.md,
  },
  memCardMatched: { backgroundColor: colors.success },
  memEmoji: { fontSize: 30 },

  // Riddle
  riddleWrap: { width: '100%', alignItems: 'center' },
  riddleBox: {
    backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: radius.lg,
    padding: spacing.md, marginBottom: spacing.md, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
  },
  riddleText: { ...typography.bodyLarge, color: colors.white, textAlign: 'center', fontStyle: 'italic' },
  choiceGrid2: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.sm },
  riddleChoice: {
    width: '44%', borderRadius: radius.lg, padding: spacing.md,
    alignItems: 'center', borderWidth: 2, borderColor: colors.cardBorder, ...shadows.md,
  },
  riddleChoiceEmoji: { fontSize: 32, marginBottom: spacing.xs },
  riddleChoiceLabel: { ...typography.label, color: colors.text, textAlign: 'center', fontWeight: '700' },

  // Spot the diff
  spotWrap: { width: '100%', alignItems: 'center' },
  spotHint: { ...typography.label, color: colors.gold, marginBottom: spacing.md, textAlign: 'center' },
  spotRow: { flexDirection: 'row', gap: spacing.sm, justifyContent: 'center', flexWrap: 'wrap' },
  sceneBox: {
    backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: radius.lg,
    padding: spacing.sm, alignItems: 'center', minWidth: 140,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)',
  },
  sceneTitle: { ...typography.caption, color: colors.gold, marginBottom: spacing.xs, fontWeight: '700' },
  sceneItem: { fontSize: 28, marginVertical: 2 },
  sceneItemCorrect: { backgroundColor: colors.success, borderRadius: 4 },
  sceneItemWrong: { backgroundColor: colors.danger, borderRadius: 4 },

  // Jigsaw
  jigsawWrap: { width: '100%', alignItems: 'center' },
  jigsawHint: { ...typography.label, color: 'rgba(255,255,255,0.7)', marginBottom: spacing.sm },
  pieceRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.sm, marginBottom: spacing.md },
  jigsawPiece: {
    backgroundColor: colors.white, borderRadius: radius.md, padding: spacing.sm,
    alignItems: 'center', minWidth: 70, borderWidth: 2, borderColor: colors.cardBorder, ...shadows.md,
  },
  jigsawPieceSelected: { borderColor: colors.gold, backgroundColor: colors.goldLight },
  slotRow: { flexDirection: 'row', gap: spacing.sm, justifyContent: 'center' },
  jigsawSlot: {
    width: 70, height: 80, borderRadius: radius.md, borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.3)', borderStyle: 'dashed',
    alignItems: 'center', justifyContent: 'center',
  },
  jigsawSlotFilled: { backgroundColor: colors.white, borderStyle: 'solid', borderColor: colors.cardBorder },
  jigsawEmoji: { fontSize: 28 },
  jigsawLabel: { fontSize: 11, color: colors.text, fontWeight: '700', textAlign: 'center' },
  slotNum: { fontSize: 22, color: 'rgba(255,255,255,0.4)', fontWeight: '900' },

  // Pattern
  patternWrap: { width: '100%', alignItems: 'center' },
  patternSeq: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.xs, marginVertical: spacing.md },
  patternItem: { fontSize: 36 },
  patternChoices: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.sm, marginTop: spacing.sm },
  patternChoice: {
    width: 72, height: 72, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: colors.cardBorder, ...shadows.md,
  },
  patternChoiceEmoji: { fontSize: 36 },
});
