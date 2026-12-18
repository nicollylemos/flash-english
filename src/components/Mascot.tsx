"use client";

import { useId } from "react";
import type { Slot } from "@/lib/types";

const ORANGE = "#E8833A";
const CREAM = "#FFF3E4";
const DARK = "#2B1B12";
const BROWN = "#7A3E1D";

function heart(cx: number, cy: number) {
  return `M${cx} ${cy + 9} C${cx - 14} ${cy - 2}, ${cx - 9} ${cy - 13}, ${cx} ${cy - 5} C${cx + 9} ${cy - 13}, ${cx + 14} ${cy - 2}, ${cx} ${cy + 9} Z`;
}

function star(cx: number, cy: number, r: number) {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * 0.45;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(" ");
}

function Background({ id, uid }: { id?: string; uid: string }) {
  const g = `g-${uid}`;
  switch (id) {
    case "bg-ceu":
      return (
        <>
          <defs>
            <linearGradient id={g} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#9DD3FF" />
              <stop offset="1" stopColor="#EAF6FF" />
            </linearGradient>
          </defs>
          <rect width="200" height="200" fill={`url(#${g})`} />
          {[
            [40, 46],
            [150, 34],
            [168, 92],
          ].map(([x, y]) => (
            <g key={x} fill="#fff" opacity="0.95">
              <circle cx={x} cy={y} r="10" />
              <circle cx={x + 12} cy={y - 4} r="13" />
              <circle cx={x + 25} cy={y} r="10" />
              <rect x={x} y={y} width="25" height="10" />
            </g>
          ))}
        </>
      );
    case "bg-por-do-sol":
      return (
        <>
          <defs>
            <linearGradient id={g} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#7C6BD6" />
              <stop offset="0.55" stopColor="#FF8FA3" />
              <stop offset="1" stopColor="#FFC48A" />
            </linearGradient>
          </defs>
          <rect width="200" height="200" fill={`url(#${g})`} />
          <circle cx="150" cy="78" r="24" fill="#FFE29A" opacity="0.95" />
          <path d="M0 170 Q50 150 100 168 T200 162 V200 H0 Z" fill="#B85C7A" opacity="0.5" />
        </>
      );
    case "bg-noite":
      return (
        <>
          <defs>
            <linearGradient id={g} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#141A36" />
              <stop offset="1" stopColor="#2E3A6B" />
            </linearGradient>
          </defs>
          <rect width="200" height="200" fill={`url(#${g})`} />
          {[
            [24, 30, 1.6], [60, 18, 1.2], [44, 70, 1.4], [176, 120, 1.3], [20, 120, 1.1], [180, 80, 1.6], [120, 22, 1.2], [90, 50, 1],
          ].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity="0.85" />
          ))}
          <circle cx="152" cy="46" r="15" fill="#F3F0D7" />
          <circle cx="159" cy="41" r="13" fill="#1A2244" />
        </>
      );
    case "bg-biblioteca":
      return (
        <>
          <rect width="200" height="200" fill="#EADFCB" />
          {[64, 120].map((y) => (
            <g key={y}>
              {[8, 20, 30, 44, 54, 66, 140, 152, 164, 176, 186].map((x, i) => {
                const h = 26 + ((i * 7) % 12);
                const colors = ["#C0504D", "#4F81BD", "#9BBB59", "#8064A2", "#F2A541", "#2F5D62"];
                return <rect key={x} x={x} y={y - h} width={i % 3 === 0 ? 11 : 9} height={h} rx="1.5" fill={colors[i % colors.length]} />;
              })}
              <rect x="0" y={y} width="200" height="6" fill="#8B5E3C" />
            </g>
          ))}
          <rect x="0" y="176" width="200" height="24" fill="#C9A77C" />
        </>
      );
    case "bg-cidade":
      return (
        <>
          <defs>
            <linearGradient id={g} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#CFE0F5" />
              <stop offset="1" stopColor="#F5EEE6" />
            </linearGradient>
          </defs>
          <rect width="200" height="200" fill={`url(#${g})`} />
          <g fill="#A9B4C4">
            <rect x="60" y="110" width="26" height="70" />
            <rect x="86" y="96" width="20" height="84" />
            <rect x="126" y="104" width="30" height="76" />
            <rect x="156" y="120" width="24" height="60" />
            <rect x="180" y="100" width="20" height="80" />
          </g>
          <g fill="#8C7B66">
            <rect x="24" y="64" width="24" height="116" />
            <path d="M22 64 L36 34 L50 64 Z" />
          </g>
          <circle cx="36" cy="80" r="8" fill="#F7F1E3" stroke="#5E5244" strokeWidth="2" />
          <path d="M36 80 V75 M36 80 H40" stroke="#5E5244" strokeWidth="1.5" strokeLinecap="round" />
          <rect x="0" y="176" width="200" height="24" fill="#9C9A92" />
        </>
      );
    default:
      return (
        <>
          <rect width="200" height="200" style={{ fill: "rgb(var(--slate-100))" }} />
          <circle cx="100" cy="110" r="78" style={{ fill: "rgb(var(--slate-50))" }} />
        </>
      );
  }
}

