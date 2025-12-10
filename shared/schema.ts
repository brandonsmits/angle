import { z } from "zod";

export const textElementSchema = z.object({
  hookText: z.string().max(100).default(""),
  supportingText: z.string().max(200).default(""),
  ctaText: z.string().max(50).default(""),
});

export type TextElement = z.infer<typeof textElementSchema>;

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
