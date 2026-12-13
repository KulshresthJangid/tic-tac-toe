// Tools that are running on my own server. Only things I checked are live go here.
// Last checked 2026-12-09 with a plain HTTP request to each address.
// Add a tool here and it appears on /tools, gets its own /tools/<id> page, the category
// counts, the search and the sitemap. Facts below come from each tool's README or case study.

export type ToolCategory = 'Developer' | 'Productivity' | 'AI'

export interface Tool {
  id: string
  name: string
  /** One sentence for the card. */
  description: string
  category: ToolCategory
  tags: string[]
  icon: 'mic' | 'timer' | 'radar' | 'webhook'
  /** The running app. Absent when the tool has no public page of its own. */
  openHref?: string
  /** Short label for who can use it. */
  access: string
  github?: string
  /** Case study under /projects, when one exists. */
  caseStudy?: string
  // Page for the tool (/tools/<id>)
  seoTitle: string
  seoDesc: string
  h1: string
  /** Intro paragraph. */
  intro: string
  what: string[]
  how: string[]
  stack: string[]
  /** Honest notes: who can use it, what it does not do. */
  goodToKnow: string[]
  datePublished: string
  dateModified: string
}

export const TOOL_CATEGORIES: ToolCategory[] = ['Developer', 'Productivity', 'AI']

