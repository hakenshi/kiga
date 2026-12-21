"use client";

import { AnimationMixer, Mesh, MeshPhysicalMaterial } from "three";
import ModelCanvas, { type AnimationProps, type ModelScene } from "./model-canvas";
import { tint, type GlassProps } from "./glass";

interface DiarySettings extends GlassProps {
  /** Inclinação do diário aberto, em graus. */
  tilt?: number;
}

export interface DiaryProps extends AnimationProps, DiarySettings {}

function setup({ model, clips, timeline, camera }: ModelScene) {
  const book = model.children[0];
  book.position.set(0, 0, 0);
  camera.position.y = 0.054;
  const materials = new Set<MeshPhysicalMaterial>();
  model.traverse((part) => {
    if (part instanceof Mesh && part.material instanceof MeshPhysicalMaterial) {
      part.material.transmission = 0;
      part.material.transparent = true;
      materials.add(part.material);
    }
  });
  const mixer = new AnimationMixer(model);
  const [pages] = clips;
  mixer.clipAction(pages).play();
  const playhead = { time: 0 };
  timeline.to(playhead, { time: pages.duration, duration: 1, ease: "none" });

  return (settings: DiarySettings) => {
    book.rotation.set(((settings.tilt ?? 28) * Math.PI) / 180, 0, 0);
    materials.forEach((material) => tint(material, settings));
    mixer.setTime(playhead.time);
  };
}

export default function Diary({
  duration = 7,
  color = "#ede4d6",
  opacity,
  roughness,
  tilt,
  ...props
}: DiaryProps) {
  return (
    <ModelCanvas
      label="Diário de vidro aberto"
      src="/threejs/diario-animado.glb"
      view={[0.4, 0.26]}
      setup={setup}
      duration={duration}
      settings={{ color, opacity, roughness, tilt }}
      {...props}
    />
  );
}
