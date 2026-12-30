"use client";

import ModelCanvas, {
  type AnimationProps,
  type ModelScene,
} from "./model-canvas";
import Editor, {
  bindScreen,
  type EditorProps,
  type PhoneScreen,
} from "./phone-screen";

interface ResolvedPhoneFanSettings {
  left: PhoneScreen;
  center: PhoneScreen;
  right: PhoneScreen;
  angle?: number;
  spread?: number;
}

export interface PhoneFanProps extends AnimationProps {
  assetsUrl: string;
  left?: PhoneScreen;
  center?: PhoneScreen;
  right?: PhoneScreen;
  /** Frases dos celulares na ordem: esquerda, centro e direita. */
  texts?: [string?, string?, string?];
  angle?: number;
  spread?: number;
}

const storm: EditorProps = {
  background: "#0b1324",
  foreground: "#e6f1ff",
  primary: "#38bdf8",
};
const sunset: EditorProps = {
  background: "#faf2e8",
  foreground: "#261812",
  primary: "#c94a1a",
  primaryForeground: "#fff",
};

function resolveScreen(
  base: EditorProps,
  screen?: PhoneScreen,
  text?: string,
): PhoneScreen {
  if (typeof screen === "string") return screen;
  return {
    ...base,
    ...(text !== undefined ? { text } : undefined),
    ...screen,
  };
}

function setup({ model, canvas, timeline, camera, render }: ModelScene) {
  const center = model.children[0];
  const left = center.clone();
  const right = center.clone();
  model.add(left, right);
  const displays = [left, right, center].map((item, i) =>
    bindScreen(item, canvas, render, i),
  );
  camera.position.y = 0.018;
  const fan = { open: 0 };
  timeline.to(fan, { open: 1, duration: 1, ease: "power3.out" });

  return ({ angle = 12, spread = 1, ...screens }: ResolvedPhoneFanSettings) => {
    const x = 0.0195 * spread * fan.open;
    const y = -0.025 * fan.open;
    left.position.set(-x, y, -0.04);
    right.position.set(x, y, -0.02);
    left.rotation.z = (fan.open * angle * Math.PI) / 180;
    right.rotation.z = -left.rotation.z;
    displays[0](screens.left);
    displays[1](screens.right);
    displays[2](screens.center);
  };
}

export default function PhoneFan({
  assetsUrl,
  duration = 1.2,
  repeat = 0,
  left,
  center,
  right,
  texts,
  angle,
  spread,
  ...props
}: PhoneFanProps) {
  const leftScreen = resolveScreen(storm, left, texts?.[0]);
  const centerScreen = resolveScreen({}, center, texts?.[1]);
  const rightScreen = resolveScreen(sunset, right, texts?.[2]);

  return (
    <ModelCanvas
      label="Três celulares com os temas do Kiga"
      src={`${assetsUrl}/celular.glb`}
      view={[0.151, 0.128]}
      setup={setup}
      duration={duration}
      repeat={repeat}
      settings={{
        left: leftScreen,
        center: centerScreen,
        right: rightScreen,
        angle,
        spread,
      }}
      still={1}
      lightIntensity={0.8}
      {...props}
    >
      <Editor screen={leftScreen} />
      <Editor screen={rightScreen} />
      <Editor screen={centerScreen} />
    </ModelCanvas>
  );
}
