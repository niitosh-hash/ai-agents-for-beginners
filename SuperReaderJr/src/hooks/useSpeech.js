import { useCallback, useRef } from 'react';
import * as Speech from 'expo-speech';

export function useSpeech() {
  const isSpeaking = useRef(false);

  const speak = useCallback((text, options = {}) => {
    Speech.stop();
    isSpeaking.current = true;

    Speech.speak(text, {
      pitch: options.pitch ?? 1.0,
      rate: options.rate ?? 0.85,
      language: 'en-US',
      onDone: () => { isSpeaking.current = false; },
      onError: () => { isSpeaking.current = false; },
      ...options,
    });
  }, []);

  const speakInstruction = useCallback((text) => {
    speak(text, { pitch: 1.0, rate: 0.85 });
  }, [speak]);

  const speakPraise = useCallback((text) => {
    speak(text, { pitch: 1.1, rate: 0.9 });
  }, [speak]);

  const speakEncourage = useCallback((text) => {
    speak(text, { pitch: 1.05, rate: 0.85 });
  }, [speak]);

  const stop = useCallback(() => {
    Speech.stop();
    isSpeaking.current = false;
  }, []);

  return { speak, speakInstruction, speakPraise, speakEncourage, stop };
}

// Praise messages pool
export const PRAISE = [
  'Great job! You got it right!',
  'Amazing work! You are so smart!',
  'Wonderful! Keep it up, superstar!',
  'You did it! That is fantastic!',
  'Brilliant! You are on fire today!',
];

export const ENCOURAGE = [
  'Nice try! Let\'s look carefully and try again.',
  'Good effort! You can do it, keep trying!',
  'Almost there! Give it another go.',
  'Don\'t give up! You are learning so well.',
];

export function randomPraise() {
  return PRAISE[Math.floor(Math.random() * PRAISE.length)];
}

export function randomEncourage() {
  return ENCOURAGE[Math.floor(Math.random() * ENCOURAGE.length)];
}
