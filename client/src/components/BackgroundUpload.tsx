import { useCallback, useRef } from "react";
import { Upload, X, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { UploadedImage } from "@shared/schema";

interface BackgroundUploadProps {
  backgrounds: UploadedImage[];
  onBackgroundsChange: (backgrounds: UploadedImage[]) => void;
  selectedBackgroundId: string | null;
  onSelectBackground: (id: string) => void;
}

export function BackgroundUpload({
  backgrounds,
  onBackgroundsChange,
  selectedBackgroundId,
  onSelectBackground,
}: BackgroundUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (!files) return;

      const newBackgrounds: UploadedImage[] = [];
      Array.from(files).forEach((file) => {
        if (file.type.startsWith("image/")) {
          const id = crypto.randomUUID();
          const url = URL.createObjectURL(file);
          newBackgrounds.push({
            id,
            url,
            name: file.name,
            file,
          });
        }
      });

      if (newBackgrounds.length > 0) {
        const updated = [...backgrounds, ...newBackgrounds];
        onBackgroundsChange(updated);
        if (!selectedBackgroundId && newBackgrounds.length > 0) {
          onSelectBackground(newBackgrounds[0].id);
        }
      }

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    },
    [backgrounds, onBackgroundsChange, selectedBackgroundId, onSelectBackground]
  );

  const handleRemove = useCallback(
    (id: string) => {
      const bg = backgrounds.find((b) => b.id === id);
      if (bg?.url.startsWith("blob:")) {
        URL.revokeObjectURL(bg.url);
      }
      const updated = backgrounds.filter((b) => b.id !== id);
      onBackgroundsChange(updated);
      if (selectedBackgroundId === id && updated.length > 0) {
        onSelectBackground(updated[0].id);
      }
    },
    [backgrounds, onBackgroundsChange, selectedBackgroundId, onSelectBackground]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();

      const files = e.dataTransfer.files;
      const newBackgrounds: UploadedImage[] = [];

      Array.from(files).forEach((file) => {
        if (file.type.startsWith("image/")) {
          const id = crypto.randomUUID();
          const url = URL.createObjectURL(file);
          newBackgrounds.push({
            id,
            url,
            name: file.name,
            file,
          });
        }
      });

      if (newBackgrounds.length > 0) {
        const updated = [...backgrounds, ...newBackgrounds];
        onBackgroundsChange(updated);
        if (!selectedBackgroundId) {
          onSelectBackground(newBackgrounds[0].id);
        }
      }
    },
    [backgrounds, onBackgroundsChange, selectedBackgroundId, onSelectBackground]
  );

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-medium">Backgrounds</h3>
        {backgrounds.length > 0 && (
          <span className="text-xs text-muted-foreground">
            {backgrounds.length} image{backgrounds.length !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFileSelect}
        className="hidden"
        data-testid="input-background-file"
      />

      <Card
        className="relative flex min-h-32 cursor-pointer flex-col items-center justify-center gap-2 border-2 border-dashed bg-muted/30 p-6 transition-colors hover:bg-muted/50"
        onClick={() => fileInputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        data-testid="dropzone-backgrounds"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
          <Upload className="h-5 w-5 text-muted-foreground" />
        </div>
        <div className="text-center">
          <p className="text-sm font-medium">Drop images here</p>
          <p className="text-xs text-muted-foreground">or click to browse</p>
        </div>
      </Card>

      {backgrounds.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {backgrounds.map((bg) => (
            <div
              key={bg.id}
              className={`group relative aspect-video cursor-pointer overflow-hidden rounded-md border-2 transition-all ${
                selectedBackgroundId === bg.id
                  ? "border-primary ring-2 ring-primary/20"
                  : "border-transparent hover:border-border"
              }`}
              onClick={() => onSelectBackground(bg.id)}
              data-testid={`thumbnail-background-${bg.id}`}
            >
              <img
                src={bg.url}
                alt={bg.name}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-1 top-1 h-6 w-6 bg-black/50 text-white opacity-0 transition-opacity hover:bg-black/70 group-hover:opacity-100"
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemove(bg.id);
                }}
                data-testid={`button-remove-background-${bg.id}`}
              >
                <X className="h-3 w-3" />
              </Button>
              <p className="absolute bottom-0 left-0 right-0 truncate bg-black/50 px-1.5 py-0.5 text-[10px] text-white opacity-0 transition-opacity group-hover:opacity-100">
                {bg.name}
              </p>
            </div>
          ))}
        </div>
      )}

      {backgrounds.length === 0 && (
        <div className="flex items-center gap-2 rounded-md bg-muted/50 p-3 text-xs text-muted-foreground">
          <ImageIcon className="h-4 w-4 flex-shrink-0" />
          <span>Upload at least one background image to get started</span>
        </div>
      )}
    </div>
  );
}
