import type { LabId } from "@/lib/labs";

/**
 * Tiga ilustrasi SVG khas untuk kartu hub laboratorium. Semua id gradien
 * diberi awalan agar tidak bentrok saat ketiganya tampil bersamaan.
 */
export function LabIllustration({ id }: { id: LabId }) {
  if (id === "human") return <HumanIllustration />;
  if (id === "catcher") return <CatcherIllustration />;
  return <FieldIllustration />;
}

function HumanIllustration() {
  return (
    <svg
      viewBox="0 0 320 190"
      className="absolute inset-0 h-full w-full"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden
    >
      <defs>
        <radialGradient id="ill-h-glow" cx="72%" cy="40%" r="52%">
          <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ill-h-aura" cx="38%" cy="42%" r="50%">
          <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.36" />
          <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ill-h-hair" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e9d5ff" />
          <stop offset="100%" stopColor="#7c3aed" />
        </linearGradient>
        <linearGradient id="ill-h-dome" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f8fafc" />
          <stop offset="55%" stopColor="#94a3b8" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>
        <linearGradient id="ill-h-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#050816" />
        </linearGradient>
      </defs>

      <ellipse cx="234" cy="88" rx="94" ry="82" fill="url(#ill-h-glow)" />
      <ellipse cx="126" cy="96" rx="86" ry="76" fill="url(#ill-h-aura)" />

      {/* lantai hologram */}
      <ellipse cx="162" cy="166" rx="132" ry="12" fill="url(#ill-h-floor)" />
      <line
        x1="28"
        y1="164"
        x2="292"
        y2="164"
        stroke="#38bdf8"
        strokeOpacity="0.35"
        strokeWidth="1"
      />
      <ellipse
        cx="234"
        cy="163"
        rx="50"
        ry="6"
        fill="none"
        stroke="#22d3ee"
        strokeOpacity="0.4"
        strokeWidth="1.2"
        strokeDasharray="5 6"
      />

      {/* generator Van de Graaff */}
      <g>
        <rect
          x="223"
          y="112"
          width="22"
          height="46"
          rx="6"
          fill="#1e293b"
          stroke="#64748b"
          strokeWidth="1"
        />
        <rect
          x="230"
          y="118"
          width="8"
          height="34"
          rx="4"
          fill="#04122b"
          stroke="#22d3ee"
          strokeOpacity="0.55"
          strokeWidth="1"
        />
        <rect
          x="205"
          y="155"
          width="58"
          height="9"
          rx="4.5"
          fill="#0f172a"
          stroke="#475569"
          strokeWidth="1"
        />
        <circle
          cx="234"
          cy="82"
          r="34"
          fill="url(#ill-h-dome)"
          stroke="#e2e8f0"
          strokeOpacity="0.6"
          strokeWidth="1.5"
        />
        <path
          d="M212 70 a30 30 0 0 1 18 -18"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.65"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <g
          className="lab-illus-spark"
          stroke="#a5f3fc"
          strokeWidth="1.8"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M266 70 l11 -4 l6 5 l11 -7" />
          <path d="M200 98 l-10 4 l-5 -5" />
          <path d="M240 46 l3 -11 l6 3 l4 -9" />
        </g>
        <g fill="#e0f2fe" fontSize="11" fontWeight="700" textAnchor="middle">
          <text x="223" y="78">+</text>
          <text x="246" y="86">+</text>
          <text x="234" y="97">+</text>
          <text x="221" y="94">+</text>
        </g>
      </g>

      {/* karakter & bangku isolator */}
      <g className="lab-illus-float">
        <rect
          x="88"
          y="150"
          width="66"
          height="8"
          rx="4"
          fill="#5b21b6"
          stroke="#c4b5fd"
          strokeOpacity="0.65"
        />
        <rect x="114" y="158" width="14" height="9" fill="#334155" />
        <rect x="95" y="165" width="52" height="5" rx="2.5" fill="#1e293b" />

        {/* jas laboratorium */}
        <path
          d="M102 112 q-11 22 0 38 l52 0 q9 -18 -3 -38 q-25 -10 -49 0z"
          fill="#dbe4ef"
          stroke="#64748b"
          strokeOpacity="0.5"
        />
        <path d="M122 112 l6 25 l6 -25z" fill="#0ea5e9" />
        <path
          d="M118 112 l-4 16 M132 112 l4 16"
          stroke="#64748b"
          strokeOpacity="0.55"
          strokeWidth="1.4"
          fill="none"
        />

        {/* lengan menjangkau kubah */}
        <path
          d="M148 122 q22 6 40 2"
          fill="none"
          stroke="#dbe4ef"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <circle cx="190" cy="123" r="6.5" fill="#f4c69f" />

        {/* kepala */}
        <circle
          cx="126"
          cy="94"
          r="20"
          fill="#f6c9a4"
          stroke="#b97a55"
          strokeOpacity="0.4"
        />
        <circle cx="133" cy="92" r="1.8" fill="#1e1b4b" />
        <circle cx="143" cy="92" r="1.8" fill="#1e1b4b" />
        <path
          d="M135 102 q4 3 8 0"
          fill="none"
          stroke="#9a5b43"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M105 92 a21 21 0 1 1 36 -12 q-14 -4 -24 6 q-4 10 -12 6z"
          fill="#3a2b8f"
        />

        {/* helai rambut berdiri */}
        <g
          stroke="url(#ill-h-hair)"
          strokeWidth="2.6"
          strokeLinecap="round"
          fill="none"
        >
          <path d="M108 86 q-18 -8 -28 -22" />
          <path d="M110 78 q-12 -18 -16 -32" />
          <path d="M116 74 q-4 -18 -2 -32" />
          <path d="M123 72 q2 -18 8 -28" />
          <path d="M130 74 q10 -14 20 -20" />
          <path d="M135 80 q16 -6 26 -4" />
        </g>
        <g fill="#fde68a" fontSize="10" fontWeight="700">
          <text x="66" y="56">+</text>
          <text x="98" y="39">+</text>
          <text x="137" y="40">+</text>
          <text x="164" y="60">+</text>
        </g>
      </g>
    </svg>
  );
}