function Body({ id, uid }: { id?: string; uid: string }) {
  const c = `c-${uid}`;
  switch (id) {
    case "moletom":
      return (
        <g>
          <ellipse cx="100" cy="152" rx="41" ry="35" fill="#8C7AE6" />
          <path d="M80 160 Q100 154 120 160 L116 178 L84 178 Z" fill="#7564D0" />
          <path d="M94 124 L92 142 M106 124 L108 142" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case "listrada":
      return (
        <g>
          <defs>
            <clipPath id={c}>
              <ellipse cx="100" cy="152" rx="41" ry="35" />
            </clipPath>
          </defs>
          <ellipse cx="100" cy="152" rx="41" ry="35" fill="#F7F7F7" />
          <g clipPath={`url(#${c})`} fill="#2F5DA8">
            {[126, 140, 154, 168, 182].map((y) => (
              <rect key={y} x="50" y={y} width="100" height="6" />
            ))}
          </g>
        </g>
      );
    case "sueter-en":
      return (
        <g>
          <ellipse cx="100" cy="152" rx="41" ry="35" fill="#C0392B" />
          <path d="M70 128 Q100 140 130 128" stroke="#9E2B20" strokeWidth="5" fill="none" strokeLinecap="round" />
          <text x="100" y="167" textAnchor="middle" fontSize="17" fontWeight="800" fill="#fff" fontFamily="system-ui, sans-serif">
            EN
          </text>
        </g>
      );
    default:
      return <ellipse cx="100" cy="160" rx="24" ry="22" fill={CREAM} />;
  }
}

function Neck({ id }: { id?: string }) {
  switch (id) {
    case "cachecol":
      return (
        <g>
          <path d="M64 116 Q100 134 136 116 L138 127 Q100 146 62 127 Z" fill="#D64545" />
          <rect x="110" y="126" width="14" height="30" rx="3" fill="#C23A3A" transform="rotate(-10 117 126)" />
          <path d="M112 150 H124" stroke="#fff" strokeWidth="2" opacity="0.6" transform="rotate(-10 117 126)" />
        </g>
      );
    case "gravata":
      return (
        <g fill="#2F5DA8">
          <path d="M100 129 L85 120 L85 138 Z" />
          <path d="M100 129 L115 120 L115 138 Z" />
          <circle cx="100" cy="129" r="4.5" fill="#24497F" />
        </g>
      );
    case "colar":
      return (
        <g>
          <path d="M70 118 Q100 140 130 118" stroke="#E0B23A" strokeWidth="3" fill="none" />
          <polygon points={star(100, 136, 8)} fill="#F2C14E" stroke="#D9A21B" strokeWidth="1" />
        </g>
      );
    default:
      return null;
  }
}

function Glasses({ id }: { id?: string }) {
  switch (id) {
    case "redondos":
      return (
        <g stroke={DARK} strokeWidth="3" fill="rgba(255,255,255,0.18)">
          <circle cx="84" cy="86" r="11" />
          <circle cx="116" cy="86" r="11" />
          <path d="M95 85 Q100 81 105 85 M73 84 L60 80 M127 84 L140 80" fill="none" />
        </g>
      );
    case "escuros":
      return (
        <g>
          <rect x="70" y="78" width="27" height="17" rx="7" fill="#1D1D1F" />
          <rect x="103" y="78" width="27" height="17" rx="7" fill="#1D1D1F" />
          <path d="M97 84 H103 M70 83 L60 80 M130 83 L140 80" stroke="#1D1D1F" strokeWidth="3" />
          <path d="M75 82 L82 82" stroke="#fff" strokeWidth="2" opacity="0.4" strokeLinecap="round" />
        </g>
      );
    case "coracao":
      return (
        <g>
          <path d={heart(84, 87)} fill="#E85D8F" stroke="#B83A68" strokeWidth="2" />
          <path d={heart(116, 87)} fill="#E85D8F" stroke="#B83A68" strokeWidth="2" />
          <path d="M96 84 Q100 81 104 84" stroke="#B83A68" strokeWidth="2.5" fill="none" />
        </g>
      );
    default:
      return null;
  }
}

function Hat({ id }: { id?: string }) {
  switch (id) {
    case "laco":
      return (
        <g transform="translate(124 50) rotate(15)">
          <path d="M0 0 L-14 -9 L-14 9 Z" fill="#E85D8F" />
          <path d="M0 0 L14 -9 L14 9 Z" fill="#E85D8F" />
          <circle r="4.5" fill="#C9437A" />
        </g>
      );
    case "bone":
      return (
        <g>
          <path d="M60 64 C60 28, 140 28, 140 64 Z" fill="#2F5DA8" />
          <path d="M96 62 L156 60 Q162 66 152 70 L96 68 Z" fill="#24497F" />
          <circle cx="100" cy="35" r="3.5" fill="#24497F" />
        </g>
      );
    case "gorro":
      return (
        <g>
          <path d="M58 66 C56 22, 144 22, 142 66 Z" fill="#4C8C6B" />
          <rect x="54" y="57" width="92" height="13" rx="6.5" fill="#3A6F54" />
          <circle cx="100" cy="24" r="9" fill="#F5F5F5" />
        </g>
      );
    case "formatura":
      return (
        <g>
          <path d="M70 58 L130 58 L127 44 L73 44 Z" fill="#222" />
          <path d="M100 22 L152 36 L100 50 L48 36 Z" fill="#2B2B2B" />
          <circle cx="100" cy="36" r="2.5" fill="#E0B23A" />
          <path d="M100 36 L140 41 L140 58" stroke="#E0B23A" strokeWidth="2" fill="none" />
          <rect x="136.5" y="56" width="7" height="10" rx="2" fill="#E0B23A" />
        </g>
      );
    case "coroa":
      return (
        <g>
          <path d="M68 54 L72 26 L87 41 L100 18 L113 41 L128 26 L132 54 Z" fill="#F2C14E" stroke="#D9A21B" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="100" cy="44" r="4" fill="#E85D8F" />
          <circle cx="82" cy="47" r="3" fill="#4F81BD" />
          <circle cx="118" cy="47" r="3" fill="#4F81BD" />
        </g>
      );
    default:
      return null;
  }
}

/** Raposinha do perfil, com as roupas e o fundo escolhidos. */
export function Mascot({
  equipped,
  className,
  showBg = true,
}: {
  equipped: Partial<Record<Slot, string>>;
  className?: string;
  showBg?: boolean;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg viewBox="0 0 200 200" className={className} role="img" aria-label="Personagem do perfil">
      {showBg && <Background id={equipped.bg} uid={uid} />}
      <ellipse cx="100" cy="189" rx="42" ry="6" fill="#000" opacity="0.12" />

      {/* cauda */}
      <path d="M128 168 C166 172, 180 134, 160 110 C150 100, 140 108, 145 118 C151 134, 146 154, 124 154 Z" fill={ORANGE} />
      <path d="M160 110 C150 100, 140 108, 145 118 C149 125, 157 121, 160 110 Z" fill={CREAM} />

      {/* corpo + roupa */}
      <ellipse cx="100" cy="152" rx="40" ry="34" fill={ORANGE} />
      <Body id={equipped.body} uid={uid} />
      <ellipse cx="84" cy="168" rx="9" ry="7" fill="#D9722C" />
      <ellipse cx="116" cy="168" rx="9" ry="7" fill="#D9722C" />
      <ellipse cx="82" cy="184" rx="12" ry="6" fill={BROWN} />
      <ellipse cx="118" cy="184" rx="12" ry="6" fill={BROWN} />

      {/* orelhas */}
      <path d="M62 72 L70 28 L97 56 Z" fill={ORANGE} />
      <path d="M68 63 L72 39 L88 56 Z" fill={BROWN} />
      <path d="M138 72 L130 28 L103 56 Z" fill={ORANGE} />
      <path d="M132 63 L128 39 L112 56 Z" fill={BROWN} />

      {/* cabeça */}
      <ellipse cx="100" cy="88" rx="44" ry="38" fill={ORANGE} />
      <path d="M58 96 C70 86, 86 92, 100 108 C114 92, 130 86, 142 96 C136 118, 118 127, 100 127 C82 127, 64 118, 58 96 Z" fill={CREAM} />
      <circle cx="72" cy="103" r="6" fill="#F4A6A0" opacity="0.6" />
      <circle cx="128" cy="103" r="6" fill="#F4A6A0" opacity="0.6" />
      <ellipse cx="84" cy="86" rx="5" ry="6.5" fill={DARK} />
      <ellipse cx="116" cy="86" rx="5" ry="6.5" fill={DARK} />
      <circle cx="86" cy="83.5" r="1.8" fill="#fff" />
      <circle cx="118" cy="83.5" r="1.8" fill="#fff" />
      <ellipse cx="100" cy="104" rx="5" ry="3.5" fill={DARK} />
      <path d="M94 110 Q100 115 106 110" stroke={DARK} strokeWidth="2" fill="none" strokeLinecap="round" />

      <Neck id={equipped.neck} />
      <Glasses id={equipped.glasses} />
      <Hat id={equipped.hat} />
    </svg>
  );
}
