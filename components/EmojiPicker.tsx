'use client';

import { useEffect, useRef } from 'react';

const EMOJI_GROUPS: { label: string; emojis: string[] }[] = [
  {
    label: 'Smileys',
    emojis: [
      '😊', '😀', '😃', '😄', '😁', '😆', '😅', '🙂',
      '😉', '😍', '🥰', '😘', '🤗', '🤔', '😐', '😑',
      '😴', '😪', '😵', '🤒', '🤕', '🤧', '😷', '🤢',
    ],
  },
  {
    label: 'Hands & people',
    emojis: [
      '👋', '🙏', '👍', '👎', '👌', '✌️', '🤝', '💪',
      '🙌', '👏', '🤲', '✋', '🖐️', '👨‍⚕️', '👩‍⚕️', '🧑‍⚕️',
    ],
  },
  {
    label: 'Health & clinic',
    emojis: [
      '❤️', '💚', '💙', '💛', '💜', '✅', '❌', '⚠️',
      '📅', '🕐', '🕒', '🕘', '⏰', '📞', '📱', '💬',
      '💉', '💊', '🩺', '🩹', '🦷', '🧬', '🧪', '🩸',
    ],
  },
  {
    label: 'Symbols',
    emojis: [
      '🌟', '⭐', '✨', '🎉', '🎊', '🎁', '🔔', '📌',
      '📍', '🏥', '🏠', '🏢', '☀️', '🌙', '🌧️', '🌈',
    ],
  },
];

export interface EmojiPickerProps {
  onPick: (emoji: string) => void;
  onClose: () => void;
}

export default function EmojiPicker({
  onPick,
  onClose,
}: EmojiPickerProps): React.ReactElement {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent): void => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const handleEsc = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [onClose]);

  return (
    <div
      ref={ref}
      className="absolute bottom-full left-0 mb-2 w-72 max-h-72 overflow-y-auto bg-chatHeader border border-chatBorder rounded-lg shadow-2xl shadow-black/50 z-50 scrollbar-thin animate-fade-in"
    >
      {EMOJI_GROUPS.map((group) => (
        <div key={group.label} className="p-2 border-b border-chatBorder/40 last:border-b-0">
          <div className="text-[10px] uppercase tracking-wider text-chatMuted mb-1.5 px-1">
            {group.label}
          </div>
          <div className="grid grid-cols-8 gap-1">
            {group.emojis.map((emoji, i) => (
              <button
                key={`${group.label}-${i}`}
                type="button"
                onClick={() => {
                  onPick(emoji);
                }}
                className="text-lg hover:bg-white/10 rounded transition-colors p-1"
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
