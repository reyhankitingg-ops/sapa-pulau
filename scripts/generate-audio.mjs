#!/usr/bin/env node
/**
 * Sapa Pulau — Zero-Dependency Batch Audio Generator CLI
 *
 * Generates offline-ready bilingual TTS voice clips (Gemini `gemini-3.8-flash-tts`,
 * female warm voice `Sulafat`, calm/bedtime `Vindemiatrix`) and Nusantara BGM tracks
 * (Lyria `lyria-4`) into `public/audio/{id,en,bgm}/`.
 *
 * Usage:
 *   node scripts/generate-audio.mjs --dry-run
 *   GEMINI_API_KEY=... node scripts/generate-audio.mjs
 *   GEMINI_API_KEY=... node scripts/generate-audio.mjs --only-bgm
 *   GEMINI_API_KEY=... node scripts/generate-audio.mjs --force --voice=Vindemiatrix
 */

import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_AUDIO_DIR = path.join(ROOT_DIR, 'public', 'audio');

const TTS_MODEL = 'gemini-3.8-flash-tts';
const BGM_MODEL = 'lyria-4';
const VALID_VOICES = new Set(['Sulafat', 'Vindemiatrix']);

const BGM_TRACKS = [
  {
    key: 'bgm_nusantara_calm',
    filename: 'nusantara-calm.mp3',
    model: BGM_MODEL,
    prompt:
      'Calm acoustic Nusantara children background music with gentle bamboo angklung, soft Sundanese suling flute, and warm kecapi harp plucking, slow 72 BPM, Montessori peaceful seamless loop, no percussion, no vocals',
  },
  {
    key: 'bgm_island_morning',
    filename: 'island-morning.mp3',
    model: BGM_MODEL,
    prompt:
      'Serene Indonesian island morning acoustic melody with soft sasando palm-leaf harp and gentle pentatonic gamelan chimes, warm wooden tone, 76 BPM, calm seamless loop, no vocals',
  },
  {
    key: 'bgm_bedtime_gamelan',
    filename: 'bedtime-gamelan.mp3',
    model: BGM_MODEL,
    prompt:
      'Soothing Nusantara bedtime lullaby featuring soft pentatonic gamelan metallophone and gentle tropical ocean breeze, 60 BPM, calm sleepy atmosphere, no vocals',
  },
];

const NUMBERS_0_TO_10 = [
  { key: 'number_0', text: { id: 'Nol!', en: 'Zero!' } },
  { key: 'number_1', text: { id: 'Satu!', en: 'One!' } },
  { key: 'number_2', text: { id: 'Dua!', en: 'Two!' } },
  { key: 'number_3', text: { id: 'Tiga!', en: 'Three!' } },
  { key: 'number_4', text: { id: 'Empat!', en: 'Four!' } },
  { key: 'number_5', text: { id: 'Lima!', en: 'Five!' } },
  { key: 'number_6', text: { id: 'Enam!', en: 'Six!' } },
  { key: 'number_7', text: { id: 'Tujuh!', en: 'Seven!' } },
  { key: 'number_8', text: { id: 'Delapan!', en: 'Eight!' } },
  { key: 'number_9', text: { id: 'Sembilan!', en: 'Nine!' } },
  { key: 'number_10', text: { id: 'Sepuluh!', en: 'Ten!' } },
];

