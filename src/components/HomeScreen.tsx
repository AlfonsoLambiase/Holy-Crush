"use client";

import Image from "next/image";
import {App} from "@capacitor/app";
import {Capacitor} from "@capacitor/core";
import {useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore} from "react";
import {createPortal} from "react-dom";

import {
  CLOUD_CURTAIN_HOLD_MS,
  CloudCurtainTransition,
  type CloudCurtainPhase,
} from "./CloudCurtainTransition";

import {LANGUAGE_LABELS, LANGUAGES} from "@/language";
import {GoldTitle} from "@/components/GoldTitle";
import {
  PANEL_ACCESS_ACCOUNT_LINE_CLASS,
  PANEL_ACCESS_BODY_CLASS,
  PANEL_BODY_TEXT_STYLE,
  PANEL_CREAM_TEXT_STYLE,
  PANEL_SECTION_TITLE_CLASS,
  PANEL_STATUS_CLASS,
  PANEL_TEXT_GLOW,
  PANEL_TITLE_STYLE,
  SETTINGS_LINK_BTN_CLASS,
} from "@/components/home-panel-styles";
import {useLanguage} from "@/language/LanguageProvider";
import {
  getConsentStateVersion,
  isUmpResetConsentButtonEnabled,
  openPrivacyOptionsFormFlow,
  requestAndroidUmpOnAppForeground,
  requestAndroidUmpOnLaunch,
  resetUmpConsentForTesting,
  shouldShowPrivacyOptionsEntry,
  subscribeConsentUi,
} from "@/settings/admob-consent";
import {
  HOLY_CRUSH_DELETE_ACCOUNT_URL,
  HOLY_CRUSH_PRIVACY_POLICY_URL,
  HOLY_CRUSH_TERMS_OF_USE_URL,
} from "@/settings/legal-urls";
import {playClick, playNoTouch} from "@/settings/click";
import {useGoogleAuth} from "@/settings/google-auth";
import {getRemoteSaveRevision, startAccountSave, subscribeRemoteSave} from "@/settings/account-save";
import {isEffectsEnabled, setEffectsEnabled} from "@/settings/effects";
import {type GameModeId, getGameMode, setGameMode} from "@/settings/game-mode";
import {isMusicEnabled, setMusicEnabled} from "@/settings/music";
import {
  getStageIndex,
  isOldTestamentUnlocked,
  prepareEnterWorld,
  readProgressForMode,
} from "@/settings/progress";
import {subscribeLevelWon} from "@/settings/local-save-signal";
import {getNativeAppVersion} from "@/settings/app-version-config";
import {playStageTrack, playTrack, stopTrack} from "@/settings/soundtrack";

import {HomeImageButton} from "./HomeImageButton";
import {HomeDriftingClouds} from "./HomeDriftingClouds";
import {HomeLightFall} from "./HomeLightFall";
import {CreditsPanel} from "./CreditsPanel";
import {SharePanel} from "./SharePanel";
import {WoodPanel} from "./WoodPanel";
import type {BootStartScene} from "@game/scenes/boot";
import {
  applyTestStageForStart,
  bootStartForTestMode,
  isStageStartTestEnabled,
  readTestGameMode,
  readTestStageSelection,
  readTestStageStartMode,
  StageStartTestPanel,
  writeTestGameMode,
  writeTestStageSelection,
  writeTestStageStartMode,
  type TestStageStartMode,
} from "@game/level-up-test";
import {normalizeStageIndexForMode} from "@/settings/stage-map";

import {PhaserGame} from "./PhaserGame";
import {GridBrowser} from "./GridBrowser";
import {HomePlayTutorial} from "./HomePlayTutorial";
import {WorldScreen} from "./WorldScreen";
import {AppVersionGate} from "./AppVersionGate";
import {
  markHomePlayTutorialSeen,
  shouldShowHomePlayTutorial,
} from "@/settings/home-play-tutorial";

const INTRO_HOLD_MS = 900; // quanto resta grande al centro prima di salire
const INTRO_MOVE_MS = 1100; // durata della risalita
const LOGO_ASPECT = 702 / 942;
const PRESS_MS = 220; // attesa dell'effetto premuto prima di avviare il gioco

const MENU_BUTTONS = [
  {
    key: "share",
    panel: "share",
    src: "/images/ui_home/share.png",
    duration: "5.2s",
    delay: "-0.8s",
    x: "-2px",
    y: "-3px",
  },
  {
    key: "access",
    panel: "access",
    src: "/images/ui_home/user.png",
    duration: "4.6s",
    delay: "-1.6s",
    x: "2px",
    y: "-4px",
  },
  {
    key: "settings",
    panel: "settings",
    src: "/images/ui_home/settings.png",
    duration: "5.6s",
    delay: "-2.4s",
    x: "-1px",
    y: "-3px",
  },
] as const;

const START_FLOAT = {duration: "4.8s", delay: "0s", x: "2px", y: "-4px"};

type MenuButtonKey = (typeof MENU_BUTTONS)[number]["key"];
type MenuPanel = (typeof MENU_BUTTONS)[number]["panel"];

const PANEL_LANGUAGE_VALUE_CLASS =
  "font-display text-xl font-bold text-[#fff8dc] sm:text-2xl";

