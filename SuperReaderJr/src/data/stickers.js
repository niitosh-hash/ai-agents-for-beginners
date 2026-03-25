export const STICKERS = [
  { id: 'sticker_1', emoji: '🌟', label: 'Super Star' },
  { id: 'sticker_2', emoji: '🏆', label: 'Champion' },
  { id: 'sticker_3', emoji: '🦸', label: 'Hero' },
  { id: 'sticker_4', emoji: '🐉', label: 'Dragon' },
  { id: 'sticker_5', emoji: '🚀', label: 'Rocket Kid' },
  { id: 'sticker_6', emoji: '🌈', label: 'Rainbow' },
  { id: 'sticker_7', emoji: '💎', label: 'Diamond' },
  { id: 'sticker_8', emoji: '🎉', label: 'Party' },
  { id: 'sticker_9', emoji: '🔥', label: 'On Fire' },
  { id: 'sticker_10', emoji: '⚡', label: 'Lightning' },
  { id: 'sticker_11', emoji: '🌙', label: 'Moon Child' },
  { id: 'sticker_12', emoji: '🦕', label: 'Dino Friend' },
];

export function getNextSticker(earnedStickers) {
  const earned = new Set(earnedStickers);
  return STICKERS.find((s) => !earned.has(s.id)) || STICKERS[Math.floor(Math.random() * STICKERS.length)];
}