const CORE_INSTRUCTIONS = [
  {
    key: 'instr_tap_greet',
    text: {
      id: 'Ketuk teman pulau untuk menyapa dan mendengar suaranya!',
      en: 'Tap our island friends to say hello and hear their sounds!',
    },
  },
  {
    key: 'instr_peek_a_boo',
    text: {
      id: 'Cilukba! Ketuk tempat bersembunyi untuk menemukan teman kita.',
      en: 'Peek-a-boo! Tap the hiding spot to find our friend.',
    },
  },
  {
    key: 'instr_color_bubbles',
    text: {
      id: 'Pecahkan gelembung warna yang sama dengan lembut!',
      en: 'Gently pop the bubbles that match this color!',
    },
  },
  {
    key: 'instr_feed_animal',
    text: {
      id: 'Berikan buah yang pas untuk teman satwa kita, ya!',
      en: 'Feed our animal friend the right number of fruits!',
    },
  },
  {
    key: 'instr_wooden_shapes',
    text: {
      id: 'Pasangkan kepingan kayu ke tempat bentuknya.',
      en: 'Place each wooden piece into its matching shape.',
    },
  },
  {
    key: 'instr_angklung_rhythm',
    text: {
      id: 'Dengarkan nada angklung lalu ulangi pelan-pelan.',
      en: 'Listen to the angklung melody and gently play it back.',
    },
  },
  {
    key: 'instr_sand_tracing',
    text: {
      id: 'Ikuti garis lembut di pasir pantai dengan jarimu.',
      en: 'Trace the gentle path in the beach sand with your finger.',
    },
  },
  {
    key: 'instr_fruit_balance',
    text: {
      id: 'Tambahkan buah sampai timbangan bambunya seimbang!',
      en: 'Add fruits until the bamboo scale balances evenly!',
    },
  },
  {
    key: 'instr_pattern_train',
    text: {
      id: 'Lengkapi pola motif batik dan gerbong kereta ini.',
      en: 'Complete the batik pattern on the train cars.',
    },
  },
  {
    key: 'instr_warung_money',
    text: {
      id: 'Pilih uang rupiah yang pas untuk belanja di warung.',
      en: 'Pick the right rupiah coins and notes for the market stall.',
    },
  },
  {
    key: 'instr_clock_sky',
    text: {
      id: 'Cocokkan jam dan suasana langit Nusantara.',
      en: 'Match the clock time with the Nusantara sky.',
    },
  },
  {
    key: 'instr_story_builder',
    text: {
      id: 'Susun kata menjadi kalimat cerita pulau yang indah.',
      en: 'Arrange the words to build a warm island story sentence.',
    },
  },
  {
    key: 'instr_fraction_martabak',
    text: {
      id: 'Bagikan potongan martabak sesuai pecahan yang diminta.',
      en: 'Serve the martabak slices matching the fraction.',
    },
  },
  {
    key: 'instr_island_expedition',
    text: {
      id: 'Jawab teka-teki penjelajahan pulau Nusantara ini!',
      en: 'Solve this Nusantara island expedition puzzle!',
    },
  },
  {
    key: 'instr_coding_maze',
    text: {
      id: 'Susun arah layar perahu Pinisi menuju pelabuhan pulau.',
      en: 'Plan the Pinisi boat route to reach the island harbor.',
    },
  },
];

const GENTLE_PRAISE = [
  {
    key: 'praise_hebat',
    text: { id: 'Hebat sekali! Kamu luar biasa!', en: 'Wonderful job! You did great!' },
  },
  {
    key: 'praise_bagus',
    text: { id: 'Bagus sekali! Pelan-pelan dan tepat!', en: 'Lovely work! Calm and steady!' },
  },
  {
    key: 'praise_pintar',
    text: { id: 'Wah, pintar sekali! Ayo lanjut berlayar!', en: 'So clever! Let us sail onward!' },
  },
  {
    key: 'praise_keren',
    text: {
      id: 'Keren! Stiker baru untuk buku Nusantara!',
      en: 'Awesome! A new sticker for your Nusantara book!',
    },
  },
  {
    key: 'nudge_coba_lagi',
    text: {
      id: 'Tidak apa-apa, yuk coba pelan-pelan lagi!',
      en: 'That is okay, let us gently try again!',
    },
  },
];

const BEDTIME_CUES = [
  {
    key: 'bedtime_rest',
    text: {
      id: 'Waktunya beristirahat sejenak, ya. Pulau-pulau Nusantara menunggu besok.',
      en: 'Time for a peaceful rest now. The Nusantara islands will be waiting tomorrow.',
    },
  },
  {
    key: 'bedtime_goodnight',
    text: {
      id: 'Selamat istirahat, penjelajah kecil. Mimpi indah di bawah bintang.',
      en: 'Goodnight, little explorer. Sweet dreams beneath the stars.',
    },
  },
  {
    key: 'bedtime_lullaby_intro',
    text: {
      id: 'Tarik napas pelan, dengarkan ombak tenang di pantai Nusantara.',
      en: 'Take a slow breath and listen to the calm waves on the island shore.',
    },
  },
];

function parseCliArgs(argv) {
  const opts = {
    dryRun: false,
    onlyBgm: false,
    force: false,
    voiceOverride: null,
  };

  for (const arg of argv) {
    if (arg === '--dry-run') {
      opts.dryRun = true;
    } else if (arg === '--only-bgm') {
      opts.onlyBgm = true;
    } else if (arg === '--force') {
      opts.force = true;
    } else if (arg.startsWith('--voice=')) {
      const voice = arg.slice('--voice='.length);
      if (!VALID_VOICES.has(voice)) {
        throw new Error(`Invalid --voice="${voice}". Expected Sulafat or Vindemiatrix.`);
      }
      opts.voiceOverride = voice;
    }
  }

  return opts;
}