const readSavedProgress = (): {stage: number; level: number} => {
  const mode = getGameMode();
  const {stage, cleared} = readProgressForMode(mode);

  return {stage: stage + 1, level: Math.max(1, cleared + 1)};
};

type TestamentCardProps = {
  label: string;
  src: string;
  className?: string;
  disabled?: boolean;
  lockLabel?: string;
  isPressed?: boolean;
  tutorialHighlight?: boolean;
  onClick: () => void;
};

const TESTAMENTS: readonly {mode: GameModeId; label: string; src: string}[] = [
  {mode: 0, label: "newTestament", src: "/images/ui_game/mode_0.png"},
  {mode: 1, label: "oldTestament", src: "/images/ui_game/mode_1.png"},
];

function TestamentCard({
  label,
  src,
  className = "",
  disabled = false,
  lockLabel,
  isPressed = false,
  tutorialHighlight = false,
  onClick,
}: TestamentCardProps) {
  return (
    <button
      className={`flex min-h-0 w-full flex-1 flex-col overflow-hidden rounded-xl border border-[#e7c27a] bg-[#2a160c] shadow-[0_0_12px_rgba(255,214,120,0.45)] transition-transform duration-100 ${
        tutorialHighlight ? "home-mode-tutorial-glow" : ""
      } ${
        disabled
          ? "cursor-not-allowed"
          : isPressed
            ? "translate-y-1 scale-[0.97]"
            : "active:translate-y-1 active:scale-[0.97]"
      } ${className}`}
      aria-disabled={disabled}
      type="button"
      onClick={() => {
        if (disabled) {
          playNoTouch();
          return;
        }

        onClick();
      }}
    >
      <span
        className="shrink-0 px-2 py-1.5 font-display text-[clamp(0.72rem,2.4vw,0.95rem)] font-bold leading-tight text-[#fff8dc]"
        style={{textShadow: PANEL_TEXT_GLOW}}
      >
        {label}
      </span>
      <span className="relative min-h-0 w-full flex-1 overflow-hidden @container">
        <Image
          alt=""
          className={`object-cover object-center ${disabled ? "brightness-[0.38] saturate-[0.45]" : ""}`}
          fill
          sizes="28rem"
          src={src}
        />
        {disabled && lockLabel ? (
          <span className="absolute inset-0 flex items-center justify-center bg-black/58 px-[8%] py-[6%] text-center font-display text-[length:clamp(0.6rem,5.2cqi,1.02rem)] font-bold leading-snug text-white max-[420px]:text-[length:clamp(0.52rem,4.4cqi,0.74rem)]">
            <span className="max-w-full" style={{textShadow: PANEL_TEXT_GLOW}}>
              {lockLabel}
            </span>
          </span>
        ) : null}
      </span>
    </button>
  );
}

const APP_CORNER_BTN_CLASS = "h-[min(16vw,4.75rem)] w-[min(16vw,4.75rem)]";

const GOOGLE_BUTTON_CLASS =
  "flex min-h-11 w-full items-center justify-center gap-2 self-stretch rounded border border-[#747775] bg-white px-3 py-2 text-[clamp(0.7rem,3.4vw,0.875rem)] font-medium leading-tight text-[#1f1f1f] shadow-sm transition-opacity disabled:opacity-60";

const GOOGLE_BUTTON_FONT = {fontFamily: "Roboto, Arial, sans-serif"} as const;

