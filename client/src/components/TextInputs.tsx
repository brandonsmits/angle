import { useState } from "react";
import { Plus, X, Copy } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { TextElement, QueuedTextElement } from "@shared/schema";

interface TextInputsProps {
  currentText: TextElement;
  onCurrentTextChange: (elements: TextElement) => void;
  queuedTexts: QueuedTextElement[];
  onQueuedTextsChange: (texts: QueuedTextElement[]) => void;
}

export function TextInputs({
  currentText,
  onCurrentTextChange,
  queuedTexts,
  onQueuedTextsChange,
}: TextInputsProps) {
  const handleChange = (field: keyof TextElement, value: string) => {
    onCurrentTextChange({
      ...currentText,
      [field]: value,
    });
  };

  const handleAddToQueue = () => {
    if (!currentText.hookText && !currentText.supportingText && !currentText.ctaText) {
      return;
    }

    const newQueued: QueuedTextElement = {
      id: crypto.randomUUID(),
      ...currentText,
    };

    onQueuedTextsChange([...queuedTexts, newQueued]);
    onCurrentTextChange({
      hookText: "",
      supportingText: "",
      ctaText: "",
    });
  };

  const handleRemoveFromQueue = (id: string) => {
    onQueuedTextsChange(queuedTexts.filter((t) => t.id !== id));
  };

  const handleEditFromQueue = (queued: QueuedTextElement) => {
    onCurrentTextChange({
      hookText: queued.hookText,
      supportingText: queued.supportingText,
      ctaText: queued.ctaText,
    });
  };

  const hasContent = currentText.hookText || currentText.supportingText || currentText.ctaText;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-medium">Text Elements</h3>
        {queuedTexts.length > 0 && (
          <Badge variant="secondary" className="text-xs">
            {queuedTexts.length} queued
          </Badge>
        )}
      </div>

      <div className="space-y-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="hookText" className="text-xs">
              Hook Text (Headline)
            </Label>
            <span className="text-[10px] text-muted-foreground">
              {currentText.hookText.length}/100
            </span>
          </div>
          <Textarea
            id="hookText"
            placeholder="Enter your attention-grabbing headline..."
            value={currentText.hookText}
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
              {currentText.supportingText.length}/200
            </span>
          </div>
          <Textarea
            id="supportingText"
            placeholder="Add supporting details or description..."
            value={currentText.supportingText}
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
              {currentText.ctaText.length}/50
            </span>
          </div>
          <Input
            id="ctaText"
            placeholder="e.g., Shop Now, Learn More..."
            value={currentText.ctaText}
            onChange={(e) => handleChange("ctaText", e.target.value.slice(0, 50))}
            className="text-sm"
            data-testid="input-cta-text"
          />
        </div>

        <Button
          variant="outline"
          size="sm"
          className="w-full"
          onClick={handleAddToQueue}
          disabled={!hasContent}
          data-testid="button-add-text-to-queue"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Text Variation
        </Button>
      </div>

      {queuedTexts.length > 0 && (
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">
            Queued Text Variations
          </Label>
          <ScrollArea className="max-h-48">
            <div className="space-y-2 pr-2">
              {queuedTexts.map((queued, index) => (
                <Card
                  key={queued.id}
                  className="group relative p-3"
                  data-testid={`card-queued-text-${queued.id}`}
                >
                  <div className="space-y-1 pr-16">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-[10px]">
                        #{index + 1}
                      </Badge>
                    </div>
                    {queued.hookText && (
                      <p className="line-clamp-1 text-xs font-medium">
                        {queued.hookText}
                      </p>
                    )}
                    {queued.supportingText && (
                      <p className="line-clamp-1 text-[11px] text-muted-foreground">
                        {queued.supportingText}
                      </p>
                    )}
                    {queued.ctaText && (
                      <Badge variant="secondary" className="text-[10px]">
                        {queued.ctaText}
                      </Badge>
                    )}
                  </div>
                  <div className="absolute right-2 top-2 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={() => handleEditFromQueue(queued)}
                      data-testid={`button-copy-text-${queued.id}`}
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-destructive hover:text-destructive"
                      onClick={() => handleRemoveFromQueue(queued.id)}
                      data-testid={`button-remove-text-${queued.id}`}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </ScrollArea>
        </div>
      )}

      {queuedTexts.length === 0 && (
        <p className="text-center text-xs text-muted-foreground">
          Add text variations to generate multiple ad combinations
        </p>
      )}
    </div>
  );
}
