"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import { gsap } from "gsap";
import {
  useCallback,
  useEffect,
  useRef,
  type ComponentProps,
  type ReactNode,
  type RefObject,
} from "react";
import {
  DirectionalLight,
  Group,
  Mesh,
  OrthographicCamera,
  PMREMGenerator,
  Scene,
  WebGLRenderer,
  type AnimationClip,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const modelCanvasVariants = cva("block", {
  variants: {
    size: {
      xs: "w-32 shrink-0",
      sm: "w-48 shrink-0",
      md: "w-72 shrink-0",
      lg: "w-96 shrink-0",
      xl: "w-128 shrink-0",
      "2xl": "w-160 shrink-0",
      "3xl": "w-192 shrink-0",
      full: "w-full",
    },
  },
  defaultVariants: {
    size: "full",
  },
});

export type ModelCanvasSize =
  NonNullable<VariantProps<typeof modelCanvasVariants>["size"]> | number;

export interface AnimationProps extends Omit<
  ComponentProps<"canvas">,
  "children"
> {
  size?: ModelCanvasSize;
  autoplay?: boolean;
  /** Segundos por ciclo. */
  duration?: number;
  /** -1 repete indefinidamente. */
  repeat?: number;
  /** De 0 a 1. Quando informado, substitui a reprodução automática. */
  progress?: number;
  onStart?: () => void;
  onComplete?: () => void;
  timelineRef?: RefObject<gsap.core.Timeline | null>;
}

export interface ModelScene {
  model: Group;
  canvas: HTMLCanvasElement;
  clips: AnimationClip[];
  camera: OrthographicCamera;
  timeline: gsap.core.Timeline;
  render: () => void;
}

interface Props<T> extends AnimationProps {
  src?: string;
  label: string;
  view: [number, number];
  settings: T;
  setup: (scene: ModelScene) => (settings: T) => void;
  still?: number;
  lightIntensity?: number;
  children?: ReactNode;
}

function dispose(model: Group) {
  model.traverse((mesh) => {
    if (!(mesh instanceof Mesh)) return;
    mesh.geometry.dispose();
    const materials = Array.isArray(mesh.material)
      ? mesh.material
      : [mesh.material];
    for (const material of materials) {
      material.map?.dispose();
      material.dispose();
    }
  });
}

export default function ModelCanvas<T>({
  src,
  label,
  view: [width, height],
  settings,
  setup,
  still = 0,
  lightIntensity = 0.25,
  children,
  size = "full",
  autoplay,
  duration,
  repeat,
  progress,
  onStart,
  onComplete,
  timelineRef,
  className,
  style,
  ref,
  ...canvasProps
}: Props<T>) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const latest = useRef({
    settings,
    still,
    autoplay,
    duration,
    repeat,
    progress,
    onStart,
    onComplete,
    timelineRef,
  });
  const sync = useRef<() => void>(null);

  useEffect(() => {
    latest.current = {
      settings,
      still,
      autoplay,
      duration,
      repeat,
      progress,
      onStart,
      onComplete,
      timelineRef,
    };
    sync.current?.();
  }, [
    settings,
    still,
    autoplay,
    duration,
    repeat,
    progress,
    onStart,
    onComplete,
    timelineRef,
  ]);

  useEffect(() => {
    const element = canvas.current!;
    let cancelled = false;
    let cleanup: () => void;

    async function mount() {
      const gltf = src ? await new GLTFLoader().loadAsync(src) : null;
      const model = gltf?.scene ?? new Group();
      if (cancelled) return dispose(model);

      const renderer = new WebGLRenderer({
        canvas: element,
        alpha: true,
        antialias: true,
      });
      const scene = new Scene();
      const studio = new RoomEnvironment();
      const pmrem = new PMREMGenerator(renderer);
      const environment = pmrem.fromScene(studio, 0.025);
      scene.environment = environment.texture;
      scene.environmentIntensity = lightIntensity;
      studio.dispose();
      pmrem.dispose();
      const light = new DirectionalLight(0xffffff, 0.7);
      light.position.set(-3, 1, 0.5);
      scene.add(model, light);

      const camera = new OrthographicCamera(
        -width / 2,
        width / 2,
        height / 2,
        -height / 2,
        0.01,
        5,
      );
      camera.position.z = 1;
      const render = () => {
        if (!cancelled) renderer.render(scene, camera);
      };
      const timeline = gsap.timeline({ paused: true });
      const update = setup({
        model,
        canvas: element,
        clips: gltf?.animations ?? [],
        camera,
        timeline,
        render,
      });
      const draw = () => {
        update(latest.current.settings);
        render();
      };
      timeline.eventCallback("onStart", () => latest.current.onStart?.());
      timeline.eventCallback("onComplete", () => latest.current.onComplete?.());
      timeline.eventCallback("onUpdate", draw);

      const motion = matchMedia("(prefers-reduced-motion: reduce)");
      let visible = false;
      let prevShouldPlay: boolean | undefined;
      let boundRef: AnimationProps["timelineRef"];

      function apply() {
        const {
          still: currentStill,
          autoplay: currentAutoplay,
          duration: currentDuration = 1,
          progress: currentProgress,
          repeat: currentRepeat = -1,
          timelineRef: currentTimelineRef,
        } = latest.current;

        if (boundRef && boundRef !== currentTimelineRef)
          boundRef.current = null;
        boundRef = currentTimelineRef;
        if (boundRef) boundRef.current = timeline;

        update(latest.current.settings);

        const reduced = motion.matches && currentAutoplay === undefined;
        const controlled = currentProgress !== undefined;
        const shouldPlay =
          visible && (currentAutoplay ?? true) && !reduced && !controlled;

        if (timeline.repeat() !== currentRepeat) timeline.repeat(currentRepeat);
        if (timeline.duration() > 0) {
          timeline.timeScale(
            timeline.duration() / Math.max(0.01, currentDuration),
          );
        }

        if (controlled) {
          timeline.paused(true);
          timeline.progress(gsap.utils.clamp(0, 1, currentProgress), true);
          prevShouldPlay = false;
        } else if (reduced) {
          timeline.paused(true);
          timeline.progress(gsap.utils.clamp(0, 1, currentStill), true);
          prevShouldPlay = false;
        } else if (!visible) {
          timeline.paused(true);
          prevShouldPlay = false;
        } else if (shouldPlay !== prevShouldPlay) {
          timeline.paused(!shouldPlay);
          prevShouldPlay = shouldPlay;
        }
        draw();
      }

      sync.current = apply;
      const visibility = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        apply();
      });
      const resize = new ResizeObserver(([entry]) => {
        const { width: w, height: h } = entry.contentRect;
        if (!w || !h) return;
        const scale = Math.max(width / w, height / h) / 2;
        Object.assign(camera, {
          left: -w * scale,
          right: w * scale,
          top: h * scale,
          bottom: -h * scale,
        });
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(2, Math.max(1.5, devicePixelRatio)));
        renderer.setSize(w, h, false);
        draw();
      });
      visibility.observe(element);
      resize.observe(element);
      motion.addEventListener("change", apply);
      apply();
      cleanup = () => {
        sync.current = null;
        if (boundRef) boundRef.current = null;
        visibility.disconnect();
        resize.disconnect();
        motion.removeEventListener("change", apply);
        timeline.kill();
        dispose(model);
        environment.dispose();
        renderer.dispose();
      };
    }

    mount().catch((error) => {
      if (!cancelled) console.error(`Não foi possível exibir ${label}.`, error);
    });
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [src, width, height, setup, label, lightIntensity]);

  const setCanvasRef = useCallback(
    (node: HTMLCanvasElement | null) => {
      canvas.current = node;
      if (typeof ref === "function") {
        const cleanup = ref(node);
        if (typeof cleanup === "function") {
          return () => {
            canvas.current = null;
            cleanup();
          };
        }
      } else if (ref) {
        ref.current = node;
      }
    },
    [ref],
  );

  const isNumericSize = typeof size === "number";

  return (
    <canvas
      role="img"
      aria-label={label}
      {...canvasProps}
      ref={setCanvasRef}
      data-slot="model-canvas"
      data-size={isNumericSize ? undefined : size}
      className={cn(
        isNumericSize ? "block shrink-0" : modelCanvasVariants({ size }),
        className,
      )}
      style={{
        aspectRatio: `${width} / ${height}`,
        ...(isNumericSize ? { width: size } : undefined),
        ...style,
      }}
    >
      {children}
    </canvas>
  );
}

export { modelCanvasVariants };
