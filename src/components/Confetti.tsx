"use client";

import {forwardRef, useCallback, useImperativeHandle, useRef} from "react";
import confetti from "canvas-confetti";
import {WIN_OUTRO_DELAY_MS} from "@game/shared/win-celebration.const";

export type ConfettiRef = {
  fire: (options?: confetti.Options) => void;
};

type ConfettiProps = React.ComponentPropsWithoutRef<"canvas"> & {
  options?: confetti.Options;
};

const WIN_COLORS = [
  "#ffd76a",
  "#f6c945",
  "#e8b42a",
  "#ffffff",
  "#f7f7ff",
  "#9fd4f5",
  "#6ec5f0",
  "#b8e8ff",
];

const FIREWORKS_TICK_MS = 420;
const FIREWORKS_PARTICLE_CAP = 52;
const FIREWORKS_PARTICLE_MIN = 22;

const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

export const Confetti = forwardRef<ConfettiRef, ConfettiProps>(function Confetti(
  {options, ...rest},
  ref,
) {
  const instanceRef = useRef<confetti.CreateTypes | null>(null);

  const canvasRef = useCallback((node: HTMLCanvasElement | null) => {
    if (!node) {
      instanceRef.current?.reset();
      instanceRef.current = null;

      return;
    }

    if (instanceRef.current) return;

    instanceRef.current = confetti.create(node, {resize: true, useWorker: false});
  }, []);

  const fire = useCallback(
    (opts: confetti.Options = {}) => {
      void instanceRef.current?.({disableForReducedMotion: true, ...options, ...opts});
    },
    [options],
  );

  useImperativeHandle(ref, () => ({fire}), [fire]);

  return <canvas ref={canvasRef} {...rest} />;
});

/** Fuochi leggeri sulla griglia: finiscono quando parte l'outro vittoria. */
export const playWinConfetti = (api: ConfettiRef): (() => void) => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};

  const duration = WIN_OUTRO_DELAY_MS;
  const animationEnd = Date.now() + duration;
  const defaults: confetti.Options = {
    startVelocity: 32,
    spread: 340,
    ticks: 56,
    scalar: 1.05,
    colors: WIN_COLORS,
    disableForReducedMotion: true,
  };

  const shoot = () => {
    const timeLeft = animationEnd - Date.now();

    if (timeLeft <= 0) return;

    const t = timeLeft / duration;
    const particleCount = Math.max(
      FIREWORKS_PARTICLE_MIN,
      Math.round(FIREWORKS_PARTICLE_CAP * (0.55 + 0.45 * t)),
    );

    api.fire({
      ...defaults,
      particleCount,
      origin: {x: randomInRange(0.12, 0.28), y: Math.random() - 0.15},
    });
    api.fire({
      ...defaults,
      particleCount,
      origin: {x: randomInRange(0.72, 0.88), y: Math.random() - 0.15},
    });
  };

  shoot();

  const intervalId = window.setInterval(() => {
    if (Date.now() >= animationEnd) {
      clearInterval(intervalId);

      return;
    }

    shoot();
  }, FIREWORKS_TICK_MS);

  return () => clearInterval(intervalId);
};