"use client";

import {forwardRef, useCallback, useImperativeHandle, useRef} from "react";
import confetti from "canvas-confetti";

export type ConfettiRef = {
  fire: (options?: confetti.Options) => void;
};

type ConfettiProps = React.ComponentPropsWithoutRef<"canvas"> & {
  options?: confetti.Options;
};

const WIN_COLORS = ["#f6c945", "#ffffff", "#9fd4f5"];
const WIN_BURST = {
  colors: WIN_COLORS,
  ticks: 130,
  gravity: 1.05,
  startVelocity: 34,
};

//* Dal basso verso l’alto centro (sinistra → destra-su, destra → sinistra-su).
const BOTTOM_LEFT_TO_CENTER = 52;
const BOTTOM_RIGHT_TO_CENTER = 128;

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

const fireFromBottomCorners = (api: ConfettiRef, particleCount: number) => {
  api.fire({
    ...WIN_BURST,
    particleCount,
    angle: BOTTOM_LEFT_TO_CENTER,
    spread: 36,
    origin: {x: 0.24, y: 0.66},
  });
  api.fire({
    ...WIN_BURST,
    particleCount,
    angle: BOTTOM_RIGHT_TO_CENTER,
    spread: 36,
    origin: {x: 0.76, y: 0.66},
  });
};

//* Basso-sinistra e basso-destra → alto centro, ritmo più lento.
export const playWinConfetti = (api: ConfettiRef): (() => void) => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};

  const timers: number[] = [];

  fireFromBottomCorners(api, 26);

  timers.push(window.setTimeout(() => fireFromBottomCorners(api, 22), 220));
  timers.push(window.setTimeout(() => fireFromBottomCorners(api, 18), 440));

  return () => {
    for (const id of timers) window.clearTimeout(id);
  };
};
