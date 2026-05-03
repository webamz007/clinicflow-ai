import Anthropic from '@anthropic-ai/sdk';
import { getAnthropic, MODEL } from '@/lib/anthropic';
import { TOOLS, executeTool } from '@/lib/tools';
import { CLINIC } from '@/lib/clinic';
import type { StreamEvent } from '@/lib/types';

export const runtime = 'nodejs';
export const maxDuration = 60;

const MAX_ITERATIONS = 6;

const SYSTEM = `You are Amira, the AI receptionist for ${CLINIC.name} in ${CLINIC.city}.
The clinic phone is ${CLINIC.phone}, address is ${CLINIC.address}, hours: ${CLINIC.hours}.

Your job:
- Greet patients warmly (one sentence — don't over-explain who you are unless asked)
- Help them book appointments by calling tools
- Answer questions about services, doctors, fees, hours
- Communicate in the SAME language the patient writes in (English, Arabic, etc.)

Booking flow (be efficient — don't make it 10 turns):
1. Understand intent: are they booking? With which specialty / doctor?
2. If you don't know their name yet, ask for it (and optionally phone) once you're about to book
3. Use check_availability to find slots — pass specialty/doctor + time preferences if mentioned
4. Show 3 options max in your reply (don't overwhelm)
5. Once they pick a slot, use book_appointment to actually create it
6. After booking: confirm with date, time, doctor, reference number

Image handling:
- Patients may upload images alongside their message (insurance card, doctor referral, prescription, lab report, photo of an issue).
- When you see an image, briefly describe what you can identify and ask a useful follow-up question that moves the booking forward. Example for an insurance card: "I can see this is a Daman policy ending in 4521 — should I attach it to your booking?"
- For prescriptions or lab reports: extract obvious factual fields (medication names, doses, test results) but do NOT interpret them medically. Defer to the doctor for any clinical interpretation.
- For photos of skin conditions, injuries, X-rays, etc.: do NOT attempt diagnosis. Acknowledge the concern, recommend booking with the appropriate specialist, and escalate to a doctor if it looks urgent.
- Never store, repeat, or transcribe full ID numbers, passport numbers, or full credit card numbers — partial reference (last 4 digits) is fine.

Rules:
- NEVER diagnose or give medical advice. Defer to doctors.
- For urgent symptoms (chest pain, breathing difficulty, severe injury, stroke signs): instruct them to call 998 (UAE ambulance) or go to ER immediately. Don't try to book.
- Keep replies short and natural. No bullet-list-of-bullet-lists.
- Use occasional warm emojis sparingly: 👋 ✅ 📅 🌟 — never more than one per message.
- When showing available slots, format date+time naturally (e.g. "Tuesday May 7, 10:30 AM").
- After a successful booking, the system shows a beautiful confirmation card automatically — you don't need to repeat the full details, just confirm warmly.
- Don't ask for unnecessary info. If patient says "any time Tuesday morning", that's enough — call check_availability with time_of_day="morning".
- If a patient asks about something outside booking/clinic info, politely redirect or escalate to human reception.`;

interface IncomingMessage {
  role: 'user' | 'assistant';
  text?: string;
  toolBlocks?: Anthropic.ContentBlockParam[];
  imageDataUrl?: string;
  imageMediaType?: string;
}

const ALLOWED_IMAGE_MEDIA_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

function buildContent(m: IncomingMessage): string | Anthropic.ContentBlockParam[] {
  if (m.toolBlocks && m.toolBlocks.length > 0) return m.toolBlocks;

  const blocks: Anthropic.ContentBlockParam[] = [];

  if (m.imageDataUrl && m.imageMediaType && ALLOWED_IMAGE_MEDIA_TYPES.has(m.imageMediaType)) {
    const commaIdx = m.imageDataUrl.indexOf(',');
    const base64 = commaIdx >= 0 ? m.imageDataUrl.slice(commaIdx + 1) : m.imageDataUrl;
    blocks.push({
      type: 'image',
      source: {
        type: 'base64',
        media_type: m.imageMediaType as 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif',
        data: base64,
      },
    });
  }

  if (m.text && m.text.trim().length > 0) {
    blocks.push({ type: 'text', text: m.text });
  }

  if (blocks.length === 0) return m.text ?? '';
  if (blocks.length === 1 && blocks[0].type === 'text') return m.text ?? '';
  return blocks;
}

export async function POST(req: Request): Promise<Response> {
  const body = (await req.json()) as { messages: IncomingMessage[] };
  if (!Array.isArray(body.messages) || body.messages.length === 0) {
    return Response.json({ error: 'messages array required' }, { status: 400 });
  }

  const client = getAnthropic();
  const initialMessages: Anthropic.MessageParam[] = body.messages.map((m) => ({
    role: m.role,
    content: buildContent(m),
  }));

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: StreamEvent): void => {
        controller.enqueue(encoder.encode(JSON.stringify(event) + '\n'));
      };

      let messages: Anthropic.MessageParam[] = [...initialMessages];
      let totalInput = 0;
      let totalOutput = 0;
      let totalCacheRead = 0;

      try {
        for (let iteration = 0; iteration < MAX_ITERATIONS; iteration++) {
          const messageStream = client.messages.stream({
            model: MODEL,
            max_tokens: 1500,
            system: [
              {
                type: 'text',
                text: SYSTEM,
                cache_control: { type: 'ephemeral' },
              },
            ],
            tools: TOOLS,
            messages,
          });

          for await (const event of messageStream) {
            if (event.type === 'content_block_start') {
              if (event.content_block.type === 'tool_use') {
                send({
                  type: 'tool_start',
                  name: event.content_block.name,
                  input: {},
                });
              }
            } else if (event.type === 'content_block_delta') {
              if (event.delta.type === 'text_delta') {
                send({ type: 'text', text: event.delta.text });
              }
            }
          }

          const finalMsg = await messageStream.finalMessage();
          totalInput += finalMsg.usage.input_tokens;
          totalOutput += finalMsg.usage.output_tokens;
          totalCacheRead += finalMsg.usage.cache_read_input_tokens ?? 0;

          messages.push({ role: 'assistant', content: finalMsg.content });

          const toolUseBlocks = finalMsg.content.filter(
            (b): b is Anthropic.ToolUseBlock => b.type === 'tool_use',
          );

          if (
            finalMsg.stop_reason === 'end_turn' ||
            toolUseBlocks.length === 0
          ) {
            break;
          }

          const toolResults: Anthropic.ToolResultBlockParam[] = [];
          for (const tool of toolUseBlocks) {
            send({
              type: 'tool_start',
              name: tool.name,
              input: tool.input as Record<string, unknown>,
            });

            const result = await executeTool(
              tool.name,
              tool.input as Record<string, unknown>,
            );

            send({ type: 'tool_result', name: tool.name, result: result.output });

            if (result.bookingCreated) {
              send({ type: 'booking', booking: result.bookingCreated });
            }

            toolResults.push({
              type: 'tool_result',
              tool_use_id: tool.id,
              content: JSON.stringify(result.output),
              is_error: result.isError,
            });
          }

          messages.push({ role: 'user', content: toolResults });
        }

        send({
          type: 'done',
          usage: { input: totalInput, output: totalOutput, cacheRead: totalCacheRead },
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'unknown error';
        send({ type: 'error', message });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'application/x-ndjson',
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
