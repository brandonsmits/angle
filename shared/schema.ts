import { z } from "zod";

export const textElementSchema = z.object({
  hookText: z.string().max(100).default(""),
  supportingText: z.string().max(200).default(""),
  ctaText: z.string().max(100).default(""),
});

export type TextElement = z.infer<typeof textElementSchema>;

export const textStyleSchema = z.object({
  fontFamily: z.string().default("Inter"),
  fontSize: z.number().min(8).max(200).default(48),
  color: z.string().default("#ffffff"),
  textAlign: z.enum(["left", "center", "right"]).default("center"),
  fontWeight: z.enum(["normal", "bold"]).default("bold"),
});

export type TextStyle = z.infer<typeof textStyleSchema>;

export const textBackgroundStyleSchema = z.object({
  enabled: z.boolean().default(false),
  color: z.string().default("#000000"),
  opacity: z.number().min(0).max(1).default(0.5),
  paddingX: z.number().min(0).max(100).default(20),
  paddingY: z.number().min(0).max(100).default(10),
  borderRadius: z.number().min(0).max(50).default(8),
});

export type TextBackgroundStyle = z.infer<typeof textBackgroundStyleSchema>;

export const elementLayoutSchema = z.object({
  x: z.number().min(0).max(100).default(50),
  y: z.number().min(0).max(100).default(50),
  scale: z.number().min(0.25).max(4).default(1),
  style: textStyleSchema.default({}),
  background: textBackgroundStyleSchema.default({}),
  editedText: z.string().optional(),
});

export type ElementLayout = z.infer<typeof elementLayoutSchema>;

export const adLayoutSchema = z.object({
  hookLayout: elementLayoutSchema.default({ y: 35 }),
  supportingLayout: elementLayoutSchema.default({ y: 55 }),
  ctaLayout: elementLayoutSchema.default({ y: 75 }),
  logoLayout: z.object({
    x: z.number().min(0).max(100).default(90),
    y: z.number().min(0).max(100).default(90),
    scale: z.number().min(0.1).max(4).default(1),
  }).default({}),
  darkOverlayOpacity: z.number().min(0).max(1).default(0.4),
});

export type AdLayout = z.infer<typeof adLayoutSchema>;

export interface LayoutStore {
  [backgroundId: string]: {
    [combinationKey: string]: AdLayout;
  };
}

export function getCombinationKey(
  hookId: string | null,
  supportingId: string | null,
  ctaId: string | null
): string {
  return `${hookId || "draft"}_${supportingId || "draft"}_${ctaId || "draft"}`;
}

export interface QueuedTextItem {
  id: string;
  text: string;
}

export interface TextQueues {
  hooks: QueuedTextItem[];
  supportingTexts: QueuedTextItem[];
  ctas: QueuedTextItem[];
}

export interface DraftTexts {
  hookText: string;
  supportingText: string;
  ctaText: string;
}

export const logoPositionSchema = z.enum([
  "top-left",
  "top-right",
  "bottom-left",
  "bottom-right",
]);

export type LogoPosition = z.infer<typeof logoPositionSchema>;

export const adConfigSchema = z.object({
  textElements: textElementSchema,
  logoPosition: logoPositionSchema.default("bottom-right"),
});

export type AdConfig = z.infer<typeof adConfigSchema>;

export interface UploadedImage {
  id: string;
  url: string;
  name: string;
  file?: File;
}

export interface GeneratedAd {
  id: string;
  backgroundId: string;
  backgroundUrl: string;
  textElements: TextElement;
  logoUrl: string | null;
  logoPosition: LogoPosition;
  dataUrl?: string;
}

export const uploadResponseSchema = z.object({
  uploadURL: z.string(),
});

export type UploadResponse = z.infer<typeof uploadResponseSchema>;