function CatcherIllustration() {
  return (
    <svg
      viewBox="0 0 320 190"
      className="absolute inset-0 h-full w-full"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden
    >
      <defs>
        <radialGradient id="ill-c-glow" cx="66%" cy="42%" r="55%">
          <stop offset="0%" stopColor="#f472b6" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#f472b6" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ill-c-cyan" cx="20%" cy="55%" r="50%">
          <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ill-c-balloon" cx="36%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#fce7f3" />
          <stop offset="30%" stopColor="#f9a8d4" />
          <stop offset="68%" stopColor="#ec4899" />
          <stop offset="100%" stopColor="#831843" />
        </radialGradient>
        <marker
          id="ill-c-arrow"
          markerWidth="7"
          markerHeight="7"
          refX="4"
          refY="3.5"
          orient="auto"
        >
          <path d="M0 0 L7 3.5 L0 7 z" fill="#f9a8d4" />
        </marker>
      </defs>

      <ellipse cx="214" cy="84" rx="112" ry="84" fill="url(#ill-c-glow)" />
      <ellipse cx="78" cy="120" rx="80" ry="70" fill="url(#ill-c-cyan)" />

      {/* lantai */}
      <line
        x1="26"
        y1="164"
        x2="294"
        y2="164"
        stroke="#f472b6"
        strokeOpacity="0.32"
        strokeWidth="1"
      />
      <g stroke="#f472b6" strokeOpacity="0.14" strokeWidth="1">
        <line x1="120" y1="164" x2="112" y2="184" />
        <line x1="160" y1="164" x2="160" y2="184" />
        <line x1="200" y1="164" x2="208" y2="184" />
      </g>

      {/* karakter siswa */}
      <g className="lab-illus-float">
        <line
          x1="60"
          y1="164"
          x2="65"
          y2="122"
          stroke="#172033"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <line
          x1="82"
          y1="164"
          x2="79"
          y2="122"
          stroke="#1f2a44"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <rect x="52" y="160" width="20" height="8" rx="4" fill="#e2e8f0" />
        <rect x="76" y="160" width="20" height="8" rx="4" fill="#cbd5e1" />
        <path
          d="M56 124 q-7 22 0 40 l32 0 q8 -20 0 -40 q-16 -7 -32 0z"
          fill="#22d3ee"
          stroke="#0e7490"
          strokeOpacity="0.6"
        />
        <path
          d="M58 122 q-10 8 -6 20"
          fill="none"
          stroke="#22d3ee"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <circle cx="52" cy="144" r="5" fill="#f4c69f" />
        {/* lengan memegang tali */}
        <path
          d="M84 130 q14 4 22 2"
          fill="none"
          stroke="#67e8f9"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <circle cx="108" cy="132" r="5.5" fill="#f4c69f" />
        {/* kepala */}
        <circle
          cx="74"
          cy="102"
          r="18"
          fill="#f6c9a4"
          stroke="#b97a55"
          strokeOpacity="0.4"
        />
        <path
          d="M54 102 a20 20 0 1 1 36 -10 q-14 -5 -24 5 q-4 9 -12 5z"
          fill="#3f3aa8"
        />
        <path
          d="M55 96 q-12 8 -8 22"
          fill="none"
          stroke="#3f3aa8"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <circle cx="80" cy="100" r="1.7" fill="#1e1b4b" />
        <circle cx="89" cy="100" r="1.7" fill="#1e1b4b" />
        <path
          d="M81 109 q4 3 8 0"
          fill="none"
          stroke="#9a5b43"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </g>

      {/* tali & balon */}
      <path
        d="M108 132 q46 38 96 8"
        fill="none"
        stroke="#e2e8f0"
        strokeOpacity="0.75"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <g className="lab-illus-float" style={{ animationDelay: "-1.6s" }}>
        <path d="M206 100 l-7 10 l15 0z" fill="#be185d" />
        <ellipse
          cx="210"
          cy="66"
          rx="31"
          ry="39"
          fill="url(#ill-c-balloon)"
          stroke="#ffffff"
          strokeOpacity="0.55"
          strokeWidth="1.6"
        />
        <path
          d="M192 50 a24 26 0 0 1 16 -14"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.65"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <g stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeOpacity="0.85">
          <path d="M200 58 h8" />
          <path d="M212 70 h8" />
          <path d="M203 84 h8" />
          <path d="M220 52 h6" />
        </g>
      </g>

      {/* kertas yang tertarik */}
      <g>
        <g transform="rotate(-18 146 44)">
          <rect x="134" y="34" width="24" height="17" rx="3" fill="#fef3c7" stroke="#fff" strokeOpacity="0.8" />
          <line x1="139" y1="40" x2="152" y2="40" stroke="#f59e0b" strokeWidth="1.2" />
        </g>
        <text x="146" y="30" fill="#fde68a" fontSize="12" fontWeight="800" textAnchor="middle">
          +
        </text>
        <text x="126" y="52" fill="#7dd3fc" fontSize="11" fontWeight="800" textAnchor="middle">
          −
        </text>

        <g transform="rotate(14 272 50)">
          <rect x="260" y="40" width="22" height="16" rx="3" fill="#fce7f3" stroke="#fff" strokeOpacity="0.8" />
          <line x1="264" y1="46" x2="277" y2="46" stroke="#f472b6" strokeWidth="1.2" />
        </g>

        <g transform="rotate(22 262 128)">
          <rect x="250" y="119" width="23" height="17" rx="3" fill="#e0f2fe" stroke="#fff" strokeOpacity="0.8" />
          <line x1="255" y1="125" x2="268" y2="125" stroke="#38bdf8" strokeWidth="1.2" />
        </g>
        <text x="274" y="146" fill="#fde68a" fontSize="12" fontWeight="800" textAnchor="middle">
          +
        </text>

        <g transform="rotate(-10 152 138)">
          <rect x="140" y="129" width="22" height="16" rx="3" fill="#fef3c7" stroke="#fff" strokeOpacity="0.8" />
          <line x1="144" y1="135" x2="157" y2="135" stroke="#f59e0b" strokeWidth="1.2" />
        </g>
      </g>

      {/* garis tarik terpolarisasi */}
      <g
        className="lab-illus-dash"
        fill="none"
        stroke="#f9a8d4"
        strokeWidth="1.6"
        strokeOpacity="0.8"
        strokeDasharray="5 7"
        strokeLinecap="round"
      >
        <path d="M160 50 Q178 52 184 62" markerEnd="url(#ill-c-arrow)" />
        <path d="M250 54 Q234 54 228 62" markerEnd="url(#ill-c-arrow)" />
        <path d="M244 122 Q232 112 226 104" markerEnd="url(#ill-c-arrow)" />
        <path d="M166 134 Q176 118 186 106" markerEnd="url(#ill-c-arrow)" />
      </g>

      {/* lencana +1 */}
      <g className="lab-illus-pulse">
        <rect
          x="140"
          y="72"
          width="34"
          height="20"
          rx="10"
          fill="#050816"
          fillOpacity="0.85"
          stroke="#fde047"
          strokeOpacity="0.65"
        />
        <text
          x="157"
          y="86"
          fill="#fde047"
          fontSize="11"
          fontWeight="800"
          textAnchor="middle"
          fontFamily="ui-monospace, monospace"
        >
          +1
        </text>
      </g>
    </svg>
  );
}

