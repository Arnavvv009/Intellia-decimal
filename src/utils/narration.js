import { say, ask, cheer, emphasize, think, celebrate, instruct } from './audio.js';

export function wonderNarration() {
  return [
    ask("A runner finishes a race in 12.345 seconds. What does each digit after the decimal point actually mean?")
  ];
}

export function storySlideNarration(slideIndex) {
  const texts = [
    "Dot the Robot lives in Decimal District, where every building shrinks as you cross the decimal point! Let's find out how digits after the point build tiny values together.",
    "4.235 has 4 ones, 2 tenths, 3 hundredths, and 5 thousandths. Just like whole numbers, each digit's position tells us its value — that's why we say four point two three five!",
    "6.090 is written in words as six point zero nine, or six and nine hundredths. We can also break it into expanded form: 6 + 0.09.",
    "To compare 4.235 and 4.253, the ones and tenths match, so we look at the hundredths. 4.253 has more hundredths, so 4.235 is less than 4.253!"
  ];
  return [say(texts[slideIndex] || "")];
}

export function simulateStationNarration(stationIndex) {
  const texts = [
    "Welcome to the Decimal Builder! Drag the place value blocks to spin them, and toggle highlights to see their value and grouping.",
    "In the Decimal Place Value Counter, let's count the digits. Tap on the block or use the number pad to fill in the grid.",
    "Let's match decimals with their number words. Match the cards on the left with the correct words on the right.",
    "Welcome to the Compare and Order Sandbox! Tell me which sign is correct, then click watch it to see them on the number line!"
  ];
  return [instruct(texts[stationIndex] || "")];
}

export function praiseNarration() {
  const phrases = [
    "Excellent!",
    "Well done!",
    "Brilliant!",
    "You got it!",
    "Super smart!"
  ];
  const random = phrases[Math.floor(Math.random() * phrases.length)];
  return [celebrate(random)];
}

export function reflectPromptNarration(promptText) {
  return [say("Time to reflect."), ask(promptText)];
}
