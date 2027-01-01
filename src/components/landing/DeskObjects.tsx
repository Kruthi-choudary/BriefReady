"use client";

import { motion, useTransform, useSpring } from "framer-motion";
import type { CSSProperties } from "react";
import { useParallax } from "./ParallaxContext";

function DeskObject({
  style,
  delay,
  rotate,
  strength = 1,
  children,
  label,
}: {
  style: CSSProperties;
  delay: number;
  rotate: number;
  strength?: number;
  children: React.ReactNode;
  label: string;
}) {
  const { x, y } = useParallax();
  const px = useSpring(useTransform(x, (v) => v * 18 * strength), {
    stiffness: 60,
    damping: 18,
  });
  const py = useSpring(useTransform(y, (v) => v * 18 * strength), {
    stiffness: 60,
    damping: 18,
  });

  return (
    <motion.div
      aria-hidden
      role="presentation"
      title={label}
      drag
      dragElastic={0.18}
      dragMomentum={false}
      whileDrag={{ scale: 1.08, zIndex: 50 }}
      initial={{ opacity: 0, y: -60, rotate: rotate * 3, scale: 0.7 }}
      animate={{ opacity: 1, y: 0, rotate, scale: 1 }}
      transition={{ delay, duration: 0.9, type: "spring", bounce: 0.45 }}
      style={{ position: "absolute", x: px, y: py, ...style }}
      className="cursor-grab select-none drop-shadow-[0_12px_20px_rgba(14,59,44,0.35)] active:cursor-grabbing"
    >
      {children}
    </motion.div>
  );
}

function PhoneChat() {
  return (
    <svg width="92" height="150" viewBox="0 0 92 150" fill="none">
      <rect x="3" y="3" width="86" height="144" rx="14" fill="#FBF8F0" stroke="#0E3B2C" strokeWidth="3" />
      <rect x="12" y="16" width="68" height="118" rx="4" fill="#DCE8DC" />
      <rect x="18" y="24" width="40" height="14" rx="7" fill="#FBF8F0" stroke="#0E3B2C" strokeWidth="1.5" />
      <rect x="34" y="44" width="40" height="14" rx="7" fill="#0E3B2C" />
      <rect x="18" y="64" width="50" height="14" rx="7" fill="#FBF8F0" stroke="#0E3B2C" strokeWidth="1.5" />
      <rect x="40" y="84" width="34" height="14" rx="7" fill="#B8912F" />
      <circle cx="46" cy="126" r="5" fill="#0E3B2C" />
    </svg>
  );
}

function FountainPen() {
  return (
    <svg width="150" height="46" viewBox="0 0 150 46" fill="none">
      <path d="M8 38 C 40 10, 70 10, 96 14" stroke="#B8912F" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
      <g transform="rotate(-8 75 20)">
        <rect x="30" y="14" width="86" height="13" rx="6.5" fill="#FBF8F0" stroke="#0E3B2C" strokeWidth="2" />
        <rect x="30" y="14" width="30" height="13" rx="6.5" fill="#0E3B2C" />
        <path d="M116 11 L142 20.5 L116 30 Z" fill="#B8912F" stroke="#0E3B2C" strokeWidth="1.5" strokeLinejoin="round" />
        <circle cx="139" cy="20.5" r="2.2" fill="#FBF8F0" />
      </g>
    </svg>
  );
}

function ChaiGlass() {
  return (
    <svg width="68" height="110" viewBox="0 0 68 110" fill="none">
      <path d="M10 6 Q 4 2 8 -2" stroke="#B8912F" strokeWidth="2" strokeLinecap="round" opacity="0.5">
        <animate attributeName="opacity" values="0.2;0.6;0.2" dur="3s" repeatCount="indefinite" />
      </path>
      <path d="M22 4 C 30 16, 14 20, 22 32" stroke="#B8912F" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.5" />
      <path d="M34 4 C 42 16, 26 20, 34 32" stroke="#B8912F" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.5" />
      <path d="M14 40 L54 40 L46 104 Q34 110 22 104 Z" fill="#DCE8DC" stroke="#0E3B2C" strokeWidth="2.5" />
      <path d="M14 40 L54 40 L51 56 L17 56 Z" fill="#B8912F" opacity="0.85" />
      <ellipse cx="34" cy="40" rx="20" ry="4" fill="none" stroke="#0E3B2C" strokeWidth="2" />
    </svg>
  );
}

function StickyNotes() {
  return (
    <svg width="110" height="110" viewBox="0 0 110 110" fill="none">
      <g transform="rotate(-8 40 40)">
        <rect x="10" y="10" width="64" height="64" fill="#DCE8DC" stroke="#0E3B2C" strokeWidth="2" />
        <line x1="20" y1="28" x2="58" y2="28" stroke="#0E3B2C" strokeWidth="2" opacity="0.4" />
        <line x1="20" y1="40" x2="50" y2="40" stroke="#0E3B2C" strokeWidth="2" opacity="0.4" />
      </g>
      <g transform="rotate(10 70 55)">
        <rect x="46" y="38" width="58" height="58" fill="#E4CD85" stroke="#0E3B2C" strokeWidth="2" />
        <path d="M58 56 Q70 50 82 62" stroke="#0E3B2C" strokeWidth="2" fill="none" opacity="0.5" />
      </g>
    </svg>
  );
}

function RubberStamp() {
  return (
    <svg width="96" height="120" viewBox="0 0 96 120" fill="none">
      <rect x="36" y="4" width="24" height="40" rx="6" fill="#FBF8F0" stroke="#0E3B2C" strokeWidth="2.5" />
      <rect x="44" y="0" width="8" height="14" rx="3" fill="#B8912F" />
      <ellipse cx="48" cy="78" rx="38" ry="34" fill="#FBF8F0" stroke="#0E3B2C" strokeWidth="3" />
      <ellipse cx="48" cy="78" rx="27" ry="24" fill="none" stroke="#B8912F" strokeWidth="3.5" />
      <path d="M33 78 L44 90 L65 64" stroke="#B8912F" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}

export default function DeskObjects() {
  return (
    <>
      <DeskObject style={{ top: "8%", left: "4%" }} delay={0.2} rotate={-9} strength={1.1} label="A phone with a client chat">
        <PhoneChat />
      </DeskObject>
      <DeskObject style={{ top: "6%", right: "6%" }} delay={0.4} rotate={7} strength={0.8} label="A rubber approval stamp">
        <RubberStamp />
      </DeskObject>
      <DeskObject style={{ bottom: "10%", left: "7%" }} delay={0.6} rotate={12} strength={1.3} label="A cup of chai">
        <ChaiGlass />
      </DeskObject>
      <DeskObject style={{ bottom: "14%", right: "9%" }} delay={0.5} rotate={-6} strength={0.9} label="Sticky notes">
        <StickyNotes />
      </DeskObject>
      <DeskObject style={{ bottom: "4%", left: "38%" }} delay={0.75} rotate={-4} strength={1.4} label="A fountain pen">
        <FountainPen />
      </DeskObject>
    </>
  );
}