function FieldIllustration() {
  return (
    <svg
      viewBox="0 0 320 190"
      className="absolute inset-0 h-full w-full"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden
    >
      <defs>
        <radialGradient id="ill-f-glow" cx="50%" cy="46%" r="58%">
          <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.36" />
          <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ill-f-pos" cx="34%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#fff1f2" />
          <stop offset="30%" stopColor="#fda4af" />
          <stop offset="68%" stopColor="#f43f5e" />
          <stop offset="100%" stopColor="#7f1d3a" />
        </radialGradient>
        <radialGradient id="ill-f-neg" cx="34%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#eff6ff" />
          <stop offset="30%" stopColor="#7dd3fc" />
          <stop offset="68%" stopColor="#0ea5e9" />
          <stop offset="100%" stopColor="#0c3b66" />
        </radialGradient>
        <linearGradient id="ill-f-line" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#fda4af" />
          <stop offset="50%" stopColor="#c4b5fd" />
          <stop offset="100%" stopColor="#7dd3fc" />
        </linearGradient>
        <linearGradient id="ill-f-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1b2557" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#050816" stopOpacity="0.95" />
        </linearGradient>
        <marker
          id="ill-f-arrow"
          markerWidth="7"
          markerHeight="7"
          refX="4"
          refY="3.5"
          orient="auto"
        >
          <path d="M0 0 L7 3.5 L0 7 z" fill="#c4b5fd" />
        </marker>
        <marker
          id="ill-f-e-arrow"
          markerWidth="7"
          markerHeight="7"
          refX="4"
          refY="3.5"
          orient="auto"
        >
          <path d="M0 0 L7 3.5 L0 7 z" fill="#22d3ee" />
        </marker>
      </defs>

      <ellipse cx="160" cy="92" rx="136" ry="88" fill="url(#ill-f-glow)" />

      {/* lantai perspektif */}
      <polygon
        points="44,164 278,164 246,88 82,88"
        fill="url(#ill-f-floor)"
        stroke="#38bdf8"
        strokeOpacity="0.42"
        strokeWidth="1.2"
      />
      <g stroke="#7dd3fc" strokeOpacity="0.18" strokeWidth="1">
        <line x1="92" y1="104" x2="238" y2="104" />
        <line x1="76" y1="122" x2="251" y2="122" />
        <line x1="60" y1="142" x2="264" y2="142" />
        <line x1="89" y1="164" x2="115" y2="88" />
        <line x1="134" y1="164" x2="144" y2="88" />
        <line x1="180" y1="164" x2="176" y2="88" />
        <line x1="226" y1="164" x2="208" y2="88" />
      </g>

      {/* cincin hologram */}
      <ellipse
        cx="160"
        cy="128"
        rx="92"
        ry="26"
        fill="none"
        stroke="#a78bfa"
        strokeOpacity="0.35"
        strokeWidth="1.2"
        strokeDasharray="6 8"
        className="lab-illus-dash"
      />

      {/* garis medan melengkung dari + ke − */}
      <g
        fill="none"
        stroke="url(#ill-f-line)"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.9"
      >
        <path d="M118 102 C 112 46, 204 42, 204 98" markerEnd="url(#ill-f-arrow)" />
        <path d="M116 131 C 100 176, 212 178, 206 134" markerEnd="url(#ill-f-arrow)" />
        <path d="M108 112 C 56 100, 56 156, 98 146" markerEnd="url(#ill-f-arrow)" />
        <path d="M214 112 C 268 100, 268 154, 224 148" markerEnd="url(#ill-f-arrow)" />
        <path d="M128 114 L 194 114" markerEnd="url(#ill-f-arrow)" />
      </g>

      {/* tiang & pendar lantai peluncur */}
      <g>
        <line x1="116" y1="132" x2="116" y2="112" stroke="#fda4af" strokeOpacity="0.55" strokeDasharray="3 4" strokeWidth="2" />
        <ellipse cx="116" cy="133" rx="22" ry="6" fill="#fb7185" fillOpacity="0.22" />
        <circle cx="116" cy="108" r="20" fill="url(#ill-f-pos)" stroke="#fff" strokeOpacity="0.6" strokeWidth="1.5" />
        <path d="M107 108 h18 M116 99 v18" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" />

        <line x1="206" y1="134" x2="206" y2="114" stroke="#7dd3fc" strokeOpacity="0.6" strokeDasharray="3 4" strokeWidth="2" />
        <ellipse cx="206" cy="136" rx="22" ry="6" fill="#38bdf8" fillOpacity="0.22" />
        <circle cx="206" cy="110" r="20" fill="url(#ill-f-neg)" stroke="#fff" strokeOpacity="0.6" strokeWidth="1.5" />
        <path d="M197 110 h18" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" />
      </g>

      {/* probe sensor & vektor E */}
      <g className="lab-illus-pulse">
        <ellipse cx="162" cy="158" rx="16" ry="5" fill="none" stroke="#22d3ee" strokeOpacity="0.7" strokeDasharray="4 4" strokeWidth="1.3" />
        <line x1="162" y1="158" x2="162" y2="142" stroke="#22d3ee" strokeOpacity="0.75" strokeWidth="1.6" strokeDasharray="3 3" />
        <rect x="157" y="132" width="10" height="10" rx="2" transform="rotate(45 162 137)" fill="#0e7490" stroke="#cffafe" strokeWidth="1.6" />
        <path d="M166 132 L 188 118" stroke="#22d3ee" strokeWidth="2.4" strokeLinecap="round" markerEnd="url(#ill-f-e-arrow)" />
        <text x="173" y="112" fill="#a5f3fc" fontSize="10" fontWeight="800" fontStyle="italic">
          E
        </text>
      </g>

      {/* partikel medan mengambang */}
      <g fill="#c4b5fd" opacity="0.75">
        <circle cx="70" cy="52" r="2" />
        <circle cx="252" cy="46" r="1.6" />
        <circle cx="286" cy="84" r="1.8" />
        <circle cx="42" cy="96" r="1.5" />
        <circle cx="238" cy="28" r="1.4" />
      </g>
    </svg>
  );
}
