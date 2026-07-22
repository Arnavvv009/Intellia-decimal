import { writeFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import dotenv from 'dotenv';
import slugify from 'slugify';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { questionBank } from '../src/data/questionBank.js';
import { SAMPLE_DECIMALS, formatDecimal } from '../src/data/decimalData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: '.env.local' });

const VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2';
const MODEL_ID = 'eleven_multilingual_v2';

const voiceSettings = {
  celebration: { stability: 0.12, similarity_boost: 0.45, style: 0.75, use_speaker_boost: true },
  encouragement: { stability: 0.16, similarity_boost: 0.50, style: 0.65, use_speaker_boost: true },
  question: { stability: 0.20, similarity_boost: 0.55, style: 0.55, use_speaker_boost: true },
  emphasis: { stability: 0.16, similarity_boost: 0.50, style: 0.60, use_speaker_boost: true },
  thinking: { stability: 0.24, similarity_boost: 0.60, style: 0.35, use_speaker_boost: true },
  statement: { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
  instruction: { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true }
};

// ---- Static UI narration (Wonder / Story / Simulate / Play / Reflect chrome) ----
const uiPhrases = [
  // Wonder Phase
  { text: "A runner finishes a race in 12.345 seconds. What does each digit after the decimal point actually mean?", style: 'question' },
  { text: "3 tenths, 4 hundredths, and 5 thousandths of a second! Let's explore how decimal place value works in the story.", style: 'celebration' },

  // Story Phase Slides (paragraph text only, matches on-screen body copy)
  { text: "Dot the Robot lives in Decimal District, where every building shrinks as you cross the decimal point! Let's find out how digits after the point build tiny values together.", style: 'statement' },
  { text: "4.235 has 4 ones, 2 tenths, 3 hundredths, and 5 thousandths. Just like whole numbers, each digit's position tells us its value — that's why we say four point two three five!", style: 'statement' },
  { text: "6.090 is written in words as six point zero nine, or six and nine hundredths. We can also break it into expanded form: 6 + 0.09.", style: 'statement' },
  { text: "To compare 4.235 and 4.253, the ones and tenths match, so we look at the hundredths. 4.253 has more hundredths, so 4.235 is less than 4.253!", style: 'statement' },

  // Simulate Phase Stations
  { text: "Welcome to the Decimal Builder! Drag the place value blocks to spin them, and toggle highlights to see their value and grouping.", style: 'instruction' },
  { text: "In the Decimal Place Value Counter, let's count the digits. Tap on the block or use the number pad to fill in the grid.", style: 'instruction' },
  { text: "Let's match decimals with their number words. Match the cards on the left with the correct words on the right.", style: 'instruction' },
  { text: "Welcome to the Compare and Order Sandbox! Tell me which sign is correct, then click watch it to see them on the number line!", style: 'instruction' },

  // Simulate Station A: place-value block names
  { text: "Thousandths", style: 'statement' },
  { text: "Hundredths", style: 'statement' },
  { text: "Tenths", style: 'statement' },
  { text: "Ones", style: 'statement' },

  // Play Phase praises / feedback
  { text: "Excellent!", style: 'celebration' },
  { text: "Well done!", style: 'celebration' },
  { text: "Brilliant!", style: 'celebration' },
  { text: "You got it!", style: 'celebration' },
  { text: "Super smart!", style: 'celebration' },
  { text: "Not quite! Look at the hints and try again.", style: 'encouragement' },
  { text: "Oh no! You have run out of hearts. Let's retry this world.", style: 'statement' },

  // Reflect Phase
  { text: "Wonderful work today! Let's look back at everything you've learned about decimal place value.", style: 'thinking' },
  { text: "What is one decimal you saw today, and how do you say it out loud?", style: 'question' },
  { text: "How do the ones, tenths, hundredths, and thousandths places help us read decimals?", style: 'question' },
  { text: "Which was trickier for you — reading a decimal in words, or writing a decimal from words? Why?", style: 'question' }
];

// ---- Practice-decimal names spoken when selected in Simulate Station B ----
const decimalNamePhrases = SAMPLE_DECIMALS.map(d => ({ text: formatDecimal(d.value), style: 'statement' }));

// ---- Question Bank narration: question text + both hints (paragraph/question content only) ----
const questionPhrases = questionBank.flatMap(q => ([
  { text: q.questionText, style: 'question' },
  { text: q.hint1, style: 'thinking' },
  { text: q.hint2, style: 'thinking' },
]));

const phrases = [...uiPhrases, ...decimalNamePhrases, ...questionPhrases];

const API_KEY = process.env.VITE_ELEVENLABS_API_KEY;
const AUDIO_DIR = join(__dirname, '..', 'public', 'assets', 'audio');
const AUDIO_MAP_PATH = join(__dirname, '..', 'src', 'utils', 'audioMap.js');

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function generateAudio() {
  if (!API_KEY) {
    console.error('Error: VITE_ELEVENLABS_API_KEY not found in .env.local');
    process.exit(1);
  }

  if (!existsSync(AUDIO_DIR)) {
    await mkdir(AUDIO_DIR, { recursive: true });
  }

  const audioMap = {};

  for (let i = 0; i < phrases.length; i++) {
    const { text, style } = phrases[i];
    const settings = voiceSettings[style] || voiceSettings.statement;
    const slug = slugify(text.toLowerCase(), { replacement: '_', lower: true, strict: true });
    const filename = `${slug}_${i}.mp3`;
    const filePath = join(AUDIO_DIR, filename);

    try {
      console.log(`Generating ${i + 1}/${phrases.length}: "${text}" (${style})...`);

      const response = await fetch(
        `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'xi-api-key': API_KEY
          },
          body: JSON.stringify({
              text,
              model_id: MODEL_ID,
              voice_settings: settings
            })
        }
      );

      if (!response.ok) {
        throw new Error(`API request failed: ${response.status} ${response.statusText}`);
      }

      const buffer = await response.arrayBuffer();
      await writeFile(filePath, Buffer.from(buffer));
      audioMap[text] = `/assets/audio/${filename}`;
      console.log(`Saved to ${filePath}`);

      await sleep(500);
    } catch (err) {
      console.error(`Error generating "${text}":`, err);
    }
  }

  const audioMapContent = `export const audioMap = ${JSON.stringify(audioMap, null, 2)};`;
  await writeFile(AUDIO_MAP_PATH, audioMapContent);
  console.log('audioMap.js generated successfully!');
  console.log('Done!');
}

generateAudio().catch(console.error);