async function extractRegionStickers() {
  const source = await fs.readFile(path.join(ROOT_DIR, 'src', 'data', 'regions.ts'), 'utf8');
  const entries = [];
  const regex =
    /stickerFact:\s*\{\s*id:\s*'([^']+)',\s*en:\s*'([^']+)',?\s*\},\s*stickerAudioKey:\s*'([^']+)'/gs;
  let match;
  while ((match = regex.exec(source)) !== null) {
    entries.push({
      key: match[3],
      text: { id: match[1], en: match[2] },
    });
  }
  return entries;
}

async function extractVocabularyAndLetters() {
  const source = await fs.readFile(path.join(ROOT_DIR, 'src', 'data', 'vocabulary.ts'), 'utf8');

  const vocab = [];
  const vocabRegex =
    /label:\s*\{\s*id:\s*'([^']+)',\s*en:\s*'([^']+)'\s*\},\s*soundCue:\s*\{\s*id:\s*'([^']+)',\s*en:\s*'([^']+)'\s*\},\s*audioKey:\s*'([^']+)'/gs;
  let match;
  while ((match = vocabRegex.exec(source)) !== null) {
    vocab.push({
      audioKey: match[5],
      label: { id: match[1], en: match[2] },
      soundCue: { id: match[3], en: match[4] },
    });
  }

  const letters = [];
  const letterRegex =
    /\{\s*char:\s*'([A-Z])',\s*word:\s*\{\s*id:\s*'([^']+)',\s*en:\s*'([^']+)'\s*\},\s*artKey:\s*'[^']+',\s*audioKey:\s*'([^']+)'\s*\}/g;
  while ((match = letterRegex.exec(source)) !== null) {
    letters.push({
      char: match[1],
      word: { id: match[2], en: match[3] },
      audioKey: match[4],
    });
  }

  return { vocab, letters };
}

async function buildManifest(voiceOverride) {
  const clips = [];
  const pushBilingual = (key, text, style, defaultVoice = 'Sulafat') => {
    const voice = voiceOverride ?? defaultVoice;
    clips.push({ key, lang: 'id', text: text.id, style, voice });
    clips.push({ key, lang: 'en', text: text.en, style, voice });
  };

  const regionStickers = await extractRegionStickers();
  for (const sticker of regionStickers) {
    pushBilingual(
      sticker.key,
      sticker.text,
      'Warm, gentle Indonesian storyteller voice for young children, calm clear pacing',
      'Sulafat'
    );
  }

  const { vocab, letters } = await extractVocabularyAndLetters();
  for (const item of vocab) {
    pushBilingual(
      item.audioKey,
      item.label,
      'Warm, friendly Montessori educator pronouncing a vocabulary word clearly for toddlers',
      'Sulafat'
    );
    pushBilingual(
      `${item.audioKey}_cue`,
      item.soundCue,
      'Playful, soft and warm vocal onomatopoeia cue for toddlers, never loud or harsh',
      'Sulafat'
    );
  }

  for (const letter of letters) {
    pushBilingual(
      letter.audioKey,
      {
        id: `${letter.char}, untuk ${letter.word.id}.`,
        en: `${letter.char}, for ${letter.word.en}.`,
      },
      'Clear, warm early-literacy phonics narrator for preschoolers',
      'Sulafat'
    );
  }

  for (const num of NUMBERS_0_TO_10) {
    pushBilingual(
      num.key,
      num.text,
      'Cheerful, gentle counting voice for young children, slow clear enunciation',
      'Sulafat'
    );
  }

  for (const instr of CORE_INSTRUCTIONS) {
    pushBilingual(
      instr.key,
      instr.text,
      'Calm, encouraging Montessori guide giving a short play instruction',
      'Sulafat'
    );
  }

  for (const praise of GENTLE_PRAISE) {
    pushBilingual(
      praise.key,
      praise.text,
      'Warm, affectionate celebration or gentle encouragement for children',
      'Sulafat'
    );
  }

  for (const bedtime of BEDTIME_CUES) {
    pushBilingual(
      bedtime.key,
      bedtime.text,
      'Hushed, soothing bedtime storyteller voice, slow and serene',
      'Vindemiatrix'
    );
  }

  return clips;
}

