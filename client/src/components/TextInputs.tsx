import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { TextElement } from "@shared/schema";

interface TextInputsProps {
  textElements: TextElement;
  onTextChange: (elements: TextElement) => void;
}

export function TextInputs({ textElements, onTextChange }: TextInputsProps) {
  const handleChange = (field: keyof TextElement, value: string) => {
    onTextChange({
      ...textElements,
      [field]: value,
    });
  };

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-medium">Text Elements</h3>

      <div className="space-y-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="hookText" className="text-xs">
              Hook Text (Headline)
            </Label>
            <span className="text-[10px] text-muted-foreground">
              {textElements.hookText.length}/100
            </span>
          </div>
          <Textarea
            id="hookText"
            placeholder="Enter your attention-grabbing headline..."
            value={textElements.hookText}
            onChange={(e) => handleChange("hookText", e.target.value.slice(0, 100))}
            className="min-h-20 resize-none text-sm"
            data-testid="input-hook-text"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="supportingText" className="text-xs">
              Supporting Text
            </Label>
            <span className="text-[10px] text-muted-foreground">
              {textElements.supportingText.length}/200
            </span>
          </div>
          <Textarea
            id="supportingText"
            placeholder="Add supporting details or description..."
            value={textElements.supportingText}
            onChange={(e) =>
              handleChange("supportingText", e.target.value.slice(0, 200))
            }
            className="min-h-16 resize-none text-sm"
            data-testid="input-supporting-text"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="ctaText" className="text-xs">
              Call to Action
            </Label>
            <span className="text-[10px] text-muted-foreground">
              {textElements.ctaText.length}/50
            </span>
          </div>
          <Input
            id="ctaText"
            placeholder="e.g., Shop Now, Learn More..."
            value={textElements.ctaText}
            onChange={(e) => handleChange("ctaText", e.target.value.slice(0, 50))}
            className="text-sm"
            data-testid="input-cta-text"
          />
        </div>
      </div>
    </div>
  );
}
