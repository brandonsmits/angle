import type { TextElement, LogoPosition, AdLayout, ElementLayout } from "@shared/schema";

export interface RenderAdOptions {
  canvas: HTMLCanvasElement;
  backgroundImage: HTMLImageElement | null;
  logoImage: HTMLImageElement | null;
  textElements: TextElement;
  logoPosition: LogoPosition;
  layout?: AdLayout;
}

export function renderAdToCanvas({
  canvas,
  backgroundImage,
  logoImage,
  textElements,
  logoPosition,
  layout,
}: RenderAdOptions): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const defaultWidth = 1200;
  const defaultHeight = 628;

  if (backgroundImage) {
    canvas.width = backgroundImage.naturalWidth;
    canvas.height = backgroundImage.naturalHeight;
  } else {
    canvas.width = defaultWidth;
    canvas.height = defaultHeight;
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (backgroundImage) {
    ctx.drawImage(backgroundImage, 0, 0);
  } else {
    ctx.fillStyle = "#1f2937";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  const width = canvas.width;
  const height = canvas.height;
  const padding = Math.min(width, height) * 0.06;

  const overlayOpacity = layout?.darkOverlayOpacity ?? 0.4;
  ctx.fillStyle = `rgba(0, 0, 0, ${overlayOpacity})`;
  ctx.fillRect(0, 0, width, height);

  const hookText = layout?.hookLayout?.editedText ?? textElements.hookText;
  const supportingText = layout?.supportingLayout?.editedText ?? textElements.supportingText;
  const ctaText = layout?.ctaLayout?.editedText ?? textElements.ctaText;

  if (hookText) {
    renderTextElement(ctx, hookText, width, height, padding, layout?.hookLayout, {
      defaultFontSize: Math.max(24, Math.min(72, width * 0.05)),
      defaultY: 0.35,
      defaultFontWeight: "bold",
      defaultColor: "#ffffff",
      addShadow: true,
    });
  }

  if (supportingText) {
    renderTextElement(ctx, supportingText, width, height, padding, layout?.supportingLayout, {
      defaultFontSize: Math.max(14, Math.min(36, width * 0.025)),
      defaultY: 0.55,
      defaultFontWeight: "normal",
      defaultColor: "rgba(255, 255, 255, 0.9)",
      addShadow: false,
    });
  }

  if (ctaText) {
    const ctaLayout = layout?.ctaLayout;
    const style = ctaLayout?.style;
    const bg = ctaLayout?.background;
    const ctaScale = ctaLayout?.scale ?? 1;

    const baseFontSize = style?.fontSize ?? Math.max(16, Math.min(28, width * 0.022));
    const ctaFontSize = baseFontSize * ctaScale;
    const fontFamily = style?.fontFamily ?? "Inter";
    const fontWeight = style?.fontWeight === "bold" ? "700" : "600";
    const textColor = style?.color ?? "#ffffff";

    ctx.font = `${fontWeight} ${ctaFontSize}px ${fontFamily}, sans-serif`;
    const textWidth = ctx.measureText(ctaText).width;

    const bgEnabled = bg?.enabled ?? true;
    const bgColor = bg?.color ?? "#2563eb";
    const bgOpacity = bg?.opacity ?? 1;
    const padX = (bg?.paddingX ?? baseFontSize * 1.5) * ctaScale;
    const padY = (bg?.paddingY ?? baseFontSize * 0.6) * ctaScale;
    const borderRadius = (bg?.borderRadius ?? 6) * ctaScale;

    const btnWidth = textWidth + padX * 2;
    const btnHeight = ctaFontSize + padY * 2;

    const xPercent = ctaLayout?.x ?? 50;
    const yPercent = ctaLayout?.y ?? 75;
    const btnX = (width * xPercent / 100) - btnWidth / 2;
    const btnY = (height * yPercent / 100) - btnHeight / 2;

    if (bgEnabled) {
      ctx.save();
      ctx.globalAlpha = bgOpacity;
      ctx.fillStyle = bgColor;
      roundRect(ctx, btnX, btnY, btnWidth, btnHeight, borderRadius);
      ctx.fill();
      ctx.restore();
    }

    ctx.fillStyle = textColor;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(ctaText, width * xPercent / 100, height * yPercent / 100);
  }

  if (logoImage) {
    const logoScale = layout?.logoLayout?.scale ?? 1;
    const maxLogoSize = Math.min(width, height) * 0.12;
    let logoWidth = logoImage.naturalWidth;
    let logoHeight = logoImage.naturalHeight;

    if (logoWidth > maxLogoSize || logoHeight > maxLogoSize) {
      const fitScale = maxLogoSize / Math.max(logoWidth, logoHeight);
      logoWidth *= fitScale;
      logoHeight *= fitScale;
    }
    
    logoWidth *= logoScale;
    logoHeight *= logoScale;

    let logoX = 0;
    let logoY = 0;

    if (layout?.logoLayout) {
      logoX = (width * layout.logoLayout.x / 100) - logoWidth / 2;
      logoY = (height * layout.logoLayout.y / 100) - logoHeight / 2;
    } else {
      switch (logoPosition) {
        case "top-left":
          logoX = padding;
          logoY = padding;
          break;
        case "top-right":
          logoX = width - logoWidth - padding;
          logoY = padding;
          break;
        case "bottom-left":
          logoX = padding;
          logoY = height - logoHeight - padding;
          break;
        case "bottom-right":
          logoX = width - logoWidth - padding;
          logoY = height - logoHeight - padding;
          break;
      }
    }

    ctx.drawImage(logoImage, logoX, logoY, logoWidth, logoHeight);
  }
}

interface TextRenderDefaults {
  defaultFontSize: number;
  defaultY: number;
  defaultFontWeight: string;
  defaultColor: string;
  addShadow: boolean;
}

function renderTextElement(
  ctx: CanvasRenderingContext2D,
  text: string,
  width: number,
  height: number,
  padding: number,
  elementLayout: ElementLayout | undefined,
  defaults: TextRenderDefaults
): void {
  const style = elementLayout?.style;
  const bg = elementLayout?.background;
  const scale = elementLayout?.scale ?? 1;

  const baseFontSize = style?.fontSize ?? defaults.defaultFontSize;
  const fontSize = baseFontSize * scale;
  const fontFamily = style?.fontFamily ?? "Inter";
  const fontWeight = style?.fontWeight === "bold" ? "bold" : (defaults.defaultFontWeight === "bold" ? "bold" : "normal");
  const textColor = style?.color ?? defaults.defaultColor;
  const textAlign = style?.textAlign ?? "center";

  const xPercent = elementLayout?.x ?? 50;
  const yPercent = elementLayout?.y ?? (defaults.defaultY * 100);

  ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}, sans-serif`;
  ctx.fillStyle = textColor;
  ctx.textAlign = textAlign as CanvasTextAlign;
  ctx.textBaseline = "middle";

  if (defaults.addShadow) {
    ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
    ctx.shadowBlur = 8;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;
  }

  const maxWidth = width - padding * 2;
  const lines = wrapText(ctx, text, maxWidth);
  const lineHeight = fontSize * 1.2;
  const totalHeight = lines.length * lineHeight;

  let textX = width * xPercent / 100;
  if (textAlign === "left") {
    textX = padding;
  } else if (textAlign === "right") {
    textX = width - padding;
  }

  let startY = (height * yPercent / 100) - totalHeight / 2;

  if (bg?.enabled) {
    const bgPadX = (bg.paddingX ?? 20) * scale;
    const bgPadY = (bg.paddingY ?? 10) * scale;
    const bgColor = bg.color ?? "#000000";
    const bgOpacity = bg.opacity ?? 0.5;
    const borderRadius = (bg.borderRadius ?? 8) * scale;

    let maxLineWidth = 0;
    lines.forEach((line) => {
      const lineWidth = ctx.measureText(line).width;
      if (lineWidth > maxLineWidth) maxLineWidth = lineWidth;
    });

    const bgWidth = maxLineWidth + bgPadX * 2;
    const bgHeight = totalHeight + bgPadY * 2;

    let bgX = textX - bgWidth / 2;
    if (textAlign === "left") {
      bgX = padding - bgPadX;
    } else if (textAlign === "right") {
      bgX = width - padding - maxLineWidth - bgPadX;
    }

    const bgY = startY - bgPadY;

    ctx.save();
    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;
    ctx.globalAlpha = bgOpacity;
    ctx.fillStyle = bgColor;
    roundRect(ctx, bgX, bgY, bgWidth, bgHeight, borderRadius);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = textColor;
    if (defaults.addShadow) {
      ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
      ctx.shadowBlur = 8;
      ctx.shadowOffsetX = 2;
      ctx.shadowOffsetY = 2;
    }
  }

  lines.forEach((line) => {
    ctx.fillText(line, textX, startY + lineHeight / 2);
    startY += lineHeight;
  });

  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let currentLine = "";

  words.forEach((word) => {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    const metrics = ctx.measureText(testLine);

    if (metrics.width > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  });

  if (currentLine) {
    lines.push(currentLine);
  }

  return lines;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export async function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
