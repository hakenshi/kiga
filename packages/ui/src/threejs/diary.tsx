"use client";

import { gsap } from "gsap";
import {
  AnimationClip,
  AnimationMixer,
  type BufferGeometry,
  Color,
  FrontSide,
  Mesh,
  MeshPhysicalMaterial,
} from "three";
import ModelCanvas, {
  type AnimationProps,
  type ModelScene,
} from "./model-canvas";
import { glassPaper } from "./glass";

const PAPER = new Color("#ede4d6");
const COVER_OPACITY = 0.08;
/** O miolo tem várias camadas que se somam, por isso fica bem abaixo da folha solta. */
const BLOCK_OPACITY = 0.07;
const LEAF_OPACITY = 0.26;

/** No clipe, cada folha começa a virar 0,958s depois da anterior e leva 1,54s. */
const TURN_START = 1.75;
const TURN_STAGGER = 0.958;
const TURN_LENGTH = 1.54;

const fade = gsap.parseEase("sine.inOut");
const turn = gsap.parseEase("sine.inOut");
const between = (start: number, end: number, value: number) =>
  gsap.utils.clamp(0, 1, (value - start) / (end - start));

interface DiarySettings {
  /** Cor do tema, misturada ao tom do papel. */
  color: string;
  /** Inclinação do diário aberto, em graus. */
  tilt?: number;
}

export interface DiaryProps
  extends Omit<AnimationProps, "color">, DiarySettings {
  assetsUrl: string;
}

function setup({ model, clips, timeline, camera }: ModelScene) {
  const book = model.children[0];
  book.position.set(0, 0, 0);
  // Espelhado: no GLB as folhas viram da direita para a esquerda
  book.scale.x = -1;
  camera.position.y = 0.054;
  const themeColor = new Color();
  const materials = new Set<MeshPhysicalMaterial>();
  model.traverse((part) => {
    if (part instanceof Mesh && part.material instanceof MeshPhysicalMaterial) {
      const isLeaf = part.parent!.name.startsWith("Folha");
      // Cada folha tem a própria transparência, então não pode dividir o material com as outras
      if (isLeaf) {
        part.material = part.material.clone();
        part.material.side = FrontSide;
        part.material.depthWrite = false;
        part.renderOrder = 1;
      }
      glassPaper(
        part.material,
        part.name.startsWith("Capa") ? COVER_OPACITY : BLOCK_OPACITY,
      );
      materials.add(part.material);
    }
  });

  const mixer = new AnimationMixer(model);
  const [pages] = clips;
  const leaves = book.children
    .filter((part) => part.name.startsWith("Folha"))
    .map((leaf, index, { length }) => {
      const meshes = leaf.children as Mesh<
        BufferGeometry,
        MeshPhysicalMaterial
      >[];
      const tracks = pages.tracks.filter((track) =>
        meshes.some((mesh) => track.name.startsWith(`${mesh.name}.`)),
      );
      const action = mixer
        .clipAction(new AnimationClip(leaf.name, pages.duration, tracks))
        .play();
      return {
        leaf,
        meshes,
        action,
        start: TURN_START + index * TURN_STAGGER,
        phase: index / length,
      };
    });

  const playhead = { cycle: 0 };
  timeline.to(playhead, { cycle: 1, duration: 1, ease: "none" });

  return (settings: DiarySettings) => {
    book.rotation.set(((settings.tilt ?? 28) * Math.PI) / 180, 0, 0);
    materials.forEach((material) =>
      material.color.copy(PAPER).lerp(themeColor.set(settings.color), 0.75),
    );

    // As folhas se revezam sem parar: uma só surge ou se dissolve enquanto outra está no ar
    leaves.forEach(({ leaf, meshes, action, start, phase }) => {
      const moment = (playhead.cycle - phase + 1) % 1;
      const presence =
        fade(between(0, 0.2, moment)) * (1 - fade(between(0.64, 0.96, moment)));
      action.time = start + turn(between(0.2, 0.62, moment)) * TURN_LENGTH;
      leaf.visible = presence > 0;
      meshes.forEach((mesh) => {
        mesh.material.opacity = LEAF_OPACITY * presence;
      });
    });
    mixer.update(0);
  };
}

export default function Diary({
  assetsUrl,
  duration = 8,
  color,
  tilt,
  ...props
}: DiaryProps) {
  return (
    <ModelCanvas
      label="Diário de vidro aberto"
      src={`${assetsUrl}/diario-animado.glb`}
      view={[0.4, 0.26]}
      setup={setup}
      duration={duration}
      settings={{ color, tilt }}
      {...props}
    />
  );
}
