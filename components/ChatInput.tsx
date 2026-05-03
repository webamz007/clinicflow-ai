'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Smile, Paperclip, X } from 'lucide-react';
import EmojiPicker from './EmojiPicker';

const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // 4 MB
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export interface AttachedImage {
  dataUrl: string;
  mediaType: string;
  name: string;
}

export interface ChatInputProps {
  onSend: (text: string, image?: AttachedImage) => void;
  disabled: boolean;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export default function ChatInput({
  onSend,
  disabled,
}: ChatInputProps): React.ReactElement {
  const [value, setValue] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const [staged, setStaged] = useState<AttachedImage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (textRef.current) {
      textRef.current.style.height = 'auto';
      textRef.current.style.height = Math.min(textRef.current.scrollHeight, 100) + 'px';
    }
  }, [value]);

  useEffect(() => {
    if (!error) return;
    const t = setTimeout(() => setError(null), 3000);
    return () => clearTimeout(t);
  }, [error]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>): Promise<void> => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setError('Only JPEG, PNG, WebP, or GIF images are supported.');
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setError('Image must be under 4 MB.');
      return;
    }

    try {
      const dataUrl = await readFileAsDataUrl(file);
      setStaged({ dataUrl, mediaType: file.type, name: file.name });
    } catch {
      setError('Could not read that image.');
    }
  };

  const insertEmoji = (emoji: string): void => {
    const textarea = textRef.current;
    if (!textarea) {
      setValue((v) => v + emoji);
      return;
    }
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const before = value.slice(0, start);
    const after = value.slice(end);
    const next = before + emoji + after;
    setValue(next);
    requestAnimationFrame(() => {
      textarea.focus();
      const pos = start + emoji.length;
      textarea.setSelectionRange(pos, pos);
    });
  };

  const send = (): void => {
    const v = value.trim();
    if ((!v && !staged) || disabled) return;
    onSend(v, staged ?? undefined);
    setValue('');
    setStaged(null);
    setShowEmoji(false);
  };

  return (
    <div className="bg-chatHeader border-t border-chatBorder/60">
      {error && (
        <div className="mx-3 mt-2 text-[11px] text-danger bg-danger/10 border border-danger/30 rounded-md px-2.5 py-1.5">
          {error}
        </div>
      )}

      {staged && (
        <div className="px-3 pt-2 pb-1">
          <div className="relative inline-block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={staged.dataUrl}
              alt={staged.name}
              className="max-h-32 rounded-lg border border-chatBorder/60"
            />
            <button
              type="button"
              onClick={() => setStaged(null)}
              className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-chatBubbleOther border border-chatBorder flex items-center justify-center text-chatText hover:bg-danger hover:text-white transition-colors"
              title="Remove image"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
          <p className="text-[10px] text-chatMuted mt-1 ml-1 truncate max-w-[260px]">
            {staged.name}
          </p>
        </div>
      )}

      <div className="px-3 py-2.5 flex items-end gap-2">
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowEmoji((s) => !s)}
            className={`p-2 rounded-full transition-colors ${
              showEmoji
                ? 'text-chatAccent bg-white/5'
                : 'text-chatMuted hover:bg-white/5'
            }`}
            title="Emoji"
          >
            <Smile className="w-5 h-5" />
          </button>
          {showEmoji && (
            <EmojiPicker
              onPick={insertEmoji}
              onClose={() => setShowEmoji(false)}
            />
          )}
        </div>

        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={disabled}
          className="p-2 rounded-full text-chatMuted hover:bg-white/5 transition-colors disabled:opacity-40"
          title="Attach image (insurance card, prescription, lab report)"
        >
          <Paperclip className="w-5 h-5" />
        </button>
        <input
          ref={fileRef}
          type="file"
          accept={ALLOWED_IMAGE_TYPES.join(',')}
          onChange={handleFileChange}
          className="hidden"
        />

        <textarea
          ref={textRef}
          rows={1}
          value={value}
          disabled={disabled}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
          placeholder={
            disabled
              ? 'AI is replying…'
              : staged
                ? 'Add a message (optional)…'
                : 'Type a message'
          }
          className="flex-1 bg-chatBubbleOther text-chatText placeholder-chatMuted/70 px-3 py-2 rounded-lg text-sm resize-none focus:outline-none focus:ring-1 focus:ring-chatAccent/40 max-h-[100px] scrollbar-thin"
        />

        <button
          type="button"
          onClick={send}
          disabled={disabled || (!value.trim() && !staged)}
          className="p-2.5 rounded-full bg-chatAccent text-white hover:bg-chatAccent/85 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          title="Send"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
