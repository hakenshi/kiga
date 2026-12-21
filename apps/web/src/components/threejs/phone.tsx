"use client";

import { gsap } from "gsap";
import ModelCanvas, { type AnimationProps, type ModelScene } from "./model-canvas";
import Editor, {
  bindScreen,
  DEFAULT_NOTE_TEXT,
  type PhoneScreen,
} from "./phone-screen";

const CHAR_DELAY = 0.065;
const ENTER_DURATION = 0.45;
const HOLD_DURATION = 1.8;
const EXIT_DURATION = 0.4;

const easeEnter = gsap.parseEase("power2.out");
const easeExit = gsap.parseEase("power2.in");

interface PhraseSegment {
  text: string;
  start: number;
  end: number;
  typingDuration: number;
  exitOffset: number;
}

interface PhoneSettings {
  screen?: PhoneScreen;
  phrases: string[];
  /** Inclinação em graus. */
  tilt?: number;
  typing?: boolean;
  /** Incrementar para disparar o efeito de clique no botão Salvar. */
  saveSignal?: number;
  onPhraseChange?: (text: string) => void;
  onPhraseComplete?: (text: string) => void;
}

export interface PhoneProps extends AnimationProps {
  screen?: PhoneScreen;
  /** Frases que alternam em sequência mantendo a mesma velocidade por caractere. */
  texts?: string[];
  /** Inclinação em graus. */
  tilt?: number;
  typing?: boolean;
  /** Incrementar para disparar o efeito de clique no botão Salvar. */
  saveSignal?: number;
  onPhraseChange?: (text: string) => void;
  onPhraseComplete?: (text: string) => void;
}

function buildSegments(phrases: string[], typing: boolean) {
  const segments: PhraseSegment[] = [];
  let cursor = 0;

  for (const text of phrases) {
    const length = Array.from(text).length;
    const typingDuration = typing ? length * CHAR_DELAY : 0;
    const exitOffset = Math.max(ENTER_DURATION, typingDuration) + HOLD_DURATION;
    const end = exitOffset + EXIT_DURATION;

    segments.push({
      text,
      start: cursor,
      end: cursor + end,
      typingDuration,
      exitOffset,
    });
    cursor += end;
  }

  return { segments, totalDuration: cursor };
}

function setup({ model, canvas, timeline, camera, render }: ModelScene) {
  const display = bindScreen(model, canvas, render);
  let segments: PhraseSegment[] = [];
  let layoutKey = "";
  let lastNotified = "";
  let lastCompletedIndex = -1;
  let lastSaveSignal = 0;
  let lastSettings: PhoneSettings | undefined;
  const saveState = { value: 0 };
  let saveTween: gsap.core.Tween | undefined;

  camera.position.set(0, 0, 1);

  const applyFrame = (settings: PhoneSettings) => {
    const {
      screen,
      phrases,
      typing = true,
      tilt = -14,
      onPhraseChange,
      onPhraseComplete,
    } = settings;
    const nextKey = `${typing ? 1 : 0}:${phrases.map((text) => Array.from(text).length).join(",")}`;
    if (nextKey !== layoutKey) {
      layoutKey = nextKey;
      lastCompletedIndex = -1;
      const built = buildSegments(phrases, typing);
      segments = built.segments;
      timeline.clear().to({}, { duration: built.totalDuration }).totalTime(0, true);
    } else {
      for (let i = 0; i < segments.length; i++) {
        segments[i].text = phrases[i];
      }
    }

    model.rotation.set(0, -0.15, (tilt * Math.PI) / 180);

    const time = timeline.time();
    const index = segments.findIndex((segment) => time < segment.end);
    const activeIndex = index === -1 ? segments.length - 1 : index;
    const segment = segments[activeIndex];
    const local = Math.max(0, time - segment.start);

    if (segment.text !== lastNotified) {
      lastNotified = segment.text;
      onPhraseChange?.(segment.text);
    }

    const enter = easeEnter(Math.min(1, local / ENTER_DURATION));
    const typingProgress =
      typing && segment.typingDuration > 0
        ? Math.min(1, local / segment.typingDuration)
        : 1;

    if (typingProgress < 0.5 && lastCompletedIndex === activeIndex) {
      lastCompletedIndex = -1;
    } else if (typingProgress >= 1 && lastCompletedIndex !== activeIndex) {
      lastCompletedIndex = activeIndex;
      onPhraseComplete?.(segment.text);
    }
    const exit = easeExit(
      Math.max(0, Math.min(1, (local - segment.exitOffset) / EXIT_DURATION)),
    );

    const isLastPhrase = activeIndex === segments.length - 1;
    const hasNextCycle =
      timeline.repeat() < 0 || timeline.iteration() <= timeline.repeat();
    const fadeOut = !isLastPhrase || (hasNextCycle && !timeline.paused());

    const opacity = enter * (fadeOut ? 1 - exit : 1);
    const offsetY = (1 - enter) * 18 - (fadeOut ? exit * 8 : 0);

    display(screen, {
      text: segment.text,
      progress: typingProgress,
      opacity,
      offsetY,
      saving: saveState.value,
    });
  };

  return (settings: PhoneSettings) => {
    lastSettings = settings;
    const signal = settings.saveSignal ?? 0;
    if (signal !== lastSaveSignal) {
      lastSaveSignal = signal;
      if (signal > 0) {
        saveTween?.kill();
        saveState.value = 0.01;
        saveTween = gsap.to(saveState, {
          value: 1,
          duration: 0.65,
          ease: "none",
          onUpdate: () => {
            if (lastSettings) {
              applyFrame(lastSettings);
              render();
            }
          },
          onComplete: () => {
            saveState.value = 0;
            if (lastSettings) {
              applyFrame(lastSettings);
              render();
            }
          },
        });
      }
    }
    applyFrame(settings);
  };
}

export default function Phone({
  duration,
  screen,
  texts,
  tilt,
  typing = true,
  saveSignal,
  onPhraseChange,
  onPhraseComplete,
  ...props
}: PhoneProps) {
  const fallback =
    typeof screen === "object" && screen?.text !== undefined
      ? screen.text
      : DEFAULT_NOTE_TEXT;
  const phrases = texts && texts.length > 0 ? texts : [fallback];
  const { segments, totalDuration } = buildSegments(phrases, typing);
  const first = segments[0];
  const still =
    totalDuration > 0
      ? (first.exitOffset - HOLD_DURATION / 2) / totalDuration
      : 0.8;

  return (
    <ModelCanvas
      label="Editor do Kiga"
      src="/threejs/celular.glb"
      view={[0.118, 0.174]}
      setup={setup}
      duration={duration ?? totalDuration}
      settings={{
        screen,
        phrases,
        tilt,
        typing,
        saveSignal,
        onPhraseChange,
        onPhraseComplete,
      }}
      still={still}
      lightIntensity={0.8}
      {...props}
    >
      <Editor screen={screen} />
    </ModelCanvas>
  );
}
