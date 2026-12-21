import { DoubleSide, MeshPhysicalMaterial } from "three";

export interface GlassProps {
  color?: string;
  opacity?: number;
  roughness?: number;
}

export function glass() {
  return new MeshPhysicalMaterial({
    transparent: true,
    side: DoubleSide,
    clearcoat: 0.45,
    clearcoatRoughness: 0.2,
  });
}

export function tint(
  material: MeshPhysicalMaterial,
  { color = "#d6d6d6", opacity = 0.8, roughness = 0.33 }: GlassProps,
) {
  material.color.set(color);
  material.metalness = 0.6;
  material.opacity = opacity;
  material.roughness = roughness;
}
