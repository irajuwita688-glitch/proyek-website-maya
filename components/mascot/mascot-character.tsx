"use client";

import { motion } from "framer-motion";
import { useId } from "react";
import { cn } from "@/lib/utils";

type Mood = "happy" | "excited" | "thinking";

type MascotCharacterProps = {
  className?: string;
  mood?: Mood;
  waving?: boolean;
  size?: number;
  decorative?: boolean;
};

export function MascotCharacter({
  className,
  mood = "happy",
  waving = false,
  size = 180,
  decorative = false,
}: MascotCharacterProps) {
  const uid = useId().replace(/[:]/g, "");
  const bodyGradient = `body-${uid}`;
  const faceGradient = `face-${uid}`;
  const auraGradient = `aura-${uid}`;
  const glowGradient = `glow-${uid}`;

  return (
    <div
      className={cn("relative inline-block select-none", className)}
      style={{ width: size, height: size * 1.12 }}
      aria-hidden={decorative}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : "Elektra, maskot elektron yang ramah"}
    >
      <div className="absolute inset-0 -z-10 rounded-full bg-brand-400/20 blur-2xl" />
      <svg
        viewBox="0 0 220 246"
        className="h-full w-full overflow-visible"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={bodyGradient} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7dd3fc" />
            <stop offset="42%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#1e40af" />
          </linearGradient>
          <linearGradient id={faceGradient} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#e6f1ff" />
          </linearGradient>
          <radialGradient id={auraGradient}>
            <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.55" />
            <stop offset="70%" stopColor="#60a5fa" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#60a5fa" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={glowGradient} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
        </defs>

        {/* Aura */}
        <circle cx="110" cy="122" r="108" fill={`url(#${auraGradient})`} />

        {/* Orbit ring */}
        <motion.g
          style={{ transformOrigin: "110px 122px" }}
          animate={{ rotate: 360 }}
          transition={{ duration: 34, repeat: Infinity, ease: "linear" }}
        >
          <ellipse
            cx="110"
            cy="122"
            rx="92"
            ry="30"
            fill="none"
            stroke="#93c5fd"
            strokeWidth="1.6"
            strokeDasharray="2 9"
            opacity="0.75"
            transform="rotate(-16 110 122)"
          />
          <circle cx="196" cy="96" r="4.5" fill="#fbbf24" />
        </motion.g>

        {/* Ground shadow */}
        <ellipse cx="110" cy="231" rx="56" ry="8" fill="#1e3a8a" opacity="0.13" />

        {/* Feet */}
        <ellipse cx="90" cy="188" rx="15" ry="9" fill="#1e40af" />
        <ellipse cx="130" cy="188" rx="15" ry="9" fill="#1e40af" />

        {/* Arms */}
        <motion.g
          style={{ transformOrigin: "58px 132px", transformBox: "fill-box" }}
          animate={
            waving
              ? { rotate: [0, -38, -12, -38, 0] }
              : { rotate: [0, 4, 0, -4, 0] }
          }
          transition={
            waving
              ? { duration: 1.5, repeat: Infinity, repeatDelay: 0.6 }
              : { duration: 5, repeat: Infinity, ease: "easeInOut" }
          }
        >
          <path
            d="M62 134 C44 138 38 150 32 160"
            stroke="#2563eb"
            strokeWidth="13"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="30" cy="163" r="9" fill="#93c5fd" />
          <circle cx="30" cy="163" r="9" fill="none" stroke="#1e40af" strokeWidth="2" opacity="0.4" />
        </motion.g>

        <motion.g
          style={{ transformOrigin: "162px 132px", transformBox: "fill-box" }}
          animate={{ rotate: [0, -6, 0, 6, 0] }}
          transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut" }}
        >
          <path
            d="M158 134 C176 132 184 124 190 116"
            stroke="#2563eb"
            strokeWidth="13"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="192" cy="113" r="9" fill="#93c5fd" />
          <circle cx="192" cy="113" r="9" fill="none" stroke="#1e40af" strokeWidth="2" opacity="0.4" />
        </motion.g>

        {/* Body */}
        <motion.g
          animate={{ y: [0, -3, 0] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
        >
          <circle cx="110" cy="122" r="62" fill={`url(#${bodyGradient})`} />
          <circle cx="110" cy="122" r="62" fill="none" stroke="#1e3a8a" strokeWidth="2" opacity="0.35" />
          <ellipse cx="88" cy="94" rx="24" ry="15" fill="#ffffff" opacity="0.23" transform="rotate(-28 88 94)" />

          {/* Antenna */}
          <path d="M110 60 C110 52 110 46 110 38" stroke="#bfdbfe" strokeWidth="5" strokeLinecap="round" fill="none" />
          <motion.g
            animate={{ scale: [1, 1.18, 1], opacity: [0.85, 1, 0.85] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
            style={{ transformOrigin: "110px 30px", transformBox: "fill-box" }}
          >
            <circle cx="110" cy="30" r="13" fill={`url(#${glowGradient})`} opacity="0.28" />
            <path
              d="M113 21 L104 33 L110 33 L107 43 L118 29 L111 29 Z"
              fill="#fbbf24"
              stroke="#b45309"
              strokeWidth="1"
              strokeLinejoin="round"
            />
          </motion.g>

          {/* Face plate */}
          <rect x="66" y="82" width="88" height="74" rx="37" fill={`url(#${faceGradient})`} />
          <rect x="66" y="82" width="88" height="74" rx="37" fill="none" stroke="#bfdbfe" strokeWidth="2" />

          {/* Eyes */}
          <motion.g
            style={{ transformOrigin: "93px 116px", transformBox: "fill-box" }}
            animate={{ scaleY: [1, 1, 0.12, 1, 1] }}
            transition={{
              duration: 6,
              times: [0, 0.9, 0.94, 0.98, 1],
              repeat: Infinity,
              repeatDelay: 1.8,
            }}
          >
            <ellipse cx="93" cy="116" rx="7" ry="9" fill="#0f172a" />
            <circle cx="95.5" cy="112.5" r="2.4" fill="#ffffff" />
          </motion.g>
          <motion.g
            style={{ transformOrigin: "127px 116px", transformBox: "fill-box" }}
            animate={{ scaleY: [1, 1, 0.12, 1, 1] }}
            transition={{
              duration: 6,
              times: [0, 0.9, 0.94, 0.98, 1],
              repeat: Infinity,
              repeatDelay: 1.8,
            }}
          >
            <ellipse cx="127" cy="116" rx="7" ry="9" fill="#0f172a" />
            <circle cx="129.5" cy="112.5" r="2.4" fill="#ffffff" />
          </motion.g>

          {/* Eyebrows */}
          {mood === "thinking" ? (
            <>
              <path d="M84 101 Q92 98 101 101" stroke="#1e3a8a" strokeWidth="3" strokeLinecap="round" fill="none" />
              <path d="M119 101 Q128 98 136 102" stroke="#1e3a8a" strokeWidth="3" strokeLinecap="round" fill="none" />
            </>
          ) : (
            <>
              <path d="M85 102 Q93 97 101 102" stroke="#1e3a8a" strokeWidth="3" strokeLinecap="round" fill="none" />
              <path d="M119 102 Q127 97 135 102" stroke="#1e3a8a" strokeWidth="3" strokeLinecap="round" fill="none" />
            </>
          )}

          {/* Cheeks */}
          <circle cx="79" cy="132" r="6.5" fill="#fbbf24" opacity="0.55" />
          <circle cx="141" cy="132" r="6.5" fill="#fbbf24" opacity="0.55" />

          {/* Mouth */}
          {mood === "excited" ? (
            <ellipse cx="110" cy="138" rx="10" ry="8" fill="#0f172a" />
          ) : mood === "thinking" ? (
            <path d="M101 140 Q110 137 119 140" stroke="#0f172a" strokeWidth="3.4" strokeLinecap="round" fill="none" />
          ) : (
            <path d="M99 136 Q110 147 121 136" stroke="#0f172a" strokeWidth="3.6" strokeLinecap="round" fill="none" />
          )}

          {/* Charge badge */}
          <g>
            <circle cx="78" cy="166" r="10" fill="#f8fafc" stroke="#1e40af" strokeWidth="2" />
            <path d="M73 166 H83" stroke="#1d4ed8" strokeWidth="3.2" strokeLinecap="round" />
          </g>
          <g>
            <circle cx="142" cy="166" r="10" fill="#fef2f2" stroke="#ef4444" strokeWidth="2" />
            <path d="M137 166 H147 M142 161 V171" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />
          </g>
        </motion.g>

        {/* Floating sparkles */}
        <motion.g
          animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.1, 0.8] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformOrigin: "38px 86px", transformBox: "fill-box" }}
        >
          <path d="M38 79 L40.5 84 L46 86 L40.5 88 L38 94 L35.5 88 L30 86 L35.5 84 Z" fill="#fbbf24" />
        </motion.g>
        <motion.g
          animate={{ opacity: [1, 0.35, 1], scale: [1, 0.85, 1] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut", delay: 0.8 }}
          style={{ transformOrigin: "188px 62px", transformBox: "fill-box" }}
        >
          <path d="M188 55 L190 60 L195 62 L190 64 L188 70 L186 64 L181 62 L186 60 Z" fill="#93c5fd" />
        </motion.g>
      </svg>
    </div>
  );
}
