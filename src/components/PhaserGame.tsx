"use client";

import {useEffect, useRef, useState} from "react";
import type * as PhaserType from "phaser";

import {Confetti, playWinConfetti, type ConfettiRef} from "@/components/Confetti";
import {useLanguage} from "@/language/LanguageProvider";
import {cappedDevicePixelRatio, readSafeBottomCss, readSafeTopCss} from "@/settings/app-header-layout";

import type {BootStartScene} from "@game/scenes/boot";

type PhaserGameProps = {
  bootStart?: BootStartScene;
  onExit: () => void;
};

//* La griglia lavora in pixel fisici, quindi il notch va convertito con il devicePixelRatio
const readSafeTop = (): number => readSafeTopCss() * cappedDevicePixelRatio();

const readSafeBottom = (): number => readSafeBottomCss() * cappedDevicePixelRatio();

export function PhaserGame({bootStart = "default", onExit}: PhaserGameProps) {
  const {t} = useLanguage();
  const containerRef = useRef<HTMLDivElement>(null);
  const confettiRef = useRef<ConfettiRef>(null);
  const stopWinRef = useRef<(() => void) | null>(null);
  const onExitRef = useRef(onExit);
  const [isLoading, setIsLoading] = useState(true);
  const [dots, setDots] = useState(0);

  useEffect(() => {
    onExitRef.current = onExit;
  }, [onExit]);

  useEffect(() => {
    if (!isLoading) return;

    const timer = setInterval(() => setDots((count) => (count + 1) % 4), 420);

    return () => clearInterval(timer);
  }, [isLoading]);

  useEffect(() => {
    let game: PhaserType.Game | undefined;
    let unbind: (() => void) | undefined;
    let disposed = false;

    const start = async () => {
      const [{createGame}, {EventBus, PhaserEvents}] = await Promise.all([
        import("@game/create-game"),
        import("@game/shared/event-bus"),
      ]);

      if (disposed || !containerRef.current) return;

      const handleExit = () => onExitRef.current();
      const handleReady = () => setIsLoading(false);
      const handleWinConfetti = () => {
        const api = confettiRef.current;

        if (!api) return;

        stopWinRef.current?.();
        stopWinRef.current = playWinConfetti(api);
      };

      const handleEndWin = () => {
        stopWinRef.current?.();
        stopWinRef.current = null;
      };

      EventBus.on(PhaserEvents.EXIT_GAME, handleExit);
      EventBus.on(PhaserEvents.END_GAME, handleExit);
      EventBus.on(PhaserEvents.OPENING_READY, handleReady);
      EventBus.on(PhaserEvents.WIN_CONFETTI, handleWinConfetti);
      EventBus.on(PhaserEvents.END_WIN, handleEndWin);

      unbind = () => {
        EventBus.off(PhaserEvents.EXIT_GAME, handleExit);
        EventBus.off(PhaserEvents.END_GAME, handleExit);
        EventBus.off(PhaserEvents.OPENING_READY, handleReady);
        EventBus.off(PhaserEvents.WIN_CONFETTI, handleWinConfetti);
        EventBus.off(PhaserEvents.END_WIN, handleEndWin);
      };

      game = createGame({
        parent: containerRef.current,
        safeTop: readSafeTop(),
        safeBottom: readSafeBottom(),
        bootStart,
      });
    };

    void start();

    return () => {
      disposed = true;
      unbind?.();
      stopWinRef.current?.();
      stopWinRef.current = null;
      game?.loop.stop();
      game?.destroy(true);
    };
  }, [bootStart]);

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-black">
      <div ref={containerRef} className="h-dvh w-full overflow-hidden" />
      {isLoading ? (
        <div
          aria-live="polite"
          className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-black"
        >
          <p className="text-center font-display text-lg tracking-wide text-[#fff8dc]">
            {t("loading")}
            <span className="inline-block w-[3ch] text-left">{".".repeat(dots)}</span>
          </p>
        </div>
      ) : null}
      <Confetti
        ref={confettiRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 z-20 size-full"
      />
    </div>
  );
}
