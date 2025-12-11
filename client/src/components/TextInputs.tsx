import { Plus, X } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { TextQueues, DraftTexts, QueuedTextItem } from "@shared/schema";

interface TextInputsProps {
  draftTexts: DraftTexts;
  onDraftTextsChange: (drafts: DraftTexts) => void;
  textQueues: TextQueues;
  onTextQueuesChange: (queues: TextQueues) => void;
}

export function TextInputs({
  draftTexts,
  onDraftTextsChange,
  textQueues,
  onTextQueuesChange,
}: TextInputsProps) {
  const handleDraftChange = (field: keyof DraftTexts, value: string) => {
    onDraftTextsChange({
      ...draftTexts,
      [field]: value,
    });
  };

  const addToHooksQueue = () => {
    if (!draftTexts.hookText.trim()) return;
    const newItem: QueuedTextItem = {
      id: crypto.randomUUID(),
      text: draftTexts.hookText.trim(),
    };
    onTextQueuesChange({
      ...textQueues,
      hooks: [...textQueues.hooks, newItem],
    });
    onDraftTextsChange({ ...draftTexts, hookText: "" });
  };

  const addToSupportingQueue = () => {
    if (!draftTexts.supportingText.trim()) return;
    const newItem: QueuedTextItem = {
      id: crypto.randomUUID(),
      text: draftTexts.supportingText.trim(),
    };
    onTextQueuesChange({
      ...textQueues,
      supportingTexts: [...textQueues.supportingTexts, newItem],
    });
    onDraftTextsChange({ ...draftTexts, supportingText: "" });
  };

  const addToCtaQueue = () => {
    if (!draftTexts.ctaText.trim()) return;
    const newItem: QueuedTextItem = {
      id: crypto.randomUUID(),
      text: draftTexts.ctaText.trim(),
    };
    onTextQueuesChange({
      ...textQueues,
      ctas: [...textQueues.ctas, newItem],
    });
    onDraftTextsChange({ ...draftTexts, ctaText: "" });
  };

  const removeFromQueue = (
    queueType: "hooks" | "supportingTexts" | "ctas",
    id: string
  ) => {
    onTextQueuesChange({
      ...textQueues,
      [queueType]: textQueues[queueType].filter((item) => item.id !== id),
    });
  };

  const totalQueued =
    textQueues.hooks.length +
    textQueues.supportingTexts.length +
    textQueues.ctas.length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-medium">Text Elements</h3>
        {totalQueued > 0 && (
          <Badge variant="secondary" className="text-xs">
            {totalQueued} queued
          </Badge>
        )}
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="hookText" className="text-xs">
              Hook Text (Headlines)
            </Label>
            <span className="text-[10px] text-muted-foreground">
              {draftTexts.hookText.length}/100
            </span>
          </div>
          <div className="flex gap-2">
            <Textarea
              id="hookText"
              placeholder="Enter hook text..."
              value={draftTexts.hookText}
              onChange={(e) =>
                handleDraftChange("hookText", e.target.value.slice(0, 100))
              }
              className="min-h-16 flex-1 resize-none text-sm"
              data-testid="input-hook-text"
            />
            <Button
              variant="outline"
              size="icon"
              onClick={addToHooksQueue}
              disabled={!draftTexts.hookText.trim()}
              data-testid="button-add-hook"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          {textQueues.hooks.length > 0 && (
            <ScrollArea className="max-h-24">
              <div className="flex flex-wrap gap-1.5 pr-2">
                {textQueues.hooks.map((item) => (
                  <Badge
                    key={item.id}
                    variant="secondary"
                    className="group gap-1 pr-1 text-xs"
                    data-testid={`badge-hook-${item.id}`}
                  >
                    <span className="max-w-32 truncate">{item.text}</span>
                    <button
                      className="ml-1 rounded-sm opacity-70 hover:opacity-100"
                      onClick={() => removeFromQueue("hooks", item.id)}
                      data-testid={`button-remove-hook-${item.id}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </ScrollArea>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="supportingText" className="text-xs">
              Supporting Texts
            </Label>
            <span className="text-[10px] text-muted-foreground">
              {draftTexts.supportingText.length}/200
            </span>
          </div>
          <div className="flex gap-2">
            <Textarea
              id="supportingText"
              placeholder="Enter supporting text..."
              value={draftTexts.supportingText}
              onChange={(e) =>
                handleDraftChange("supportingText", e.target.value.slice(0, 200))
              }
              className="min-h-14 flex-1 resize-none text-sm"
              data-testid="input-supporting-text"
            />
            <Button
              variant="outline"
              size="icon"
              onClick={addToSupportingQueue}
              disabled={!draftTexts.supportingText.trim()}
              data-testid="button-add-supporting"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          {textQueues.supportingTexts.length > 0 && (
            <ScrollArea className="max-h-24">
              <div className="flex flex-wrap gap-1.5 pr-2">
                {textQueues.supportingTexts.map((item) => (
                  <Badge
                    key={item.id}
                    variant="secondary"
                    className="group gap-1 pr-1 text-xs"
                    data-testid={`badge-supporting-${item.id}`}
                  >
                    <span className="max-w-32 truncate">{item.text}</span>
                    <button
                      className="ml-1 rounded-sm opacity-70 hover:opacity-100"
                      onClick={() => removeFromQueue("supportingTexts", item.id)}
                      data-testid={`button-remove-supporting-${item.id}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </ScrollArea>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="ctaText" className="text-xs">
              Calls to Action
            </Label>
            <span className="text-[10px] text-muted-foreground">
              {draftTexts.ctaText.length}/100
            </span>
          </div>
          <div className="flex gap-2">
            <Input
              id="ctaText"
              placeholder="e.g., Shop Now, Learn More..."
              value={draftTexts.ctaText}
              onChange={(e) =>
                handleDraftChange("ctaText", e.target.value.slice(0, 100))
              }
              className="flex-1 text-sm"
              data-testid="input-cta-text"
            />
            <Button
              variant="outline"
              size="icon"
              onClick={addToCtaQueue}
              disabled={!draftTexts.ctaText.trim()}
              data-testid="button-add-cta"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          {textQueues.ctas.length > 0 && (
            <ScrollArea className="max-h-24">
              <div className="flex flex-wrap gap-1.5 pr-2">
                {textQueues.ctas.map((item) => (
                  <Badge
                    key={item.id}
                    variant="secondary"
                    className="group gap-1 pr-1 text-xs"
                    data-testid={`badge-cta-${item.id}`}
                  >
                    <span className="max-w-32 truncate">{item.text}</span>
                    <button
                      className="ml-1 rounded-sm opacity-70 hover:opacity-100"
                      onClick={() => removeFromQueue("ctas", item.id)}
                      data-testid={`button-remove-cta-${item.id}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </ScrollArea>
          )}
        </div>
      </div>

      <div className="rounded-md bg-muted/50 p-3">
        <p className="text-center text-xs text-muted-foreground">
          {textQueues.hooks.length > 0 ||
          textQueues.supportingTexts.length > 0 ||
          textQueues.ctas.length > 0 ? (
            <>
              <span className="font-medium text-foreground">
                {Math.max(1, textQueues.hooks.length)} hooks
              </span>
              {" × "}
              <span className="font-medium text-foreground">
                {Math.max(1, textQueues.supportingTexts.length)} supporting
              </span>
              {" × "}
              <span className="font-medium text-foreground">
                {Math.max(1, textQueues.ctas.length)} CTAs
              </span>
              {" = "}
              <span className="font-semibold text-primary">
                {Math.max(1, textQueues.hooks.length) *
                  Math.max(1, textQueues.supportingTexts.length) *
                  Math.max(1, textQueues.ctas.length)}{" "}
                text combinations
              </span>
            </>
          ) : (
            "Add text variations to generate multiple ad combinations"
          )}
        </p>
      </div>
    </div>
  );
}
