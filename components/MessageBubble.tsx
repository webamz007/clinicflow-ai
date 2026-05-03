'use client';

import { Check, CheckCheck } from 'lucide-react';

export interface MessageBubbleProps {
  role: 'user' | 'assistant';
  text: string;
  time: string;
  streaming?: boolean;
  imageDataUrl?: string;
}

export default function MessageBubble({
  role,
  text,
  time,
  streaming,
  imageDataUrl,
}: MessageBubbleProps): React.ReactElement {
  const isMe = role === 'user';
  const showText = text && text.trim().length > 0;

  return (
    <div
      className={`flex ${isMe ? 'justify-end' : 'justify-start'} animate-fade-in`}
    >
      <div
        className={`relative max-w-[78%] rounded-lg ${
          imageDataUrl ? 'p-1' : 'px-3 py-1.5'
        } shadow-sm ${
          isMe
            ? 'bg-chatBubbleMe text-chatText rounded-tr-none bubble-me'
            : 'bg-chatBubbleOther text-chatText rounded-tl-none bubble-other'
        }`}
      >
        {imageDataUrl && (
          <div className={`overflow-hidden rounded-md ${showText ? 'mb-1' : ''}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageDataUrl}
              alt="attached"
              className="max-h-64 w-auto block"
            />
          </div>
        )}
        {showText && (
          <div
            className={`text-sm leading-relaxed whitespace-pre-wrap break-words ${
              imageDataUrl ? 'px-2 pb-1' : ''
            }`}
          >
            {text}
            {streaming && (
              <span className="inline-block w-1.5 h-3.5 bg-chatAccent ml-0.5 align-middle animate-pulse" />
            )}
          </div>
        )}
        <div
          className={`flex items-center justify-end gap-1 ${
            imageDataUrl ? 'px-2 pb-1' : 'mt-0.5 -mb-0.5'
          }`}
        >
          <span className="text-[10px] text-chatMuted">{time}</span>
          {isMe &&
            (streaming ? (
              <Check className="w-3 h-3 text-chatMuted" />
            ) : (
              <CheckCheck className="w-3 h-3 text-blue-400" />
            ))}
        </div>
      </div>
    </div>
  );
}
