import { useThemeColors } from "@/components/theme-provider";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { Image } from "expo-image";
import * as ImageManipulator from "expo-image-manipulator";
import {
  Check,
  Maximize2,
  RotateCw,
  SlidersHorizontal,
  Square,
  X,
} from "lucide-react-native";
import React, { useRef, useState } from "react";
import { GestureResponderEvent, Modal, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type AspectPreset = "free" | "original" | "1:1" | "4:5" | "16:9";
type DragMode =
  "NONE" | "CENTER" | "TL" | "TR" | "BL" | "BR" | "T" | "B" | "L" | "R";

interface CropBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface ImageCropperModalProps {
  visible: boolean;
  uri: string | null;
  aspectRatio?: number;
  onClose: () => void;
  onComplete: (newUri: string) => void;
}

const MIN_CROP_SIZE = 56;
const CORNER_HIT_RADIUS = 44;
const EDGE_HIT_DISTANCE = 28;

const ASPECT_PRESETS: {
  id: AspectPreset;
  label: string;
  ratio: number | null;
}[] = [
  { id: "free", label: "Livre", ratio: null },
  { id: "original", label: "Original", ratio: null },
  { id: "1:1", label: "1:1", ratio: 1 },
  { id: "4:5", label: "4:5", ratio: 4 / 5 },
  { id: "16:9", label: "16:9", ratio: 16 / 9 },
];

function computeAspectCropBox(w: number, h: number, ratio: number): CropBox {
  let boxW = w;
  let boxH = boxW / ratio;
  if (boxH > h) {
    boxH = h;
    boxW = boxH * ratio;
  }
  return {
    x: (w - boxW) / 2,
    y: (h - boxH) / 2,
    w: boxW,
    h: boxH,
  };
}

function computeDisplaySize(
  stageW: number,
  stageH: number,
  natW: number,
  natH: number,
): { dispW: number; dispH: number } {
  const availW = Math.max(0, stageW - 40);
  const availH = Math.max(0, stageH - 40);
  if (availW <= 0 || availH <= 0 || natW <= 0 || natH <= 0) {
    return { dispW: 0, dispH: 0 };
  }

  const imgAspect = natW / natH;
  let dispW = availW;
  let dispH = availW / imgAspect;
  if (dispH > availH) {
    dispH = availH;
    dispW = availH * imgAspect;
  }
  return { dispW, dispH };
}

export default function ImageCropperModal({
  visible,
  uri,
  aspectRatio,
  onClose,
  onComplete,
}: ImageCropperModalProps) {
  const { top, bottom } = useSafeAreaInsets();
  const colors = useThemeColors();
  const [workingUri, setWorkingUri] = useState<string | null>(null);
  const [prevInputKey, setPrevInputKey] = useState<string>("");
  const [naturalSize, setNaturalSize] = useState({ width: 1, height: 1 });
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
  const [preset, setPreset] = useState<AspectPreset>("free");
  const [isProcessing, setIsProcessing] = useState(false);
  const [crop, setCrop] = useState<CropBox>({ x: 0, y: 0, w: 0, h: 0 });

  const dragSessionRef = useRef<{
    mode: DragMode;
    startX: number;
    startY: number;
    startCrop: CropBox;
  }>({
    mode: "NONE",
    startX: 0,
    startY: 0,
    startCrop: { x: 0, y: 0, w: 0, h: 0 },
  });

  const inputKey = `${uri ?? ""}::${aspectRatio ?? "free"}`;
  if (inputKey !== prevInputKey) {
    setPrevInputKey(inputKey);
    setWorkingUri(uri);
    setNaturalSize({ width: 1, height: 1 });
    setPreset("free");
  }

  const activeUri = workingUri ?? uri;

  const selectedPresetRatio =
    ASPECT_PRESETS.find((p) => p.id === preset)?.ratio ?? null;
  const activeRatio =
    aspectRatio && aspectRatio > 0 ? aspectRatio : selectedPresetRatio;

  const { dispW, dispH } = computeDisplaySize(
    stageSize.width,
    stageSize.height,
    naturalSize.width,
    naturalSize.height,
  );

  const applyAspectPreset = (
    targetPreset: AspectPreset,
    w = dispW,
    h = dispH,
  ) => {
    if (w <= 0 || h <= 0) return;

    if (aspectRatio && aspectRatio > 0) {
      setCrop(computeAspectCropBox(w, h, aspectRatio));
      return;
    }

    setPreset(targetPreset);
    if (targetPreset === "free" || targetPreset === "original") {
      setCrop({ x: 0, y: 0, w, h });
      return;
    }

    const found = ASPECT_PRESETS.find((p) => p.id === targetPreset);
    if (!found?.ratio) return;

    setCrop(computeAspectCropBox(w, h, found.ratio));
  };

  const clamp = (val: number, min: number, max: number) =>
    Math.min(max, Math.max(min, val));

  const detectDragMode = (lx: number, ly: number, c: CropBox): DragMode => {
    const dist = (x1: number, y1: number, x2: number, y2: number) =>
      Math.hypot(x1 - x2, y1 - y2);

    if (dist(lx, ly, c.x, c.y) <= CORNER_HIT_RADIUS) return "TL";
    if (dist(lx, ly, c.x + c.w, c.y) <= CORNER_HIT_RADIUS) return "TR";
    if (dist(lx, ly, c.x, c.y + c.h) <= CORNER_HIT_RADIUS) return "BL";
    if (dist(lx, ly, c.x + c.w, c.y + c.h) <= CORNER_HIT_RADIUS) return "BR";

    const inX =
      lx >= c.x - EDGE_HIT_DISTANCE && lx <= c.x + c.w + EDGE_HIT_DISTANCE;
    const inY =
      ly >= c.y - EDGE_HIT_DISTANCE && ly <= c.y + c.h + EDGE_HIT_DISTANCE;

    if (inX && Math.abs(ly - c.y) <= EDGE_HIT_DISTANCE) return "T";
    if (inX && Math.abs(ly - (c.y + c.h)) <= EDGE_HIT_DISTANCE) return "B";
    if (inY && Math.abs(lx - c.x) <= EDGE_HIT_DISTANCE) return "L";
    if (inY && Math.abs(lx - (c.x + c.w)) <= EDGE_HIT_DISTANCE) return "R";

    if (lx >= c.x && lx <= c.x + c.w && ly >= c.y && ly <= c.y + c.h) {
      return "CENTER";
    }

    return "NONE";
  };

  const handleResponderGrant = (e: GestureResponderEvent) => {
    const lx = e.nativeEvent.locationX;
    const ly = e.nativeEvent.locationY;
    const mode = detectDragMode(lx, ly, crop);

    dragSessionRef.current = {
      mode,
      startX: e.nativeEvent.pageX,
      startY: e.nativeEvent.pageY,
      startCrop: { ...crop },
    };
  };

  const handleResponderMove = (e: GestureResponderEvent) => {
    const { mode, startX, startY, startCrop: s } = dragSessionRef.current;
    if (mode === "NONE") return;

    const dx = e.nativeEvent.pageX - startX;
    const dy = e.nativeEvent.pageY - startY;

    if (mode === "CENTER") {
      const nextX = clamp(s.x + dx, 0, Math.max(0, dispW - s.w));
      const nextY = clamp(s.y + dy, 0, Math.max(0, dispH - s.h));
      setCrop({ x: nextX, y: nextY, w: s.w, h: s.h });
      return;
    }

    if (activeRatio && activeRatio > 0) {
      const r = activeRatio;
      const minH = Math.min(MIN_CROP_SIZE, dispH, dispW / r);
      const minW = minH * r;

      if (mode === "BR") {
        const maxW = Math.min(dispW - s.x, (dispH - s.y) * r);
        const deltaW = Math.abs(dx) >= Math.abs(dy * r) ? dx : dy * r;
        const w = clamp(s.w + deltaW, minW, maxW);
        setCrop({ x: s.x, y: s.y, w, h: w / r });
        return;
      }

      if (mode === "BL") {
        const ax = s.x + s.w;
        const ay = s.y;
        const maxW = Math.min(ax, (dispH - ay) * r);
        const deltaW = Math.abs(dx) >= Math.abs(dy * r) ? -dx : dy * r;
        const w = clamp(s.w + deltaW, minW, maxW);
        setCrop({ x: ax - w, y: ay, w, h: w / r });
        return;
      }

      if (mode === "TR") {
        const ax = s.x;
        const ay = s.y + s.h;
        const maxW = Math.min(dispW - ax, ay * r);
        const deltaW = Math.abs(dx) >= Math.abs(dy * r) ? dx : -dy * r;
        const w = clamp(s.w + deltaW, minW, maxW);
        const h = w / r;
        setCrop({ x: ax, y: ay - h, w, h });
        return;
      }

      if (mode === "TL") {
        const ax = s.x + s.w;
        const ay = s.y + s.h;
        const maxW = Math.min(ax, ay * r);
        const deltaW = Math.abs(dx) >= Math.abs(dy * r) ? -dx : -dy * r;
        const w = clamp(s.w + deltaW, minW, maxW);
        const h = w / r;
        setCrop({ x: ax - w, y: ay - h, w, h });
        return;
      }

      if (mode === "R" || mode === "L") {
        const cy = s.y + s.h / 2;
        const maxWFromY = Math.min(cy, dispH - cy) * 2 * r;
        if (mode === "R") {
          const maxW = Math.min(dispW - s.x, maxWFromY);
          const w = clamp(s.w + dx, minW, maxW);
          const h = w / r;
          setCrop({ x: s.x, y: cy - h / 2, w, h });
        } else {
          const ax = s.x + s.w;
          const maxW = Math.min(ax, maxWFromY);
          const w = clamp(s.w - dx, minW, maxW);
          const h = w / r;
          setCrop({ x: ax - w, y: cy - h / 2, w, h });
        }
        return;
      }

      if (mode === "B" || mode === "T") {
        const cx = s.x + s.w / 2;
        const maxWFromX = Math.min(cx, dispW - cx) * 2;
        if (mode === "B") {
          const maxW = Math.min(maxWFromX, (dispH - s.y) * r);
          const w = clamp((s.h + dy) * r, minW, maxW);
          const h = w / r;
          setCrop({ x: cx - w / 2, y: s.y, w, h });
        } else {
          const ay = s.y + s.h;
          const maxW = Math.min(maxWFromX, ay * r);
          const w = clamp((s.h - dy) * r, minW, maxW);
          const h = w / r;
          setCrop({ x: cx - w / 2, y: ay - h, w, h });
        }
        return;
      }
    }

    let nextX = s.x;
    let nextY = s.y;
    let nextW = s.w;
    let nextH = s.h;

    if (mode === "TL" || mode === "L" || mode === "BL") {
      nextX = clamp(s.x + dx, 0, s.x + s.w - MIN_CROP_SIZE);
      nextW = s.w - (nextX - s.x);
    }
    if (mode === "TR" || mode === "R" || mode === "BR") {
      nextW = clamp(s.w + dx, MIN_CROP_SIZE, dispW - s.x);
    }
    if (mode === "TL" || mode === "T" || mode === "TR") {
      nextY = clamp(s.y + dy, 0, s.y + s.h - MIN_CROP_SIZE);
      nextH = s.h - (nextY - s.y);
    }
    if (mode === "BL" || mode === "B" || mode === "BR") {
      nextH = clamp(s.h + dy, MIN_CROP_SIZE, dispH - s.y);
    }

    setCrop({ x: nextX, y: nextY, w: nextW, h: nextH });
  };

  const handleRotate = async () => {
    if (!activeUri || isProcessing) return;
    setIsProcessing(true);
    try {
      const rotated = await ImageManipulator.manipulateAsync(
        activeUri,
        [{ rotate: 90 }],
        { compress: 1, format: ImageManipulator.SaveFormat.PNG },
      );
      setWorkingUri(rotated.uri);
      setNaturalSize({ width: rotated.width, height: rotated.height });
      if (!aspectRatio) {
        setPreset("free");
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleConfirm = async () => {
    if (!activeUri || isProcessing || dispW <= 0 || dispH <= 0) return;

    const isFullCrop =
      Math.abs(crop.x) < 2 &&
      Math.abs(crop.y) < 2 &&
      Math.abs(crop.w - dispW) < 2 &&
      Math.abs(crop.h - dispH) < 2;

    if (isFullCrop) {
      onComplete(activeUri);
      return;
    }

    setIsProcessing(true);
    try {
      const scaleX = naturalSize.width / dispW;
      const scaleY = naturalSize.height / dispH;

      const originX = clamp(
        Math.round(crop.x * scaleX),
        0,
        Math.max(0, naturalSize.width - 1),
      );
      const originY = clamp(
        Math.round(crop.y * scaleY),
        0,
        Math.max(0, naturalSize.height - 1),
      );
      const width = clamp(
        Math.round(crop.w * scaleX),
        1,
        naturalSize.width - originX,
      );
      const height = clamp(
        Math.round(crop.h * scaleY),
        1,
        naturalSize.height - originY,
      );

      const cropped = await ImageManipulator.manipulateAsync(
        activeUri,
        [{ crop: { originX, originY, width, height } }],
        { compress: 1, format: ImageManipulator.SaveFormat.PNG },
      );
      onComplete(cropped.uri);
    } finally {
      setIsProcessing(false);
    }
  };

  if (!activeUri) return null;

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={false}
      onRequestClose={onClose}
    >
      <VStack
        className="flex-1 bg-background"
        style={{ paddingTop: top + 8, paddingBottom: bottom + 12 }}
      >
        {/* Top Studio Bar */}
        <HStack className="px-4 py-2.5 items-center justify-between bg-card border-b border-border/90">
          <Pressable
            onPress={onClose}
            hitSlop={10}
            className="w-10 h-10 rounded-full bg-secondary items-center justify-center active:opacity-75"
          >
            <X size={18} color={colors.foreground} />
          </Pressable>

          <VStack className="items-center">
            <Text variant="heading" size="base">
              Ajustar imagem
            </Text>
            <Text variant="secondary" size="xs">
              Arraste para posicionar ou redimensionar
            </Text>
          </VStack>

          <Pressable
            onPress={handleConfirm}
            disabled={isProcessing || dispW <= 0}
            className="h-10 px-4 rounded-full bg-primary flex-row items-center justify-center gap-1.5 active:opacity-85 disabled:opacity-50"
          >
            <Check size={16} color={colors.primaryForeground} />
            <Text className="text-primary-foreground" size="sm" weight="bold">
              Aplicar
            </Text>
          </Pressable>
        </HStack>

        {/* Interactive Crop Stage */}
        <View
          className="flex-1 items-center justify-center bg-secondary"
          onLayout={(e) => {
            const { width, height } = e.nativeEvent.layout;
            setStageSize({ width, height });
          }}
        >
          {dispW > 0 && dispH > 0 && (
            <View
              onStartShouldSetResponder={() => true}
              onMoveShouldSetResponder={() => true}
              onResponderTerminationRequest={() => false}
              onResponderGrant={handleResponderGrant}
              onResponderMove={handleResponderMove}
              style={{
                width: dispW,
                height: dispH,
                backgroundColor: "#FFFFFF",
              }}
              className="relative"
            >
              <Image
                source={{ uri: activeUri }}
                allowDownscaling={false}
                transition={0}
                style={{ width: dispW, height: dispH }}
                contentFit="contain"
                onLoad={(e) => {
                  const nw = e.source.width || 1;
                  const nh = e.source.height || 1;
                  setNaturalSize({ width: nw, height: nh });

                  const { dispW: w, dispH: h } = computeDisplaySize(
                    stageSize.width,
                    stageSize.height,
                    nw,
                    nh,
                  );
                  if (w > 0 && h > 0) {
                    setCrop(
                      aspectRatio && aspectRatio > 0
                        ? computeAspectCropBox(w, h, aspectRatio)
                        : { x: 0, y: 0, w, h },
                    );
                  }
                }}
              />

              {/* Outside Scrim Masks (Top, Bottom, Left, Right) */}
              <View
                pointerEvents="none"
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: dispW,
                  height: crop.y,
                  backgroundColor: "rgba(22, 24, 29, 0.52)",
                }}
              />
              <View
                pointerEvents="none"
                style={{
                  position: "absolute",
                  top: crop.y + crop.h,
                  left: 0,
                  width: dispW,
                  height: Math.max(0, dispH - (crop.y + crop.h)),
                  backgroundColor: "rgba(22, 24, 29, 0.52)",
                }}
              />
              <View
                pointerEvents="none"
                style={{
                  position: "absolute",
                  top: crop.y,
                  left: 0,
                  width: crop.x,
                  height: crop.h,
                  backgroundColor: "rgba(22, 24, 29, 0.52)",
                }}
              />
              <View
                pointerEvents="none"
                style={{
                  position: "absolute",
                  top: crop.y,
                  left: crop.x + crop.w,
                  width: Math.max(0, dispW - (crop.x + crop.w)),
                  height: crop.h,
                  backgroundColor: "rgba(22, 24, 29, 0.52)",
                }}
              />

              {/* Active Crop Box with Rule-of-Thirds Grid */}
              <View
                pointerEvents="none"
                style={{
                  position: "absolute",
                  left: crop.x,
                  top: crop.y,
                  width: crop.w,
                  height: crop.h,
                  borderWidth: 2,
                  borderColor: "#16181D",
                }}
              >
                {/* Vertical Thirds */}
                <View
                  style={{
                    position: "absolute",
                    left: "33.33%",
                    top: 0,
                    bottom: 0,
                    width: 1,
                    backgroundColor: "rgba(22, 24, 29, 0.25)",
                  }}
                />
                <View
                  style={{
                    position: "absolute",
                    left: "66.66%",
                    top: 0,
                    bottom: 0,
                    width: 1,
                    backgroundColor: "rgba(22, 24, 29, 0.25)",
                  }}
                />
                {/* Horizontal Thirds */}
                <View
                  style={{
                    position: "absolute",
                    top: "33.33%",
                    left: 0,
                    right: 0,
                    height: 1,
                    backgroundColor: "rgba(22, 24, 29, 0.25)",
                  }}
                />
                <View
                  style={{
                    position: "absolute",
                    top: "66.66%",
                    left: 0,
                    right: 0,
                    height: 1,
                    backgroundColor: "rgba(22, 24, 29, 0.25)",
                  }}
                />

                {/* Corner Handles */}
                <View
                  style={{
                    position: "absolute",
                    top: -3,
                    left: -3,
                    width: 22,
                    height: 22,
                    borderTopWidth: 4,
                    borderLeftWidth: 4,
                    borderColor: "#16181D",
                  }}
                />
                <View
                  style={{
                    position: "absolute",
                    top: -3,
                    right: -3,
                    width: 22,
                    height: 22,
                    borderTopWidth: 4,
                    borderRightWidth: 4,
                    borderColor: "#16181D",
                  }}
                />
                <View
                  style={{
                    position: "absolute",
                    bottom: -3,
                    left: -3,
                    width: 22,
                    height: 22,
                    borderBottomWidth: 4,
                    borderLeftWidth: 4,
                    borderColor: "#16181D",
                  }}
                />
                <View
                  style={{
                    position: "absolute",
                    bottom: -3,
                    right: -3,
                    width: 22,
                    height: 22,
                    borderBottomWidth: 4,
                    borderRightWidth: 4,
                    borderColor: "#16181D",
                  }}
                />
              </View>
            </View>
          )}
        </View>

        {/* Bottom Studio Controls */}
        <VStack
          space="md"
          className="px-5 pt-3 bg-card border-t border-border/90"
        >
          {/* Quick Actions: Rotate & Reset */}
          <HStack className="justify-center items-center gap-3">
            <Pressable
              onPress={handleRotate}
              disabled={isProcessing}
              className="flex-row items-center gap-2 px-4 py-2 rounded-full bg-secondary border border-border/85 active:opacity-75"
            >
              <RotateCw size={15} color={colors.foreground} />
              <Text variant="body" size="xs" weight="medium">
                Girar 90°
              </Text>
            </Pressable>

            <Pressable
              onPress={() => applyAspectPreset("original")}
              disabled={isProcessing}
              className="flex-row items-center gap-2 px-4 py-2 rounded-full bg-secondary border border-border/85 active:opacity-75"
            >
              <Maximize2 size={15} color={colors.mutedForeground} />
              <Text variant="secondary" size="xs" weight="medium">
                Centralizar
              </Text>
            </Pressable>
          </HStack>

          {/* Aspect Ratio Preset Pills (hidden when aspectRatio is fixed by caller) */}
          {!aspectRatio && (
            <HStack className="justify-between items-center bg-secondary p-1.5 rounded-2xl border border-border/85">
              {ASPECT_PRESETS.map((item) => {
                const isSelected = preset === item.id;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => applyAspectPreset(item.id)}
                    className={`flex-1 py-2 rounded-xl items-center justify-center flex-row gap-1 ${
                      isSelected ? "bg-primary" : "bg-transparent"
                    }`}
                  >
                    {item.id === "free" ? (
                      <SlidersHorizontal
                        size={12}
                        color={
                          isSelected
                            ? colors.primaryForeground
                            : colors.mutedForeground
                        }
                      />
                    ) : item.id === "1:1" ? (
                      <Square
                        size={12}
                        color={
                          isSelected
                            ? colors.primaryForeground
                            : colors.mutedForeground
                        }
                      />
                    ) : null}
                    <Text
                      variant="secondary"
                      size="xs"
                      weight={isSelected ? "bold" : "medium"}
                      className={
                        isSelected
                          ? "text-primary-foreground"
                          : "text-muted-foreground"
                      }
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </HStack>
          )}
        </VStack>
      </VStack>
    </Modal>
  );
}