async function generateTtsClip(clip, apiKey) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${TTS_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const body = {
    contents: [
      {
        parts: [
          {
            text: `Speak in ${clip.lang === 'id' ? 'Indonesian (id-ID)' : 'English (en-US)'}. Style: ${clip.style}.\n\n${clip.text}`,
          },
        ],
      },
    ],
    generationConfig: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: {
            voiceName: clip.voice,
          },
        },
      },
    },
  };

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`TTS API error (${res.status}) for ${clip.lang}/${clip.key}: ${errText}`);
  }

  const json = await res.json();
  const inlineData = json?.candidates?.[0]?.content?.parts?.find((p) => p?.inlineData?.data)?.inlineData;
  if (!inlineData?.data) {
    throw new Error(`No audio data returned for ${clip.lang}/${clip.key}`);
  }
  return Buffer.from(inlineData.data, 'base64');
}

async function generateBgmTrack(track, apiKey) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${track.model}:predict?key=${encodeURIComponent(apiKey)}`;
  const body = {
    instances: [{ prompt: track.prompt }],
    parameters: { outputFormat: 'mp3' },
  };

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Lyria API error (${res.status}) for ${track.filename}: ${errText}`);
  }

  const json = await res.json();
  const b64 =
    json?.predictions?.[0]?.bytesBase64Encoded ??
    json?.candidates?.[0]?.content?.parts?.find((p) => p?.inlineData?.data)?.inlineData?.data;
  if (!b64) {
    throw new Error(`No audio bytes returned from ${track.model} for ${track.filename}`);
  }
  return Buffer.from(b64, 'base64');
}

async function main() {
  const opts = parseCliArgs(process.argv.slice(2));
  const clips = opts.onlyBgm ? [] : await buildManifest(opts.voiceOverride);

  const sulafatCount = clips.filter((c) => c.voice === 'Sulafat').length;
  const vindemiatrixCount = clips.filter((c) => c.voice === 'Vindemiatrix').length;

  console.log('Sapa Pulau Audio Generator');
  console.log(`  TTS Model : ${TTS_MODEL}`);
  console.log(`  BGM Model : ${BGM_MODEL}`);
  console.log(`  Output Dir: ${PUBLIC_AUDIO_DIR}`);
  console.log(
    `  TTS Clips : ${clips.length} (Sulafat: ${sulafatCount}, Vindemiatrix: ${vindemiatrixCount})`
  );
  console.log(`  BGM Tracks: ${BGM_TRACKS.length}`);

  if (opts.dryRun) {
    console.log('\n[DRY RUN] No API calls or file writes performed.');
    if (clips.length > 0) {
      console.log('Sample TTS targets:');
      for (const clip of clips.slice(0, 5)) {
        console.log(`  - public/audio/${clip.lang}/${clip.key}.mp3 [${clip.voice}]`);
      }
      const bedtimeSample = clips.find((c) => c.key.startsWith('bedtime_'));
      if (bedtimeSample) {
        console.log(
          `  - public/audio/${bedtimeSample.lang}/${bedtimeSample.key}.mp3 [${bedtimeSample.voice}]`
        );
      }
    }
    console.log('BGM targets:');
    for (const track of BGM_TRACKS) {
      console.log(`  - public/audio/bgm/${track.filename} [${track.model}]`);
    }
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error('Error: GEMINI_API_KEY environment variable is required (or pass --dry-run).');
    process.exitCode = 1;
    return;
  }

  await fs.mkdir(path.join(PUBLIC_AUDIO_DIR, 'id'), { recursive: true });
  await fs.mkdir(path.join(PUBLIC_AUDIO_DIR, 'en'), { recursive: true });
  await fs.mkdir(path.join(PUBLIC_AUDIO_DIR, 'bgm'), { recursive: true });

  let generatedCount = 0;
  let skippedCount = 0;

  for (const clip of clips) {
    const outPath = path.join(PUBLIC_AUDIO_DIR, clip.lang, `${clip.key}.mp3`);
    if (!opts.force && existsSync(outPath)) {
      skippedCount += 1;
      continue;
    }
    const audioBuf = await generateTtsClip(clip, apiKey);
    await fs.writeFile(outPath, audioBuf);
    generatedCount += 1;
    console.log(`Generated ${clip.lang}/${clip.key}.mp3 (${clip.voice})`);
  }

  for (const track of BGM_TRACKS) {
    const outPath = path.join(PUBLIC_AUDIO_DIR, 'bgm', track.filename);
    if (!opts.force && existsSync(outPath)) {
      skippedCount += 1;
      continue;
    }
    const audioBuf = await generateBgmTrack(track, apiKey);
    await fs.writeFile(outPath, audioBuf);
    generatedCount += 1;
    console.log(`Generated bgm/${track.filename} (${track.model})`);
  }

  console.log(`\nDone. Generated: ${generatedCount}, Skipped: ${skippedCount}`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exitCode = 1;
});
