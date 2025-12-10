import type { TextElement, LogoPosition } from "@shared/schema";

export interface RenderAdOptions {
  canvas: HTMLCanvasElement;
  backgroundImage: HTMLImageElement | null;
  logoImage: HTMLImageElement | null;
  textElements: TextElement;
  logoPosition: LogoPosition;
}

export function renderAdToCanvas({
  canvas,
  backgroundImage,
  logoImage,
  textElements,
  logoPosition,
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

  ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
  ctx.fillRect(0, 0, width, height);

  const hookFontSize = Math.max(24, Math.min(72, width * 0.05));
  const supportFontSize = Math.max(14, Math.min(36, width * 0.025));
  const ctaFontSize = Math.max(16, Math.min(28, width * 0.022));

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  if (textElements.hookText) {
    ctx.font = `bold ${hookFontSize}px Inter, sans-serif`;
    ctx.fillStyle = "#ffffff";
    ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
    ctx.shadowBlur = 8;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;

    const maxWidth = width - padding * 2;
    const lines = wrapText(ctx, textElements.hookText, maxWidth);
    const lineHeight = hookFontSize * 1.2;
    const totalHeight = lines.length * lineHeight;
    let y = height * 0.35 - totalHeight / 2;

    lines.forEach((line) => {
      ctx.fillText(line, width / 2, y);
      y += lineHeight;
    });
  }

  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;

  if (textElements.supportingText) {
    ctx.font = `${supportFontSize}px Inter, sans-serif`;
    ctx.fillStyle = "rgba(255, 255, 255, 0.9)";

    const maxWidth = width - padding * 4;
    const lines = wrapText(ctx, textElements.supportingText, maxWidth);
    const lineHeight = supportFontSize * 1.4;
    let y = height * 0.55;

    lines.forEach((line) => {
      ctx.fillText(line, width / 2, y);
      y += lineHeight;
    });
  }

  if (textElements.ctaText) {
    const ctaPadX = ctaFontSize * 1.5;
    const ctaPadY = ctaFontSize * 0.6;

    ctx.font = `600 ${ctaFontSize}px Inter, sans-serif`;
    const textWidth = ctx.measureText(textElements.ctaText).width;
    const btnWidth = textWidth + ctaPadX * 2;
    const btnHeight = ctaFontSize + ctaPadY * 2;
    const btnX = (width - btnWidth) / 2;
    const btnY = height * 0.75;

    ctx.fillStyle = "#2563eb";
    roundRect(ctx, btnX, btnY, btnWidth, btnHeight, 6);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(textElements.ctaText, width / 2, btnY + btnHeight / 2);
  }

  if (logoImage) {
    const maxLogoSize = Math.min(width, height) * 0.12;
    let logoWidth = logoImage.naturalWidth;
    let logoHeight = logoImage.naturalHeight;

    if (logoWidth > maxLogoSize || logoHeight > maxLogoSize) {
      const scale = maxLogoSize / Math.max(logoWidth, logoHeight);
      logoWidth *= scale;
      logoHeight *= scale;
    }

    let logoX = 0;
    let logoY = 0;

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

    ctx.drawImage(logoImage, logoX, logoY, logoWidth, logoHeight);
  }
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
