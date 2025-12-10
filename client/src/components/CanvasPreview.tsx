import { useEffect, useRef, useState } from "react";
import { ZoomIn, ZoomOut, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { renderAdToCanvas, loadImage } from "@/lib/renderAd";
import type { UploadedImage, TextElement, LogoPosition } from "@shared/schema";

interface CanvasPreviewProps {
  background: UploadedImage | null;
  textElements: TextElement;
  logo: UploadedImage | null;
  logoPosition: LogoPosition;
}

export function CanvasPreview({
  background,
  textElements,
  logo,
  logoPosition,
}: CanvasPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [zoom, setZoom] = useState(1);
  const [bgImage, setBgImage] = useState<HTMLImageElement | null>(null);
  const [logoImage, setLogoImage] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!background) {
      setBgImage(null);
      return;
    }

    loadImage(background.url)
      .then(setBgImage)
      .catch(() => setBgImage(null));
  }, [background?.url]);

  useEffect(() => {
    if (!logo) {
      setLogoImage(null);
      return;
    }

    loadImage(logo.url)
      .then(setLogoImage)
      .catch(() => setLogoImage(null));
  }, [logo?.url]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    renderAdToCanvas({
      canvas,
      backgroundImage: bgImage,
      logoImage: logoImage,
      textElements,
      logoPosition,
    });
  }, [
    bgImage,
    logoImage,
    textElements.hookText,
    textElements.supportingText,
    textElements.ctaText,
    logoPosition,
  ]);

  const handleZoomIn = () => setZoom((z) => Math.min(2, z + 0.25));
  const handleZoomOut = () => setZoom((z) => Math.max(0.25, z - 0.25));
  const handleReset = () => setZoom(1);

  return (
    <div className="flex h-full flex-col">
      <div className="relative flex flex-1 items-center justify-center overflow-auto bg-muted/30 p-4">
        {background ? (
          <canvas
            ref={canvasRef}
            className="max-h-full max-w-full rounded-md shadow-lg"
            style={{ transform: `scale(${zoom})`, transformOrigin: "center" }}
            data-testid="canvas-preview"
          />
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 text-muted-foreground">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
              <svg
                className="h-10 w-10"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
            <div className="text-center">
              <p className="font-medium">No background selected</p>
              <p className="text-sm">Upload a background image to preview your ad</p>
            </div>
          </div>
        )}

        <div className="absolute bottom-4 right-4 flex items-center gap-1 rounded-md bg-background/80 p-1 shadow-md backdrop-blur-sm">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleZoomOut}
            disabled={zoom <= 0.25}
            data-testid="button-zoom-out"
          >
            <ZoomOut className="h-4 w-4" />
          </Button>
          <span className="min-w-12 text-center text-xs font-medium">
            {Math.round(zoom * 100)}%
          </span>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleZoomIn}
            disabled={zoom >= 2}
            data-testid="button-zoom-in"
          >
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleReset}
            data-testid="button-zoom-reset"
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