export const tools: Tool[] = [
  {
    id: 'hinglish-transcriptor',
    name: 'Hinglish Transcriptor',
    description: 'Turn an audio or video file into Hinglish text. It runs Whisper on my own server and does not keep the audio.',
    category: 'AI',
    tags: ['AI', 'Productivity'],
    icon: 'mic',
    openHref: '/productivity/transcriptor/',
    access: 'Free sign-up',
    seoTitle: 'Hinglish Transcriptor: Audio to Hinglish Text',
    seoDesc: 'A self-hosted tool that turns audio and video into Hinglish text with Whisper. Any format, any length, and the audio is not stored.',
    h1: 'Hinglish Transcriptor: turn audio and video into Hinglish text',
    intro:
      'Hinglish is Hindi written in Roman letters, with English words left as English. Many transcription tools either translate everything into English or write Hindi in Devanagari. This tool writes what was said the way people type it in chat. It runs on my own server, so there is no per-minute fee and no third-party API.',
    what: [
      'Reads any file ffmpeg can read: mp3, wav, m4a, ogg, opus, flac, mp4, mkv, mov, webm, amr and more.',
      'Handles recordings of any length. A multi-hour file works.',
      'Streams the text to the page while it is still being transcribed, so you do not wait for the whole file.',
      'Keeps each user\'s transcripts under their own account.',
    ],
    how: [
      'The file is decoded and split at natural pauses into parts of about 10 minutes. Parts are transcribed one at a time, which keeps memory use roughly constant on a long recording.',
      'Transcription uses faster-whisper, an open-source Whisper implementation, running locally with no API keys.',
      'A background worker does the transcription, and the page receives the text over a live connection.',
      'Login is an httpOnly JWT cookie. Passwords are stored as bcrypt hashes.',
    ],
    stack: ['FastAPI', 'faster-whisper', 'ffmpeg', 'MongoDB', 'Docker', 'JWT'],
    goodToKnow: [
      'You need a free account. Sign up on the tool\'s page.',
      'The audio is never stored. Uploads and temporary files live in a per-request folder that is deleted when the request ends. Only the transcript text and your account are saved.',
      'Accuracy depends on the audio and on the Whisper model the server runs. Check names and numbers before you rely on a transcript.',
    ],
    datePublished: '2026-12-09',
    dateModified: '2026-12-09',
  },
  {
    id: 'session-logger',
    name: 'Session Logger',
    description: 'One-click time tracking with billing snapshots and a CSV export you can drop into an invoice.',
    category: 'Productivity',
    tags: ['Productivity', 'Billing'],
    icon: 'timer',
    openHref: '/session-logger/',
    access: 'Login',
    github: 'https://github.com/KulshresthJangid/session-logger',
    caseStudy: 'session-logger',
    seoTitle: 'Session Logger: Self-Hosted Billable Time Tracker',
    seoDesc: 'A self-hosted time tracker with one-click sessions, billing snapshots that freeze the rate, monthly reports and CSV export for invoices.',
    h1: 'Session Logger: a self-hosted time tracker for billable hours',
    intro:
      'Tracking billable or study hours usually means a stopwatch, a notes app and a spreadsheet. Session Logger replaces all three with one small web app that runs on my own server, with no external service behind it.',
    what: [
      'Start and stop a session in one click, with a live timer that reads the real start time, so a page refresh never resets the clock.',
      'Keep a client list with an hourly or fixed rate, an optional monthly budget, tags and notes.',
      'See monthly billing by client and export it as CSV for an invoice template or an accountant.',
      'Browse the full session history and filter it by client, status and date.',
    ],
    how: [
      'The rate is copied into the session when it starts. Changing a client\'s rate later never changes an old invoice.',
      'The API refuses a second active session for the same client with a 409 error.',
      'Duration and cost are computed on the server when a session closes.',
      'React and TypeScript on the front end, Node.js and Express behind it, PostgreSQL through Prisma, and Zod validation on every request.',
    ],
    stack: ['React', 'TypeScript', 'Node.js', 'Express', 'Prisma', 'PostgreSQL', 'Docker', 'Nginx'],
    goodToKnow: [
      'It needs a login. It is a personal tool and the sign-in screen is the first thing you see.',
      'It is self-hosted. The code is on GitHub if you want to run your own copy.',
    ],
    datePublished: '2026-12-09',
    dateModified: '2026-12-09',
  },
  {
    id: 'leadgen-pro',
    name: 'LeadGen Pro',
    description: 'A self-hosted B2B lead finder. A local Mistral 7B model scores each lead and drafts the outreach.',
    category: 'AI',
    tags: ['AI', 'Sales'],
    icon: 'radar',
    openHref: '/drip/',
    access: 'Login',
    caseStudy: 'leadgen-pro',
    seoTitle: 'LeadGen Pro: Self-Hosted AI Lead Generation Tool',
    seoDesc: 'A self-hosted B2B lead finder. It scrapes public sources, removes duplicates and scores leads with a local Mistral 7B model.',
    h1: 'LeadGen Pro: a self-hosted lead finder that scores leads with a local AI',
    intro:
      'LeadGen Pro finds B2B leads from public sources, removes duplicates, then has a language model that runs on my own GPU decide how good each lead looks and draft a first message. Because the model is local, there is no per-lead AI bill.',
    what: [
      'Collects leads from GitHub, GitLab, the Hacker News "Who wants to be hired" threads, Google Custom Search and custom URLs, using more than 80 built-in query templates.',
      'Removes duplicates by email fingerprint and by fuzzy match on name and domain.',
      'Scores each lead as hot, warm or cold with a confidence from 0 to 100, then writes outreach copy that refers to the lead\'s role and company.',
      'Shows leads on a live dashboard you can filter by quality, source, status, date and location, and exports them as CSV.',
    ],
    how: [
      'Deduplication runs before the AI step, so GPU time is not spent on leads already seen.',
      'Enrichment is two passes with Mistral 7B through Ollama: first scoring, then outreach copy guided by the product description and ideal customer you set.',
      'A daily target mode keeps the pipeline running until the quota is reached, then pauses until midnight. An hourly sweep picks up leads the main run missed.',
      'Node.js and Express with a React dashboard, JWT auth and rate limiting on the API, behind Nginx, with PM2 keeping the process up.',
    ],
    stack: ['Node.js', 'Express', 'React', 'Socket.io', 'Ollama', 'Mistral 7B', 'PM2'],
    goodToKnow: [
      'It needs a login, so the page you reach from the button is a sign-in screen.',
      'It reads public sources and throttles requests per domain. Check the rules of each source, and the law where you work, before you contact anyone.',
    ],
    datePublished: '2026-12-09',
    dateModified: '2026-12-09',
  },
  {
    id: 'voice-cloner',
    name: 'Voice Cloner',
    description: 'Record your own voice once, type a script, and get a narration WAV in that voice. It runs on my own server and nothing goes to a third party.',
    category: 'AI',
    tags: ['AI', 'Audio'],
    icon: 'mic',
    openHref: '/voicecloner/',
    access: 'API key',
    github: 'https://github.com/KulshresthJangid/tool-voicecloner',
    seoTitle: 'Voice Cloner: Narration in Your Own Voice, Self-Hosted',
    seoDesc: 'A self-hosted tool that turns a script into narration in your own voice with the open-source Qwen3-TTS model. It runs on my server and nothing goes to a third party.',
    h1: 'Voice Cloner: narration in your own voice, generated on my own server',
    intro:
      'Narrating a video or a post by hand takes many takes and a quiet room. This tool takes a short recording of your own voice as a reference, then reads any script back in that voice. It runs on my own hardware with an open-source model, so there is no per-minute fee, and your recordings are not sent to a third-party service.',
    what: [
      'Records or imports a short natural-speech reference clip for each mood, such as calm, warm and tired. A mood you did not record borrows the nearest one.',
      'Turns a script into one narration file, with the pauses between lines kept short.',
      'Makes several takes of each script, transcribes each one, and picks the take that matches the script best. The other takes stay available to listen to.',
      'Saves a timing file with the start and end of every line, for captions.',
      'Offers a web page and an HTTP API. Each API key gets its own private voice.',
    ],
    how: [
      'The speech comes from Qwen3-TTS, an open-source model that copies a voice from a short reference clip. The mood comes from the reference clip, because the model takes no emotion setting.',
      'A speech-recognition model transcribes each take, and the text is compared with the script to score it.',
      'Before it runs, the tool checks the free memory on the machine and picks a model size that fits, rather than crashing.',
      'The server runs one job at a time and queues the rest, at the lowest priority with a memory cap, so it does not slow the other services on the same machine.',
    ],
    stack: ['Python', 'Qwen3-TTS', 'Whisper', 'ffmpeg', 'Nginx', 'systemd'],
    goodToKnow: [
      'You need an API key from me. Without one the page does not let you in.',
      'Use only your own voice, or a voice whose owner gave you permission. The tool asks you to confirm this the first time.',
      'Every file it writes carries "AI voice" in its metadata. Audio you publish should be labelled as AI-generated.',
      'It runs on the server CPU, with no GPU. My benchmark made 7.2 seconds of audio in 87 seconds, about 12 times slower than real time, so expect to wait. Loading the model takes about a minute and a quarter.',
      'A matching transcript checks the words, not how the voice sounds. Listen to each result before you use it.',
    ],
    datePublished: '2026-12-13',
    dateModified: '2026-12-13',
  },
  {
    id: 'webhook-proxy',
    name: 'Webhook Proxy',
    description: 'Catch Stripe, Meta and WhatsApp webhooks on a server and forward them to a local machine without opening a port.',
    category: 'Developer',
    tags: ['Developer', 'Webhooks'],
    icon: 'webhook',
    access: 'Case study',
    github: 'https://github.com/KulshresthJangid/webhook-proxy',
    caseStudy: 'webhook-proxy',
    seoTitle: 'Webhook Proxy: Test Stripe and WhatsApp Webhooks',
    seoDesc: 'A relay that receives Stripe, Meta and WhatsApp webhooks on a public endpoint, logs them and forwards them to a local machine.',
    h1: 'Webhook Proxy: test Stripe and WhatsApp webhooks without exposing your laptop',
    intro:
      'To test a payment or messaging integration you need a public address that the vendor can call. The usual answer is a tunnel to your own machine, which opens a path from the internet to your laptop. This relay takes the public address instead and forwards each event to your local target.',
    what: [
      'Receives webhook calls at one stable HTTPS address.',
      'Checks Stripe signatures and answers the Meta and WhatsApp verification challenge, so the vendor accepts the endpoint.',
      'Stores every request with its headers, body, forwarding result and latency.',
      'Replays any stored event to your local target with one click, so you do not have to trigger the event again at the vendor.',
    ],
    how: [
      'Stripe\'s signature header is checked with a timing-safe comparison. Meta\'s challenge is answered on the GET endpoint before any POST is accepted.',
      'Each event is saved to MongoDB first, then forwarded to the target registered for it.',
      'A React dashboard shows the live log and lets you filter by vendor, status and date.',
      'The admin API needs a JWT, and Nginx terminates TLS in front of the relay.',
    ],
    stack: ['Node.js', 'Express', 'React', 'MongoDB', 'Docker', 'Nginx'],
    goodToKnow: [
      'The dashboard is not open to the public. Read the case study for how it works and the source on GitHub to run your own.',
      'It does not replace a staging environment. It makes local webhook testing safer and repeatable.',
    ],
    datePublished: '2026-12-09',
    dateModified: '2026-12-09',
  },
]

export const toolById = (id: string | undefined) => tools.find((t) => t.id === id)
