import React from "react";
import cuteScientistImg from "../assets/images/cute_scientist_avatar_1797756224185.jpg";

interface AvatarProps {
  size?: number;
  mood?: "happy" | "excited" | "thinking";
  className?: string;
}

export const LittleScientistAvatar: React.FC<AvatarProps> = ({
  size = 64,
  mood = "happy",
  className = ""
}) => {
  const isCompact = size <= 64;
  const ringClass =
    mood === "excited"
      ? "ring-amber-300 shadow-[0_6px_18px_rgba(251,191,36,0.38)]"
      : mood === "thinking"
      ? "ring-sky-300 shadow-[0_6px_16px_rgba(56,189,248,0.28)]"
      : "ring-amber-200 shadow-[0_8px_20px_rgba(120,90,40,0.18)]";

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
      style={{ width: size, height: size }}
      aria-label="戴眼镜拿放大镜的小科学家"
    >
      <div
        className={`w-full h-full rounded-full overflow-hidden bg-white flex items-center justify-center ring-[3px] sm:ring-4 ${ringClass} transition-all duration-300`}
      >
        <img
          src={cuteScientistImg}
          alt="戴眼镜拿放大镜的小科学家"
          referrerPolicy="no-referrer"
          draggable={false}
          className="w-full h-full object-contain scale-[1.04] pointer-events-none"
        />
      </div>

      {mood === "excited" && (
        <span
          className="pointer-events-none absolute -top-1 -right-1 drop-shadow-sm animate-bounce"
          style={{ fontSize: isCompact ? 13 : 20, lineHeight: 1 }}
          aria-hidden="true"
        >
          ✨
        </span>
      )}

      {mood === "thinking" && (
        <span
          className="pointer-events-none absolute -top-1 -right-1 bg-sky-100 border border-sky-300 rounded-full flex items-center justify-center shadow-sm"
          style={{
            width: isCompact ? 18 : 26,
            height: isCompact ? 18 : 26,
            fontSize: isCompact ? 10 : 14,
            lineHeight: 1
          }}
          aria-hidden="true"
        >
          ?
        </span>
      )}
    </div>
  );
};
