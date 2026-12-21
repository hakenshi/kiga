"use client";

import { Mesh } from "three";
import ModelCanvas, { type AnimationProps, type ModelScene } from "./model-canvas";
import { glass, tint, type GlassProps } from "./glass";

interface PadlockSettings extends GlassProps {
  /** Abertura da haste, em graus. */
  angle?: number;
  /** Elevação em milímetros. */
  lift?: number;
}

export interface PadlockProps extends AnimationProps, PadlockSettings {}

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
    tint(material, settings);
    shackle.position.y = closed + (pose.lift * (settings.lift ?? 16)) / 1000;
    shackle.rotation.y = (pose.swing * (settings.angle ?? 150) * Math.PI) / 180;
  };
}

export default function Padlock({
  duration = 5,
  color,
  opacity,
  roughness,
  angle,
  lift,
  ...props
}: PadlockProps) {
  return (
    <ModelCanvas
      label="Cadeado de vidro"
      src="/threejs/cadeado.glb"
      view={[0.226, 0.154]}
      setup={setup}
      duration={duration}
      settings={{ color, opacity, roughness, angle, lift }}
      {...props}
    />
  );
}
