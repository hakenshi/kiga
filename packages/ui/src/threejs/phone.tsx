"use client";

import { gsap } from "gsap";
import ModelCanvas, {
  type AnimationProps,
  type ModelScene,
} from "./model-canvas";
import Editor, {
  bindScreen,
  DEFAULT_NOTE_TEXT,
  type Mood,
  type PhoneScreen,
} from "./phone-screen";

const CHAR_DELAY = 0.065;
const ENTER_DURATION = 0.45;
const HOLD_DURATION = 1.8;
const EXIT_DURATION = 0.4;
/** Ponto do clique em que o botão vira "Salvo ✓" (ver bindScreen). */
const SAVED_AT = 0.25;

const easeEnter = gsap.parseEase("power2.out");
const easeExit = gsap.parseEase("power2.in");

export interface PhoneNote {
  text: string;
  mood?: Mood;
  /** Horário no relógio do celular. */
  time?: string;
}

interface PhraseSegment {
  note: PhoneNote;
  start: number;
  end: number;
  typingDuration: number;
  exitOffset: number;
}

interface PhoneSettings {
  screen?: PhoneScreen;
  notes: PhoneNote[];
  /** Inclinação em graus. */
  tilt?: number;
  typing?: boolean;
  /** Incrementar para disparar o efeito de clique no botão Salvar. */
  saveSignal?: number;
  onPhraseChange?: (index: number) => void;
  onPhraseComplete?: (index: number) => void;
}

export interface PhoneProps extends AnimationProps {
  assetsUrl: string;
  screen?: PhoneScreen;
  /** Notas que alternam em sequência mantendo a mesma velocidade por caractere. */
  notes?: PhoneNote[];
  /** Inclinação em graus. */
  tilt?: number;
  typing?: boolean;
  /** Incrementar para disparar o efeito de clique no botão Salvar. */
  saveSignal?: number;
  onPhraseChange?: (index: number) => void;
  onPhraseComplete?: (index: number) => void;
}

function buildSegments(notes: PhoneNote[], typing: boolean) {
  const segments: PhraseSegment[] = [];
  let cursor = 0;

  for (const note of notes) {
    const length = Array.from(note.text).length;
    const typingDuration = typing ? length * CHAR_DELAY : 0;
    const exitOffset = Math.max(ENTER_DURATION, typingDuration) + HOLD_DURATION;
    const end = exitOffset + EXIT_DURATION;

    segments.push({
      note,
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
  let lastNotified = -1;
  let lastCompletedIndex = -1;
  let lastSaveSignal = 0;
  let lastSettings: PhoneSettings | undefined;
  const saveState = { value: 0 };
  let saveTween: gsap.core.Tween | undefined;

  camera.position.set(0, 0, 1);

  const applyFrame = (settings: PhoneSettings) => {
    const {
      screen,
      notes,
      typing = true,
      tilt = -14,
      onPhraseChange,
      onPhraseComplete,
    } = settings;
    const nextKey = `${typing ? 1 : 0}:${notes.map(({ text }) => Array.from(text).length).join(",")}`;
    if (nextKey !== layoutKey) {
      layoutKey = nextKey;
      lastCompletedIndex = -1;
      const built = buildSegments(notes, typing);
      segments = built.segments;
      timeline
        .clear()
        .to({}, { duration: built.totalDuration })
        .totalTime(0, true);
    } else {
      for (let i = 0; i < segments.length; i++) {
        segments[i].note = notes[i];
      }
    }

    model.rotation.set(0, -0.15, (tilt * Math.PI) / 180);

    const time = timeline.time();
    const index = segments.findIndex((segment) => time < segment.end);
    const activeIndex = index === -1 ? segments.length - 1 : index;
    const segment = segments[activeIndex];
    const local = Math.max(0, time - segment.start);

    if (activeIndex !== lastNotified) {
      lastNotified = activeIndex;
      saveState.value = 0;
      onPhraseChange?.(activeIndex);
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
      onPhraseComplete?.(activeIndex);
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
      ...segment.note,
      progress: typingProgress,
      opacity,
      offsetY,
      saving: saveState.value,
    });
  };

  return (settings: PhoneSettings) => {
    lastSettings = settings;
    applyFrame(settings);

    const signal = settings.saveSignal ?? 0;
    if (signal === lastSaveSignal) return;
    lastSaveSignal = signal;

    // Termina de escrever a frase atual antes de o botão virar "Salvo ✓"
    const from = timeline.time();
    const segment =
      segments.find(({ end }) => from < end) ?? segments[segments.length - 1];
    const target = gsap.utils.clamp(
      // Folga para o arredondamento do GSAP não deixar a última letra de fora
      segment.start + Math.max(ENTER_DURATION, segment.typingDuration) + 0.05,
      segment.start + segment.exitOffset,
      from,
    );

    saveTween?.kill();
    saveState.value = 0;
    saveTween = gsap.to(saveState, {
      value: 1,
      duration: 0.65,
      ease: "none",
      onUpdate: () => {
        const finish = Math.min(1, saveState.value / SAVED_AT);
        timeline.time(gsap.utils.interpolate(from, target, finish), true);
        if (lastSettings) applyFrame(lastSettings);
        render();
      },
    });
  };
}

export default function Phone({
  assetsUrl,
  duration,
  screen,
  notes: givenNotes,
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
  const notes =
    givenNotes && givenNotes.length > 0 ? givenNotes : [{ text: fallback }];
  const { segments, totalDuration } = buildSegments(notes, typing);
  const first = segments[0];
  const still =
    totalDuration > 0
      ? (first.exitOffset - HOLD_DURATION / 2) / totalDuration
      : 0.8;

  return (
    <ModelCanvas
      label="Editor do Kiga"
      src={`${assetsUrl}/celular.glb`}
      view={[0.118, 0.174]}
      setup={setup}
      duration={duration ?? totalDuration}
      settings={{
        screen,
        notes,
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
