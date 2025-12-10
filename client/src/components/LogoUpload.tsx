import { useCallback, useRef } from "react";
import { Upload, X, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import type { UploadedImage, LogoPosition } from "@shared/schema";

interface LogoUploadProps {
  logo: UploadedImage | null;
  onLogoChange: (logo: UploadedImage | null) => void;
  position: LogoPosition;
  onPositionChange: (position: LogoPosition) => void;
}

const positionOptions: { value: LogoPosition; label: string; icon: string }[] = [
  { value: "top-left", label: "Top Left", icon: "↖" },
  { value: "top-right", label: "Top Right", icon: "↗" },
  { value: "bottom-left", label: "Bottom Left", icon: "↙" },
  { value: "bottom-right", label: "Bottom Right", icon: "↘" },
];

export function LogoUpload({
  logo,
  onLogoChange,
  position,
  onPositionChange,
}: LogoUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file || !file.type.startsWith("image/")) return;

      if (logo?.url.startsWith("blob:")) {
        URL.revokeObjectURL(logo.url);
      }

      const id = crypto.randomUUID();
      const url = URL.createObjectURL(file);
      onLogoChange({
        id,
        url,
        name: file.name,
        file,
      });

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    },
    [logo, onLogoChange]
  );

  const handleRemove = useCallback(() => {
    if (logo?.url.startsWith("blob:")) {
      URL.revokeObjectURL(logo.url);
    }
    onLogoChange(null);
  }, [logo, onLogoChange]);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();

      const file = e.dataTransfer.files[0];
      if (!file || !file.type.startsWith("image/")) return;

      if (logo?.url.startsWith("blob:")) {
        URL.revokeObjectURL(logo.url);
      }

      const id = crypto.randomUUID();
      const url = URL.createObjectURL(file);
      onLogoChange({
        id,
        url,
        name: file.name,
        file,
      });
    },
    [logo, onLogoChange]
  );

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-medium">Logo</h3>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
        data-testid="input-logo-file"
      />

      {!logo ? (
        <Card
          className="relative flex h-24 cursor-pointer flex-col items-center justify-center gap-1.5 border-2 border-dashed bg-muted/30 transition-colors hover:bg-muted/50"
          onClick={() => fileInputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          data-testid="dropzone-logo"
        >
          <Upload className="h-5 w-5 text-muted-foreground" />
          <p className="text-xs text-muted-foreground">Upload logo</p>
        </Card>
      ) : (
        <div className="relative">
          <Card className="flex h-24 items-center justify-center overflow-hidden bg-muted/30 p-4">
            <img
              src={logo.url}
              alt={logo.name}
              className="max-h-full max-w-full object-contain"
            />
          </Card>
          <Button
            variant="ghost"
            size="icon"
            className="absolute -right-2 -top-2 h-6 w-6 rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90"
            onClick={handleRemove}
            data-testid="button-remove-logo"
          >
            <X className="h-3 w-3" />
          </Button>
        </div>
      )}

      <div className="space-y-2">
        <Label className="text-xs text-muted-foreground">Logo Position</Label>
        <RadioGroup
          value={position}
          onValueChange={(val) => onPositionChange(val as LogoPosition)}
          className="grid grid-cols-2 gap-2"
          data-testid="radio-logo-position"
        >
          {positionOptions.map((opt) => (
            <div key={opt.value}>
              <RadioGroupItem
                value={opt.value}
                id={opt.value}
                className="peer sr-only"
              />
              <Label
                htmlFor={opt.value}
                className="flex cursor-pointer items-center justify-center gap-1.5 rounded-md border-2 border-muted bg-muted/30 px-3 py-2 text-xs font-medium transition-colors hover:bg-muted/50 peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10"
              >
                <span>{opt.icon}</span>
                <span>{opt.label}</span>
              </Label>
            </div>
          ))}
        </RadioGroup>
      </div>
    </div>
  );
}
