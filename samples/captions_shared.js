// Shared word-synced captions for the first 11.5s of public/04_airport_en/voice.wav
export const VOICE_DURATION = 11.5;

// Single-chunk / punchy captions for cop-adam, roblox, minecraft styles
export const CAPTIONS = [
  { start: 0.00, end: 0.56, text: 'One man' },
  { start: 0.56, end: 1.10, text: 'bought a' },
  { start: 1.10, end: 2.06, text: 'single first-class', highlight: true },
  { start: 2.06, end: 2.76, text: 'plane ticket' },
  { start: 2.76, end: 3.76, text: 'and ate FREE', highlight: true },
  { start: 3.76, end: 4.78, text: 'five-star meals' },
  { start: 4.78, end: 5.76, text: 'for an entire' },
  { start: 5.76, end: 6.34, text: 'YEAR!', highlight: true },
  { start: 6.34, end: 7.38, text: 'without ever' },
  { start: 7.38, end: 7.96, text: 'boarding a' },
  { start: 7.96, end: 8.75, text: 'single flight.', highlight: true },
  { start: 9.16, end: 9.84, text: 'This actually' },
  { start: 9.84, end: 10.48, text: 'happened in' },
  { start: 10.48, end: 11.20, text: '2014!', highlight: true },
];

// Progressive multi-word captions for tarih (2.5D historical) style
export const TARIH_CAPTIONS = [
  {
    start: 0.00,
    end: 2.76,
    words: [
      { text: 'ONE', start: 0.00, end: 0.28 },
      { text: 'MAN', start: 0.28, end: 0.56 },
      { text: 'BOUGHT', start: 0.56, end: 0.80 },
      { text: 'A', start: 0.80, end: 1.10 },
      { text: 'FIRST-CLASS', start: 1.10, end: 2.06, highlight: true },
      { text: 'TICKET', start: 2.06, end: 2.76, highlight: true },
    ],
  },
  {
    start: 2.76,
    end: 6.34,
    words: [
      { text: 'ATE', start: 2.76, end: 3.36 },
      { text: 'FREE', start: 3.36, end: 3.76, highlight: true },
      { text: 'FIVE-STAR', start: 3.76, end: 4.42, highlight: true },
      { text: 'MEALS', start: 4.42, end: 4.78 },
      { text: 'FOR', start: 4.78, end: 5.28 },
      { text: 'A', start: 5.28, end: 5.76 },
      { text: 'YEAR!', start: 5.76, end: 6.34, highlight: true },
    ],
  },
  {
    start: 6.34,
    end: 8.80,
    words: [
      { text: 'WITHOUT', start: 6.34, end: 6.94 },
      { text: 'EVER', start: 6.94, end: 7.38 },
      { text: 'BOARDING', start: 7.38, end: 7.96, highlight: true },
      { text: 'ONE', start: 7.96, end: 8.30 },
      { text: 'FLIGHT.', start: 8.30, end: 8.80, highlight: true },
    ],
  },
  {
    start: 9.16,
    end: 11.20,
    words: [
      { text: 'THIS', start: 9.16, end: 9.32 },
      { text: 'ACTUALLY', start: 9.32, end: 9.84 },
      { text: 'HAPPENED', start: 9.84, end: 10.22 },
      { text: 'IN', start: 10.22, end: 10.48 },
      { text: '2014!', start: 10.48, end: 11.20, highlight: true },
    ],
  },
];
