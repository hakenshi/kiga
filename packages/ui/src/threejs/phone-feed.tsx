"use client";

import ModelCanvas, { type AnimationProps, type ModelScene } from "./model-canvas";
import {
  bindScreen,
  FeedScreen,
  type FeedPost,
  type FeedScreenProps,
} from "./phone-screen";

interface PhoneFeedSettings {
  postsKey: string;
  animateTop: boolean;
  tilt?: number;
  screen?: Omit<FeedScreenProps, "posts">;
}

export interface PhoneFeedProps extends AnimationProps {
  posts: FeedPost[];
  /** Anima a entrada do card do topo (post recém-salvo). */
  animateTop?: boolean;
  /** Inclinação em graus. Padrão: 0 (reto). */
  tilt?: number;
  screen?: Omit<FeedScreenProps, "posts">;
}

function setup({ model, canvas, timeline, camera, render }: ModelScene) {
  const display = bindScreen(model, canvas, render);
  const card = { progress: 0 };
  let lastKey: string | null = null;

  camera.position.set(0, 0, 1);
  timeline.to(card, { progress: 1, duration: 1, ease: "power3.out" });

  return ({ postsKey, animateTop, tilt = 0, screen }: PhoneFeedSettings) => {
    if (postsKey !== lastKey) {
      lastKey = postsKey;
      if (animateTop) {
        card.progress = 0;
        if (timeline.paused()) timeline.progress(0, true);
        else timeline.play(0);
      } else {
        card.progress = 1;
        timeline.progress(1, true);
      }
    }

    model.rotation.set(0, 0, (tilt * Math.PI) / 180);

    const progress = animateTop ? card.progress : 1;
    display(screen, {
      version: postsKey,
      opacity: progress,
      offsetY: (1 - progress) * -28,
    });
  };
}

export default function PhoneFeed({
  duration = 0.7,
  repeat = 0,
  posts,
  animateTop = false,
  tilt = 0,
  screen,
  ...props
}: PhoneFeedProps) {
  const postsKey = posts.map((post) => post.text).join("\0");

  return (
    <ModelCanvas
      label="Feed do Kiga"
      src="https://fz8cec3tm5.ufs.sh/f/aWPpToBkLNeI8rJlLcsQaWXslRfiHhx2v3qz8IbFcOUe5Amw"
      view={[0.09, 0.168]}
      setup={setup}
      duration={duration}
      repeat={repeat}
      settings={{ postsKey, animateTop, tilt, screen }}
      still={1}
      lightIntensity={0.8}
      {...props}
    >
      <FeedScreen posts={posts} {...screen} />
    </ModelCanvas>
  );
}
