"use client";

import { DoubleSide, Mesh, MeshBasicMaterial } from "three";
import ModelCanvas, { type AnimationProps, type ModelScene } from "./model-canvas";

interface GlassCordsSettings {
  color?: string;
  opacity?: number;
  /** Amplitude do giro em graus. */
  amplitude?: number;
  spread?: number;
  /** Espessura de cada fio em milímetros. */
  thickness?: number;
}

export interface GlassCordsProps extends AnimationProps, GlassCordsSettings {}

function setup({ model, timeline }: ModelScene) {
  const cords = model.getObjectByName("Cords") as Mesh;
  const material = new MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
  });
  cords.material = material;
  const positions = cords.geometry.getAttribute("position");
  const normals = cords.geometry.getAttribute("normal");
  const original = positions.array.slice();
  let previousThickness = 0.195;
  const wave = { angle: 0 };
  timeline
    .to(wave, { angle: 1, duration: 0.25, ease: "sine.out" })
    .to(wave, { angle: -1, duration: 0.5, ease: "sine.inOut" })
    .to(wave, { angle: 0, duration: 0.25, ease: "sine.in" });

  return ({
    color = "#ffffff",
    opacity = 0.46,
    amplitude = 24,
    spread = 1,
    thickness = 0.42,
  }: GlassCordsSettings) => {
    if (previousThickness !== thickness) {
      const offset = (thickness - 0.195) / 2000;
      for (let i = 0; i < original.length; i++) {
        positions.array[i] = original[i] + normals.array[i] * offset;
      }
      positions.needsUpdate = true;
      previousThickness = thickness;
    }
    material.color.set(color);
    material.opacity = opacity;
    cords.rotation.x = (wave.angle * amplitude * Math.PI) / 180;
    cords.scale.y = spread;
  };
}

export default function GlassCords({
  duration = 12,
  color,
  opacity,
  amplitude,
  spread,
  thickness,
  ...props
}: GlassCordsProps) {
  return (
    <ModelCanvas
      label="Cordas de vidro"
      src="https://fz8cec3tm5.ufs.sh/f/aWPpToBkLNeIoFqxU80G0ThePSjNZ3FKUkvH2RqYtAcI5nQC"
      view={[0.342, 0.1197]}
      setup={setup}
      duration={duration}
      settings={{ color, opacity, amplitude, spread, thickness }}
      {...props}
    />
  );
}
