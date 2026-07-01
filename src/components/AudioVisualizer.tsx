"use client";

import { memo, useCallback, useEffect, useRef } from "react";

interface AudioVisualizerProps {
  level: number;
  isActive: boolean;
  isSpeech: boolean;
}

const BAR_COUNT = 32;

function AudioVisualizerComponent({
  level,
  isActive,
  isSpeech,
}: AudioVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);
  const phaseRef = useRef(0);
  const barsRef = useRef<number[]>(Array.from({ length: BAR_COUNT }, () => 0.08));

  const drawFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    ctx.clearRect(0, 0, width, height);

    phaseRef.current += isActive ? 0.06 : 0.02;
    const gap = 4;
    const barWidth = (width - gap * (BAR_COUNT - 1)) / BAR_COUNT;

    for (let i = 0; i < BAR_COUNT; i++) {
      const idleWave = 0.08 + Math.sin(phaseRef.current + i * 0.45) * 0.04;
      const speechBoost = isSpeech
        ? level * (0.6 + Math.sin(phaseRef.current * 2 + i) * 0.25)
        : 0;
      const activeTarget = isActive
        ? Math.max(idleWave, level * 0.85 + speechBoost)
        : idleWave;

      barsRef.current[i] += (activeTarget - barsRef.current[i]) * 0.18;

      const barHeight = Math.max(6, barsRef.current[i] * height);
      const x = i * (barWidth + gap);
      const y = (height - barHeight) / 2;

      const gradient = ctx.createLinearGradient(0, y, 0, y + barHeight);
      gradient.addColorStop(0, isSpeech ? "#60A5FA" : "#3B82F6");
      gradient.addColorStop(1, isSpeech ? "#2563EB" : "#1D4ED8");

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.roundRect(x, y, barWidth, barHeight, barWidth / 2);
      ctx.fill();
    }
  }, [isActive, isSpeech, level]);

  useEffect(() => {
    const tick = () => {
      drawFrame();
      animationRef.current = requestAnimationFrame(tick);
    };

    animationRef.current = requestAnimationFrame(tick);

    return () => {
      if (animationRef.current !== null) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [drawFrame]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="h-24 w-full rounded-2xl bg-slate-900/60"
    />
  );
}

export const AudioVisualizer = memo(AudioVisualizerComponent);
