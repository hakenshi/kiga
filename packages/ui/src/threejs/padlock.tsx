"use client";

import { Mesh } from "three";
import ModelCanvas, { type AnimationProps, type ModelScene } from "./model-canvas";
import { glass } from "./glass";

interface PadlockSettings {
  /** Cor do vidro. */
  color: string;
  /** Abertura da haste, em graus. */
  angle?: number;
  /** Elevação em milímetros. */
  lift?: number;
}

export interface PadlockProps extends Omit<AnimationProps, "color">, PadlockSettings {}

function setup({ model, timeline }: ModelScene) {
  const shackle = model.getObjectByName("Shackle")!;
  const closed = shackle.position.y;
  const material = glass();
  model.traverse((part) => {
    if (part instanceof Mesh) part.material = material;
  });
  model.position.y = -0.011;
  const pose = { lift: 0, swing: 0 };
  timeline
    .to(pose, { lift: 1, duration: 0.11, ease: "power2.out" }, 0.1)
    .to(pose, { swing: 1, duration: 0.21, ease: "power2.inOut" }, 0.22)
    .to(pose, { swing: 0, duration: 0.21, ease: "power2.inOut" }, 0.57)
    .to(pose, { lift: 0, duration: 0.14, ease: "back.out(1.3)" }, 0.79)
    .to({}, { duration: 0.07 });

  return (settings: PadlockSettings) => {
    material.color.set(settings.color);
    shackle.position.y = closed + (pose.lift * (settings.lift ?? 16)) / 1000;
    shackle.rotation.y = (pose.swing * (settings.angle ?? 150) * Math.PI) / 180;
  };
}

export default function Padlock({
  duration = 5,
  color,
  angle,
  lift,
  ...props
}: PadlockProps) {
  return (
    <div className="relative">
      {/* O WebGL não enxerga o HTML: quem desfoca o que passa atrás do corpo é o CSS */}
      <div
        aria-hidden="true"
        className="absolute top-[49.6%] left-[29.9%] h-[42.4%] w-[40.2%] rounded-[5%/7%] backdrop-blur-[6px]"
      />
      <ModelCanvas
        className="relative"
        label="Cadeado de vidro"
        src="https://fz8cec3tm5.ufs.sh/f/aWPpToBkLNeIQvOvp9NZEomdqLFwgtIDQUkRK7zYileMGAju"
        view={[0.226, 0.154]}
        setup={setup}
        duration={duration}
        settings={{ color, angle, lift }}
        {...props}
      />
    </div>
  );
}
