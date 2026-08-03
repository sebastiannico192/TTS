"use client";

const EMOJIS = ["🎉", "⭐", "🎊", "🏆", "✨", "💫", "🥳", "🎈"];

export default function Confetti() {
  const pieces = Array.from({ length: 28 });
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {pieces.map((_, i) => {
        const left = Math.random() * 100;
        const delay = Math.random() * 0.8;
        const dur = 1.6 + Math.random() * 1.4;
        const emoji = EMOJIS[i % EMOJIS.length];
        return (
          <span
            key={i}
            className="absolute text-2xl"
            style={{
              left: `${left}%`,
              top: "-30px",
              animation: `confetti-fall ${dur}s linear ${delay}s forwards`,
            }}
          >
            {emoji}
          </span>
        );
      })}
    </div>
  );
}