function SettingsAppVersion({t}: {t: (key: string) => string}) {
  const [version, setVersion] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    void getNativeAppVersion().then((value) => {
      if (!cancelled && value) setVersion(value);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  if (!version) return null;

  return (
    <p
      className={`${PANEL_STATUS_CLASS} mt-5 max-[700px]:mt-4 opacity-90 sm:mt-6`}
      style={PANEL_TITLE_STYLE}
    >
      {t("settingsAppVersion")} {version}
    </p>
  );
}

function SettingsPrivacyRows({
  t,
  onOpenCredits,
}: {
  t: (key: string) => string;
  onOpenCredits: () => void;
}) {
  useSyncExternalStore(
    (onStoreChange) => subscribeConsentUi(onStoreChange),
    getConsentStateVersion,
    () => 0,
  );

  const [busyKey, setBusyKey] = useState<string | null>(null);

  const isAndroidNative =
    typeof window !== "undefined" && Capacitor.isNativePlatform() && Capacitor.getPlatform() === "android";

  const privacyUrl = HOLY_CRUSH_PRIVACY_POLICY_URL.trim();
  const termsUrl = HOLY_CRUSH_TERMS_OF_USE_URL.trim();
  const deleteAccountUrl = HOLY_CRUSH_DELETE_ACCOUNT_URL.trim();
  const showPrivacyOptions = isAndroidNative && shouldShowPrivacyOptionsEntry();
  const showCredits = true;
  const showLegalLinks = Boolean(privacyUrl || termsUrl || deleteAccountUrl || showCredits);
  const showUmpSection = isAndroidNative && (showPrivacyOptions || isUmpResetConsentButtonEnabled());

  if (!showLegalLinks && !showUmpSection) return null;

  const openExternal = (url: string) => {
    window.open(url, "_blank", "noopener,noreferrer");
    playClick();
  };

  return (
    <>
      <GoldTitle
        className="mt-4 max-[700px]:mt-3 sm:mt-6"
        titleClassName={PANEL_SECTION_TITLE_CLASS}
        titleStyle={PANEL_TITLE_STYLE}
      >
        {t("settingsPrivacySection")}
      </GoldTitle>
      <div className="mt-3 flex w-full max-w-sm flex-col items-stretch gap-2 self-center">
        {showPrivacyOptions ? (
          <button
            className={SETTINGS_LINK_BTN_CLASS}
            disabled={busyKey !== null}
            type="button"
            onClick={() => {
              playClick();
              setBusyKey("privacyOptions");
              void openPrivacyOptionsFormFlow().finally(() => setBusyKey(null));
            }}
          >
            {busyKey === "privacyOptions" ? t("loading") : t("settingsPrivacyOptions")}
          </button>
        ) : null}
        {privacyUrl ? (
          <button
            className={SETTINGS_LINK_BTN_CLASS}
            disabled={busyKey !== null}
            type="button"
            onClick={() => openExternal(privacyUrl)}
          >
            {t("settingsPrivacyPolicy")}
          </button>
        ) : null}
        {termsUrl ? (
          <button
            className={SETTINGS_LINK_BTN_CLASS}
            disabled={busyKey !== null}
            type="button"
            onClick={() => openExternal(termsUrl)}
          >
            {t("settingsTermsOfUse")}
          </button>
        ) : null}
        <button
          className={SETTINGS_LINK_BTN_CLASS}
          disabled={busyKey !== null}
          type="button"
          onClick={() => {
            playClick();
            onOpenCredits();
          }}
        >
          {t("settingsCredits")}
        </button>
        {deleteAccountUrl ? (
          <button
            className={SETTINGS_LINK_BTN_CLASS}
            disabled={busyKey !== null}
            type="button"
            onClick={() => openExternal(deleteAccountUrl)}
          >
            {t("settingsRequestAccountDeletion")}
          </button>
        ) : null}
        {isAndroidNative && isUmpResetConsentButtonEnabled() ? (
          <button
            className={`${SETTINGS_LINK_BTN_CLASS} text-[#ffb4a2]`}
            disabled={busyKey !== null}
            type="button"
            onClick={() => {
              playClick();
              setBusyKey("umpReset");
              void resetUmpConsentForTesting().finally(() => setBusyKey(null));
            }}
          >
            {busyKey === "umpReset" ? t("loading") : t("settingsUmpResetTest")}
          </button>
        ) : null}
      </div>
    </>
  );
}

function GoogleMark() {
  return (
    <svg aria-hidden className="h-[18px] w-[18px] shrink-0" viewBox="0 0 48 48">
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3.1l5.7-5.7C34.2 6.1 29.4 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.7-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.7 16 19 12 24 12c3.1 0 5.8 1.2 8 3.1l5.7-5.7C34.2 6.1 29.4 4 24 4 16.3 4 9.6 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 10-2 13.6-5.2l-6.3-5.3C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-1.1 3.2-3.5 5.7-6.7 7.1l6.3 5.3C37.4 38.3 44 33 44 24c0-1.3-.1-2.7-.4-3.5z"
      />
    </svg>
  );
}

function AccessPanel({
  onSignOutConfirmOpenChange,
}: {
  onSignOutConfirmOpenChange?: (open: boolean) => void;
}) {
  const {t} = useLanguage();
  const auth = useGoogleAuth();
  const [webAccessPreview, setWebAccessPreview] = useState(false);
  const [signOutConfirmOpen, setSignOutConfirmOpen] = useState(false);
  const [levelWonTick, setLevelWonTick] = useState(0);
  const remoteRevision = useSyncExternalStore(subscribeRemoteSave, getRemoteSaveRevision, () => 0);
  const busy = auth.phase !== "idle";
  const signedIn = Boolean(auth.user) || (!auth.native && webAccessPreview);
  const accountName = auth.user?.displayName ?? t("googlePlayer");
  const savedProgress = readSavedProgress();

  useEffect(() => subscribeLevelWon(() => setLevelWonTick((tick) => tick + 1)), []);

  void remoteRevision;
  void levelWonTick;

  const setSignOutConfirm = (open: boolean) => {
    setSignOutConfirmOpen(open);
    onSignOutConfirmOpenChange?.(open);
  };

  const completeSignOut = () => {
    if (auth.user) auth.signOut();
    else setWebAccessPreview(false);

    setSignOutConfirm(false);
  };

  useEffect(
    () => () => {
      onSignOutConfirmOpenChange?.(false);
    },
    [onSignOutConfirmOpenChange],
  );

  useEffect(() => {
    if (!signOutConfirmOpen) return;

    const prev = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = prev;
    };
  }, [signOutConfirmOpen]);

  return (
  <>
    <div className="flex w-full flex-col items-center pb-[env(safe-area-inset-bottom)]">
      <GoldTitle titleClassName={PANEL_SECTION_TITLE_CLASS} titleStyle={PANEL_TITLE_STYLE}>
        {t("access")}
      </GoldTitle>
      <div className="mt-4 flex w-full max-w-sm flex-col items-center gap-3 max-[700px]:mt-3 sm:mt-6 sm:gap-4">
        {!auth.ready ? (
          <p className={PANEL_ACCESS_BODY_CLASS} style={PANEL_BODY_TEXT_STYLE}>
            {t("loading")}
          </p>
        ) : signedIn ? (
          <>
            <div className="flex w-full flex-col items-center gap-2">
              <p className={PANEL_ACCESS_ACCOUNT_LINE_CLASS} style={PANEL_BODY_TEXT_STYLE}>
                <span>{t("googleAccountUserLabel")} </span>
                <span className="font-normal">{accountName}</span>
              </p>
              <p className={PANEL_ACCESS_ACCOUNT_LINE_CLASS} style={PANEL_BODY_TEXT_STYLE}>
                <span>{t("googleLastSaveStage")} </span>
                <span className="font-normal tabular-nums">{savedProgress.stage}</span>
              </p>
              <p className={PANEL_ACCESS_ACCOUNT_LINE_CLASS} style={PANEL_BODY_TEXT_STYLE}>
                <span>{t("googleLastSaveLevel")} </span>
                <span className="font-normal tabular-nums">{savedProgress.level}</span>
              </p>
            </div>
            <button
              className={`${SETTINGS_LINK_BTN_CLASS} mt-1 inline-flex shrink-0 !w-auto !max-w-none !px-2.5 !py-2 disabled:opacity-60`}
              disabled={busy}
              type="button"
              onClick={() => {
                playClick();
                setSignOutConfirm(true);
              }}
            >
              {t("googleSignOut")}
            </button>
          </>
        ) : (
          <>
            <p className={PANEL_ACCESS_BODY_CLASS} style={PANEL_BODY_TEXT_STYLE}>
              {t("googleSignInSaveProgress")}
            </p>
            <button
              aria-busy={busy}
              className={GOOGLE_BUTTON_CLASS}
              disabled={busy}
              style={GOOGLE_BUTTON_FONT}
              type="button"
              onClick={() => {
                playClick();

                if (auth.native) auth.signIn();
                else setWebAccessPreview(true);
              }}
            >
              <GoogleMark />
              <span className="min-w-0 text-center leading-tight" style={GOOGLE_BUTTON_FONT}>
                {t("googleSignIn")}
              </span>
            </button>
          </>
        )}
        {auth.native && auth.phase === "signing-in" ? (
          <p className={PANEL_ACCESS_BODY_CLASS} style={PANEL_BODY_TEXT_STYLE}>
            {t("googleSigningIn")}
          </p>
        ) : null}
        {auth.native && auth.notice === "cancelled" ? (
          <p className={PANEL_ACCESS_BODY_CLASS} style={PANEL_BODY_TEXT_STYLE}>
            {t("googleSignInCancelled")}
          </p>
        ) : null}
        {auth.native && (auth.notice === "failed" || auth.notice === "developer") ? (
          <p
            className={`${PANEL_ACCESS_BODY_CLASS} text-[#ffb4a2]`}
            role="alert"
            style={{...PANEL_BODY_TEXT_STYLE, color: "#ffb4a2"}}
          >
            {t(auth.notice === "developer" ? "googleSignInDeveloper" : "googleSignInFailed")}
          </p>
        ) : null}
      </div>
    </div>
    {signOutConfirmOpen && typeof document !== "undefined"
      ? createPortal(
          <div className="fixed inset-0 z-[200] touch-none overflow-hidden">
            <div aria-hidden className="absolute inset-0 bg-black/65" />
            <div
              aria-labelledby="google-sign-out-confirm"
              aria-modal="true"
              className="relative z-10 flex h-full items-center justify-center px-4"
              role="dialog"
            >
              <div className="flex w-full max-w-sm touch-auto flex-col items-center gap-4 text-center">
                <p className={PANEL_ACCESS_BODY_CLASS} id="google-sign-out-confirm" style={PANEL_BODY_TEXT_STYLE}>
                  {t("googleSignOutConfirm")}
                </p>
                <div className="flex w-full max-w-[11rem] flex-col gap-2">
                  <button
                    className={`${SETTINGS_LINK_BTN_CLASS} max-w-none`}
                    disabled={busy}
                    type="button"
                    onClick={() => {
                      playClick();
                      completeSignOut();
                    }}
                  >
                    {t("confirm")}
                  </button>
                  <button
                    className={`${SETTINGS_LINK_BTN_CLASS} max-w-none`}
                    disabled={busy}
                    type="button"
                    onClick={() => {
                      playClick();
                      setSignOutConfirm(false);
                    }}
                  >
                    {t("cancel")}
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )
      : null}
  </>
  );
}

function SettingsSoundToggle({
  isOn,
  onEnable,
  onDisable,
  soundOnLabel,
  soundOffLabel,
}: {
  isOn: boolean;
  onEnable: () => void;
  onDisable: () => void;
  soundOnLabel: string;
  soundOffLabel: string;
}) {
  const activeClass = "z-10 scale-[1.1] opacity-100 brightness-100";
  const idleClass = "scale-[0.86] opacity-45 brightness-[0.52] saturate-[0.75]";

  return (
    <div className="mt-3 flex items-end justify-center gap-6 sm:gap-8">
      <button
        aria-label={soundOnLabel}
        aria-pressed={isOn}
        className={`touch-manipulation transition-all duration-200 ease-out active:scale-95 ${
          isOn ? activeClass : idleClass
        }`}
        type="button"
        onClick={() => {
          if (isOn) return;

          playClick();
          onEnable();
        }}
      >
        <Image
          alt=""
          className={`${APP_CORNER_BTN_CLASS} drop-shadow-lg`}
          height={156}
          src="/images/ui_game/btnSound.png"
          width={156}
        />
      </button>
      <button
        aria-label={soundOffLabel}
        aria-pressed={!isOn}
        className={`touch-manipulation transition-all duration-200 ease-out active:scale-95 ${
          isOn ? idleClass : activeClass
        }`}
        type="button"
        onClick={() => {
          if (!isOn) return;

          playClick();
          onDisable();
        }}
      >
        <Image
          alt=""
          className={`${APP_CORNER_BTN_CLASS} drop-shadow-lg`}
          height={156}
          src="/images/ui_game/btnNoSound.png"
          width={156}
        />
      </button>
    </div>
  );
}

function LanguageArrow({direction, onClick}: {direction: -1 | 1; onClick: () => void}) {
  const [zoomKey, setZoomKey] = useState(0);
  const isLeft = direction < 0;

  return (
    <button
      aria-label={isLeft ? "previous language" : "next language"}
      className="px-1.5 py-1 font-accent text-xl font-bold leading-none text-[#fff8dc] sm:text-2xl"
      type="button"
      onClick={() => {
        setZoomKey((key) => key + 1);
        onClick();
      }}
    >
      <span
        key={zoomKey}
        className={`inline-block ${zoomKey > 0 ? "language-arrow-zoom" : ""}`}
        style={PANEL_CREAM_TEXT_STYLE}
      >
        {isLeft ? "‹" : "›"}
      </span>
    </button>
  );
}

const subscribeNothing = () => () => {};

const subscribeReducedMotion = (onChange: () => void) => {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");

  media.addEventListener("change", onChange);

  return () => media.removeEventListener("change", onChange);
};

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function HomeScreen() {
  const {language, setLanguage, t} = useLanguage();

  useGoogleAuth();
  const [isPlaying, setIsPlaying] = useState(false);
  const [gridsOpen, setGridsOpen] = useState(false);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, prefersReducedMotion, () => false);
  const [introMoveStarted, setIntroMoveStarted] = useState(false);
  const [introComplete, setIntroComplete] = useState(false);
  const [logoIntroReady, setLogoIntroReady] = useState(false);
  const introMoveVisible = introMoveStarted || reducedMotion;
  const introDone = introComplete || reducedMotion;
  const logoReady = logoIntroReady || reducedMotion;
  const logoWrapRef = useRef<HTMLDivElement>(null);
  const [isStartPressed, setIsStartPressed] = useState(false);
  const [isTestamentOpen, setIsTestamentOpen] = useState(false);
  const [homePlayTutorialOpen, setHomePlayTutorialOpen] = useState(false);
  const [pressedMode, setPressedMode] = useState<GameModeId | null>(null);
  const [curtainPhase, setCurtainPhase] = useState<CloudCurtainPhase>("idle");
  const [showWorld, setShowWorld] = useState(false);
  const homeShellRef = useRef<HTMLDivElement>(null);
  const [phaserBootStart, setPhaserBootStart] = useState<BootStartScene>("default");
  const storedTestGameMode = useSyncExternalStore(subscribeNothing, readTestGameMode, () => 0 as GameModeId);
  const storedTestStageIndex = useSyncExternalStore(
    subscribeNothing,
    () => readTestStageSelection(readTestGameMode()),
    () => 0,
  );
  const storedTestStartMode = useSyncExternalStore(
    subscribeNothing,
    readTestStageStartMode,
    () => "map" as TestStageStartMode,
  );
  const [testGameModeDraft, setTestGameMode] = useState<GameModeId | null>(null);
  const [testStageIndexDraft, setTestStageIndex] = useState<number | null>(null);
  const [testStartModeDraft, setTestStartMode] = useState<TestStageStartMode | null>(null);
  const testGameMode = testGameModeDraft ?? storedTestGameMode;
  const testStageIndex = testStageIndexDraft ?? storedTestStageIndex;
  const testStartMode = testStartModeDraft ?? storedTestStartMode;
  const [pressedPanel, setPressedPanel] = useState<MenuButtonKey | null>(null);
  const [openPanel, setOpenPanel] = useState<MenuPanel | null>(null);
  const [creditsOpen, setCreditsOpen] = useState(false);
  const [accessSignOutConfirm, setAccessSignOutConfirm] = useState(false);
  const [isMusicOn, setIsMusicOn] = useState(isMusicEnabled);
  const [isEffectsOn, setIsEffectsOn] = useState(isEffectsEnabled);
  const remoteRevision = useSyncExternalStore(subscribeRemoteSave, getRemoteSaveRevision, () => 0);
  const [seenRemoteRevision, setSeenRemoteRevision] = useState(remoteRevision);

  if (seenRemoteRevision !== remoteRevision) {
    setSeenRemoteRevision(remoteRevision);
    setIsMusicOn(isMusicEnabled());
    setIsEffectsOn(isEffectsEnabled());
  }

  useEffect(() => startAccountSave(), []);

  useEffect(() => {
    if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== "android") return;

    void requestAndroidUmpOnLaunch();

    let listener: {remove: () => Promise<void>} | null = null;

    void App.addListener("appStateChange", ({isActive}) => {
      if (isActive) void requestAndroidUmpOnAppForeground();
    }).then((handle) => {
      listener = handle;
    });

    return () => {
      void listener?.remove();
    };
  }, []);

  const syncLogoIntroMetrics = useCallback(() => {
    const el = logoWrapRef.current;

    if (!el) return false;

    let height = el.getBoundingClientRect().height;

    if (height < 1 && el.offsetWidth > 0) height = el.offsetWidth * LOGO_ASPECT;

    if (height < 1) return false;

    const fromY = window.innerHeight / 2 - height / 2;
    const safeTop =
      Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--safe-top")) ||
      0;
    const toY = Math.max(safeTop, window.innerHeight * 0.055);

    el.style.setProperty("--home-logo-from-y", `${fromY}px`);
    el.style.setProperty("--home-logo-to-y", `${toY}px`);

    return true;
  }, []);

  useLayoutEffect(() => {
    if (!syncLogoIntroMetrics() || reducedMotion || logoIntroReady) return;

    const frame = requestAnimationFrame(() => setLogoIntroReady(true));

    return () => cancelAnimationFrame(frame);
  }, [logoIntroReady, reducedMotion, syncLogoIntroMetrics]);

  useEffect(() => {
    if (reducedMotion) return;

    const holdTimer = setTimeout(() => setIntroMoveStarted(true), INTRO_HOLD_MS);

    return () => clearTimeout(holdTimer);
  }, [reducedMotion]);

  useEffect(() => {
    if (!logoIntroReady || introComplete || reducedMotion) return;

    const failSafe = setTimeout(
      () => setIntroComplete(true),
      INTRO_HOLD_MS + INTRO_MOVE_MS + 80,
    );

    return () => clearTimeout(failSafe);
  }, [introComplete, logoIntroReady, reducedMotion]);

  useEffect(() => {
    if (isPlaying || showWorld || !isMusicOn) return;

    playTrack("home");
  }, [isPlaying, showWorld, isMusicOn]);

  //* Mappa mondi sopra Phaser: stesso angolo HUD del btnRead in stage-map (playBook).
  useEffect(() => {
    const root = document.querySelector<HTMLElement>("[data-phaser-root]");

    if (!root) return;

    if (showWorld) {
      root.style.pointerEvents = "none";

      return () => {
        root.style.pointerEvents = "";
      };
    }

    root.style.pointerEvents = "";

    return undefined;
  }, [showWorld]);

  useEffect(() => {
    if (!isStartPressed) return;

    const timer = setTimeout(() => {
      setIsTestamentOpen(true);

      if (shouldShowHomePlayTutorial()) {
        setHomePlayTutorialOpen(true);
      }

      setIsStartPressed(false);
    }, PRESS_MS);

    return () => clearTimeout(timer);
  }, [isStartPressed]);

  useEffect(() => {
    if (pressedMode === null) return;

    const timer = window.setTimeout(() => {
      playStageTrack(getStageIndex());
      setIsTestamentOpen(false);
      setCurtainPhase("closing");
    }, PRESS_MS);

    return () => window.clearTimeout(timer);
  }, [pressedMode]);

  useEffect(() => {
    if (curtainPhase !== "open") return;

    const timer = window.setTimeout(() => {
      setCurtainPhase("opening");
    }, CLOUD_CURTAIN_HOLD_MS);

    return () => window.clearTimeout(timer);
  }, [curtainPhase]);

  useEffect(() => {
    if (!pressedPanel) return;

    const item = MENU_BUTTONS.find((button) => button.key === pressedPanel);

    const timer = setTimeout(() => {
      if (item) setOpenPanel(item.panel);
      setPressedPanel(null);
    }, PRESS_MS);

    return () => clearTimeout(timer);
  }, [pressedPanel]);

  const launchTestStage = () => {
    applyTestStageForStart(testStageIndex, testStartMode, testGameMode);
    playStageTrack(testStageIndex);
    setPhaserBootStart(bootStartForTestMode(testStartMode));
    setIsPlaying(true);
  };

  const handleTestGameModeChange = (mode: GameModeId) => {
    writeTestGameMode(mode);
    setTestGameMode(mode);
    const nextStage = normalizeStageIndexForMode(testStageIndex, mode);

    writeTestStageSelection(nextStage, mode);
    setTestStageIndex(nextStage);
  };

  return (
    <div className="relative h-dvh w-full overflow-hidden">
      {!isPlaying && (
      <div
        ref={homeShellRef}
        inert={showWorld ? true : undefined}
        className={`absolute inset-0 overflow-hidden bg-[url('/images/ui_home/background.png')] bg-cover bg-center bg-no-repeat ${
          showWorld ? "home-shell-suspended invisible pointer-events-none" : ""
        }`}
      >
      <HomeLightFall paused={showWorld || !introDone} />
      <HomeDriftingClouds paused={showWorld} visible={introDone} />
      <div
        ref={logoWrapRef}
        className={`home-logo-intro ${logoReady ? "home-logo-intro--animate" : ""} ${
          introDone ? "home-logo-intro--done" : ""
        }`}
        style={
          {
            "--home-logo-hold-ms": `${INTRO_HOLD_MS}ms`,
            "--home-logo-move-ms": `${INTRO_MOVE_MS}ms`,
          } as React.CSSProperties
        }
        onAnimationEnd={(event) => {
          if (event.animationName !== "home-logo-rise") return;

          setIntroComplete(true);
        }}
      >
        <Image
          alt="Holy Crush"
          className="h-auto w-full drop-shadow-xl"
          height={702}
          onLoad={() => {
            if (logoReady) return;

            if (syncLogoIntroMetrics()) setLogoIntroReady(true);
          }}
          priority
          src="/images/ui_home/logo.png"
          width={942}
        />
      </div>

      <div
        className={`absolute bottom-[12vh] left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-[3.5vh] transition-all duration-500 ${
          introMoveVisible ? "opacity-100" : "pointer-events-none translate-y-4 opacity-0"
        }`}
        style={{transitionDelay: introMoveVisible ? `${INTRO_MOVE_MS * 0.6}ms` : "0ms"}}
      >
        {isStageStartTestEnabled() ? (
          <StageStartTestPanel
            gameMode={testGameMode}
            gameModeLabels={{
              0: t("newTestament"),
              1: t("oldTestament"),
            }}
            mode={testStartMode}
            stageIndex={testStageIndex}
            onBrowseGrids={() => setGridsOpen(true)}
            onGameModeChange={handleTestGameModeChange}
            onLaunch={launchTestStage}
            onModeChange={(mode) => {
              writeTestStageStartMode(mode);
              setTestStartMode(mode);
            }}
            onStageIndexChange={(index) => {
              writeTestStageSelection(index, testGameMode);
              setTestStageIndex(index);
            }}
          />
        ) : null}

        <HomeImageButton
          alt={t("start")}
          className="relative z-0 w-[min(62vw,18rem)]"
          float={START_FLOAT}
          height={181}
          src="/images/ui_home/start.png"
          width={479}
          isPressed={isStartPressed}
          onClick={() => {
            if (isStartPressed || isTestamentOpen) return;

            setIsStartPressed(true);
          }}
        >
          <span
            className={`pointer-events-none absolute inset-0 flex items-center justify-center font-display font-bold tracking-wide transition-colors duration-100 ${
              isStartPressed ? "text-[#e8d090]" : "text-[#fde8a0] group-active:text-[#e8d090]"
            }`}
            style={{
              fontSize: "clamp(1.4rem, 6.5vw, 2.1rem)",
              WebkitTextStroke: "3px #9a6318",
              paintOrder: "stroke fill",
            }}
          >
            {t("start")}
          </span>
        </HomeImageButton>

        <div className="flex items-center gap-[6vw]">
          {MENU_BUTTONS.map(({key, src, duration, delay, x, y}) => (
            <HomeImageButton
              key={key}
              alt={key === "share" ? t("share") : t(key)}
              className="w-[min(16vw,4.75rem)]"
              float={{duration, delay, x, y}}
              height={512}
              src={src}
              width={512}
              isPressed={pressedPanel === key}
              onClick={() => {
                if (pressedPanel || isStartPressed) return;
                setPressedPanel(key);
              }}
            />
          ))}
        </div>
      </div>

      {isTestamentOpen && homePlayTutorialOpen ? (
        <div aria-hidden className="absolute inset-0 z-[28] bg-black/85 pointer-events-none" />
      ) : null}

      {isTestamentOpen && (
        <WoodPanel
          alt={t("newTestament")}
          backdropClassName={homePlayTutorialOpen ? "bg-transparent" : "bg-black/55"}
          className={homePlayTutorialOpen ? "absolute inset-0 z-[32]" : "absolute inset-0 z-20"}
          src="/images/ui_home/gameContainer.png"
          onClose={() => {
            if (pressedMode !== null || homePlayTutorialOpen) return;

            setHomePlayTutorialOpen(false);
            setIsTestamentOpen(false);
          }}
        >
          <div
            className={`relative flex h-full w-full flex-col gap-1 ${
              homePlayTutorialOpen ? "brightness-[0.55] saturate-[0.88]" : ""
            }`}
          >
            {homePlayTutorialOpen ? (
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 z-[1] rounded-lg bg-black/25"
              />
            ) : null}
            {TESTAMENTS.map(({mode, label, src}, index) => {
              const locked = mode === 1 && !isOldTestamentUnlocked();

              return (
                <TestamentCard
                  key={mode}
                  className={`relative z-[2] ${index > 0 ? "mt-1" : ""}`}
                  disabled={locked}
                  lockLabel={locked ? t("oldTestamentLocked") : undefined}
                  label={t(label)}
                  src={src}
                  isPressed={pressedMode === mode}
                  tutorialHighlight={homePlayTutorialOpen && !locked}
                  onClick={() => {
                    if (pressedMode !== null || homePlayTutorialOpen) return;

                    playClick();
                    setGameMode(mode);
                    writeTestGameMode(mode);
                    setTestGameMode(mode);
                    setPressedMode(mode);
                  }}
                />
              );
            })}
          </div>
        </WoodPanel>
      )}

      {isTestamentOpen && homePlayTutorialOpen ? (
        <HomePlayTutorial
          onComplete={() => {
            markHomePlayTutorialSeen();
            setHomePlayTutorialOpen(false);
          }}
        />
      ) : null}

      {openPanel && (
        <WoodPanel
          alt={t(openPanel)}
          backdropClassName={
            accessSignOutConfirm && openPanel === "access" ? "bg-black/82" : "bg-black/55"
          }
          className="absolute inset-0 z-20"
          contentAlign="start"
          dismissible={!accessSignOutConfirm || openPanel !== "access"}
          panelDimClassName={
            accessSignOutConfirm && openPanel === "access" ? "brightness-[0.38]" : undefined
          }
          onClose={() => {
            setCreditsOpen(false);
            setOpenPanel(null);
          }}
        >
          {openPanel === "settings" ? (
            <>
              <GoldTitle titleClassName={PANEL_SECTION_TITLE_CLASS} titleStyle={PANEL_TITLE_STYLE}>
                {t("music")}
              </GoldTitle>
              <SettingsSoundToggle
                isOn={isMusicOn}
                soundOffLabel={t("off")}
                soundOnLabel={t("on")}
                onDisable={() => {
                  setIsMusicOn(false);
                  setMusicEnabled(false);
                  stopTrack();
                }}
                onEnable={() => {
                  setIsMusicOn(true);
                  setMusicEnabled(true);
                  playTrack("home");
                }}
              />

              <GoldTitle
                className="mt-4 max-[700px]:mt-3 sm:mt-6"
                titleClassName={PANEL_SECTION_TITLE_CLASS}
                titleStyle={PANEL_TITLE_STYLE}
              >
                {t("effects")}
              </GoldTitle>
              <SettingsSoundToggle
                isOn={isEffectsOn}
                soundOffLabel={t("off")}
                soundOnLabel={t("on")}
                onDisable={() => {
                  setIsEffectsOn(false);
                  setEffectsEnabled(false);
                }}
                onEnable={() => {
                  setIsEffectsOn(true);
                  setEffectsEnabled(true);
                }}
              />

              <GoldTitle
                className="mt-4 max-[700px]:mt-3 sm:mt-6"
                titleClassName={PANEL_SECTION_TITLE_CLASS}
                titleStyle={PANEL_TITLE_STYLE}
              >
                {t("language")}
              </GoldTitle>
              <div className="mt-2 flex items-center justify-center gap-1">
                <LanguageArrow
                  direction={-1}
                  onClick={() => {
                    const index = LANGUAGES.indexOf(language);
                    setLanguage(LANGUAGES[(index - 1 + LANGUAGES.length) % LANGUAGES.length]);
                  }}
                />
                <p className={PANEL_LANGUAGE_VALUE_CLASS} style={PANEL_CREAM_TEXT_STYLE}>
                  {LANGUAGE_LABELS[language]}
                </p>
                <LanguageArrow
                  direction={1}
                  onClick={() => {
                    const index = LANGUAGES.indexOf(language);
                    setLanguage(LANGUAGES[(index + 1) % LANGUAGES.length]);
                  }}
                />
              </div>

              <SettingsPrivacyRows t={t} onOpenCredits={() => setCreditsOpen(true)} />
              <SettingsAppVersion t={t} />
            </>
          ) : openPanel === "share" ? (
            <SharePanel />
          ) : (
            <AccessPanel onSignOutConfirmOpenChange={setAccessSignOutConfirm} />
          )}
        </WoodPanel>
      )}

      {creditsOpen ? <CreditsPanel onClose={() => setCreditsOpen(false)} /> : null}

      </div>
      )}

      <CloudCurtainTransition
        hidden={isPlaying}
        phase={curtainPhase}
        onClosingComplete={() => {
          setIsPlaying(false);
          setShowWorld(true);
          setCurtainPhase("open");
        }}
        onOpeningComplete={() => {
          setCurtainPhase("idle");
          setPressedMode(null);
        }}
      />

      {showWorld && (
        <div className="absolute inset-0 z-30 isolate">
          <WorldScreen
            onBack={() => {
              setShowWorld(false);
              setPressedMode(null);
              setCurtainPhase("idle");
            }}
            onEnter={(worldIndex) => {
              prepareEnterWorld(worldIndex);
              setPhaserBootStart("opening");

              playStageTrack(getStageIndex());
              setShowWorld(false);
              setIsPlaying(true);
            }}
          />
        </div>
      )}

      {isPlaying && !showWorld && (
        <div className="absolute inset-0 z-20" data-phaser-root>
          <PhaserGame
            bootStart={phaserBootStart}
            onExit={() => {
              setIsPlaying(false);
              setIsStartPressed(false);
              setIsTestamentOpen(false);
              setPressedMode(null);
              setShowWorld(false);
              setPhaserBootStart("default");
            }}
          />
        </div>
      )}

      {gridsOpen ? <GridBrowser onClose={() => setGridsOpen(false)} /> : null}

      <AppVersionGate homeUiActive={!isPlaying && !showWorld} />
    </div>
  );
}
