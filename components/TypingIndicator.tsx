'use client';

export default function TypingIndicator(): React.ReactElement {
  return (
    <div className="flex justify-start animate-fade-in">
      <div className="bg-chatBubbleOther rounded-lg px-3 py-2.5 flex items-center gap-1">
        <span
          className="w-1.5 h-1.5 bg-chatMuted rounded-full animate-bounce-soft"
          style={{ animationDelay: '0ms' }}
        />
        <span
          className="w-1.5 h-1.5 bg-chatMuted rounded-full animate-bounce-soft"
          style={{ animationDelay: '160ms' }}
        />
        <span
          className="w-1.5 h-1.5 bg-chatMuted rounded-full animate-bounce-soft"
          style={{ animationDelay: '320ms' }}
        />
      </div>
    </div>
  );
}
