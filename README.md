# ClinicFlow AI — AI Receptionist for Clinics

> Patients book appointments by chatting in natural language. Claude Opus 4.7 understands intent, checks the calendar, asks for missing info, and books — in any language. Real bookings, real reference numbers, real ops dashboard.

## Live demo experience

A two-column page:

- **Left:** a phone-frame WhatsApp-style chat. The "patient" types a message — *"Hi, I'd like to book a check-up next Tuesday morning"* — and the AI replies, finds available slots, asks for the patient's name, then confirms with a polished booking card.
- **Right:** a live AI activity panel. Every AI decision and tool call appears in real time — *"Tool call · check_availability"*, *"Found 4 slots"*, *"Tool call · book_appointment"*, *"Booking APP-XXXXX confirmed"*. Both audiences (the customer-facing and the technical-decision-maker) get satisfied at once.

## Features

- **Streaming AI chat** — replies appear word-by-word in WhatsApp-style bubbles
- **Structured tool use** — Claude calls real backend functions (`list_doctors_and_services`, `check_availability`, `book_appointment`)
- **Real bookings** — each appointment gets a unique reference number and persists in memory for the demo
- **Live activity panel** — every tool call, result, and decision is visible
- **Multilingual** — automatic language detection (English, Arabic both first-class)
- **Modern UI** — phone frame mockup, dark gradient backdrop, glassmorphism, smooth animations
- **Booking card** — when the AI confirms an appointment, a beautiful card renders inside the chat with date, doctor, patient, reference, fee
- **Quick prompts** — first-time visitors see suggested messages to try

## Stack

- Next.js 14 (App Router)
- TypeScript (strict)
- Tailwind CSS with custom dark/chat palette
- `@anthropic-ai/sdk` — Claude Opus 4.7 with tool use + prompt caching
- Streaming responses (NDJSON over `fetch` reader)
- Lucide icons

## Quick start (local)

```bash
cd clinicflow-ai
cp .env.example .env.local
# Edit .env.local and set ANTHROPIC_API_KEY

npm install
npm run dev
# Open http://localhost:3000
```

## Deploy to Vercel — 5 clicks

1. Push to a new GitHub repo (e.g. `webamz007/clinicflow-ai`):
   ```bash
   git init
   git add .
   git commit -m "ClinicFlow AI initial"
   git branch -M main
   git remote add origin https://github.com/webamz007/clinicflow-ai.git
   git push -u origin main
   ```
2. Go to [vercel.com/new](https://vercel.com/new) → **Import** the repo
3. Framework auto-detects **Next.js** — leave defaults
4. **Environment Variables** — add:
   - `ANTHROPIC_API_KEY` = `sk-ant-...`
   - `CLAUDE_MODEL` = `claude-opus-4-7` *(optional)*
5. Click **Deploy**. ~60 seconds later you have a public URL.

## How it adapts to any clinic / vertical

Edit `lib/clinic.ts` to change:
- Clinic name, hours, contact info
- Doctors (name, specialty, working hours, fees)

Edit `lib/tools.ts` to add new tools:
- `cancel_appointment`, `get_lab_results`, `prescription_refill`, etc.

The AI's system prompt is in `app/api/chat/route.ts` — adjust tone, language, escalation rules.

To support other channels:
- **WhatsApp Business** — add a webhook handler that forwards messages to `/api/chat`
- **Telegram** — same pattern with Telegram Bot API
- **SMS / Voice** — Twilio webhook → same chat logic

## Author

[Saif Ur Rehman](https://linkedin.com/in/miansaif) · miansaif395@gmail.com
