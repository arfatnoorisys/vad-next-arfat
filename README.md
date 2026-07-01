# AI Voice Keyword Extractor

A production-quality browser demo that detects voice activity, records speech chunks, transcribes them with Groq Whisper, extracts keywords with a Groq LLM, and speaks the results with browser text-to-speech.

## Features

- Manual browser-side Voice Activity Detection (VAD) using Web Audio API
- Records only non-silent speech segments via MediaRecorder
- Configurable RMS threshold and ~800ms silence cutoff
- Live canvas waveform visualizer
- Groq Whisper transcription + LLM keyword extraction
- Animated keyword chips with category-aware icons
- Progress timeline for each processing stage
- Text-to-speech playback of extracted keywords
- Accessible UI with keyboard focus, ARIA labels, and toast errors

## Tech Stack

- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS v4
- shadcn/ui
- Lucide React
- Framer Motion
- Zod
- Sonner
- Groq SDK
- Web Audio API
- MediaRecorder API

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Copy the example env file and add your Groq API key:

```bash
cp .env.example .env.local
```

Set:

```env
GROQ_API_KEY=your_groq_api_key_here
```

Get a key at [https://console.groq.com](https://console.groq.com).

### 3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 4. Build for production

```bash
npm run build
npm start
```

## How It Works

1. Click the microphone button to request mic permission and start listening.
2. `VoiceActivityDetector` monitors RMS amplitude from an `AnalyserNode`.
3. When volume exceeds the threshold, `AudioRecorder` starts capturing audio.
4. After ~800ms of silence, recording stops and the blob uploads to `/api/audio/analyze`.
5. The API transcribes audio with Groq Whisper and extracts up to 8 keywords with a Groq LLM.
6. The UI reveals the transcript and animated keyword chips.
7. Browser `SpeechSynthesis` reads the keywords aloud.

## Project Structure

```text
src/
  app/
    api/audio/analyze/route.ts
    globals.css
    layout.tsx
    page.tsx
  actions/
    analyzeAudio.ts
  components/
    AudioVisualizer.tsx
    KeywordChip.tsx
    MicButton.tsx
    StatusIndicator.tsx
    Timeline.tsx
    TranscriptCard.tsx
    VoiceKeywordExtractor.tsx
    ui/
  features/
    audio/
      AudioRecorder.ts
      VoiceActivityDetector.ts
      speech.ts
  hooks/
    useRecorder.ts
    useSpeech.ts
  lib/
    utils.ts
  schemas/
    analysis.ts
    keywords.ts
  services/
    groq.ts
    keyword.ts
  types/
    analysis.ts
    audio.ts
  utils/
    audio.ts
```

## API

### `POST /api/audio/analyze`

**Request:** `multipart/form-data` with an `audio` file field.

**Response:**

```json
{
  "transcript": "I need to see a doctor about my insurance appointment.",
  "keywords": ["doctor", "insurance", "appointment"]
}
```

## Notes

- Microphone access requires HTTPS or `localhost`.
- Speech synthesis support varies by browser and OS voice packs.
- Adjust the sensitivity slider if your environment is noisy or very quiet.

## License

MIT
