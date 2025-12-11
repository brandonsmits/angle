import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlignLeft,
  AlignCenter,
  AlignRight,
  Bold,
  Type,
  X,
  Check,
  Move,
  CheckCircle2,
  Image as ImageIcon,
  Copy,
  CopyCheck,
} from "lucide-react";
import { getCombinationKey } from "@shared/schema";
import type {
  UploadedImage,
  TextElement,
  LogoPosition,
  AdLayout,
  ElementLayout,
  TextQueues,
  LayoutStore,
} from "@shared/schema";

interface TextCombination {
  hookId: string | null;
  hookText: string;
  supportingId: string | null;
  supportingText: string;
  ctaId: string | null;
  ctaText: string;
  combinationKey: string;
}

interface StyleEditorProps {
  background: UploadedImage;
  textElements: TextElement;
  logo: UploadedImage | null;
  logoPosition: LogoPosition;
  layout: AdLayout;
  onLayoutChange: (layout: AdLayout) => void;
  onSave: () => void;
  onCancel: () => void;
  onCopyToSameBackground: () => void;
  onCopyToAllImages: () => void;
  textQueues: TextQueues;
  editingCombination: {
    hookId: string | null;
    supportingId: string | null;
    ctaId: string | null;
  };
  onCombinationChange: (hookId: string | null, supportingId: string | null, ctaId: string | null) => void;
  layoutStore: LayoutStore;
  draftTexts: { hookText: string; supportingText: string; ctaText: string };
  backgrounds: UploadedImage[];
}

type ElementType = "hook" | "supporting" | "cta" | "logo";

const FONT_FAMILIES = [
  "Inter",
  "Arial",
  "Helvetica",
  "Georgia",
  "Times New Roman",
  "Verdana",
  "Roboto",
  "Open Sans",
];

const DEFAULT_HOOK_LAYOUT: ElementLayout = {
  x: 50,
  y: 35,
  scale: 1,
  style: {
    fontFamily: "Inter",
    fontSize: 48,
    color: "#ffffff",
    textAlign: "center",
    fontWeight: "bold",
  },
  background: {
    enabled: false,
    color: "#000000",
    opacity: 0.5,
    paddingX: 20,
    paddingY: 10,
    borderRadius: 8,
  },
};

const DEFAULT_SUPPORTING_LAYOUT: ElementLayout = {
  x: 50,
  y: 55,
  scale: 1,
  style: {
    fontFamily: "Inter",
    fontSize: 24,
    color: "#ffffff",
    textAlign: "center",
    fontWeight: "normal",
  },
  background: {
    enabled: false,
    color: "#000000",
    opacity: 0.5,
    paddingX: 20,
    paddingY: 10,
    borderRadius: 8,
  },
};

const DEFAULT_CTA_LAYOUT: ElementLayout = {
  x: 50,
  y: 75,
  scale: 1,
  style: {
    fontFamily: "Inter",
    fontSize: 20,
    color: "#ffffff",
    textAlign: "center",
    fontWeight: "bold",
  },
  background: {
    enabled: true,
    color: "#2563eb",
    opacity: 1,
    paddingX: 30,
    paddingY: 12,
    borderRadius: 6,
  },
};

export function StyleEditor({
  background,
  textElements,
  logo,
  layout,
  onLayoutChange,
  onSave,
  onCancel,
  onCopyToSameBackground,
  onCopyToAllImages,
  textQueues,
  editingCombination,
  onCombinationChange,
  layoutStore,
  draftTexts,
  backgrounds,
}: StyleEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedElement, setSelectedElement] = useState<ElementType | null>("hook");
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [editingText, setEditingText] = useState<ElementType | null>(null);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 });

  const hookLayout = layout.hookLayout || DEFAULT_HOOK_LAYOUT;
  const supportingLayout = layout.supportingLayout || DEFAULT_SUPPORTING_LAYOUT;
  const ctaLayout = layout.ctaLayout || DEFAULT_CTA_LAYOUT;

  const allCombinations = useMemo((): TextCombination[] => {
    const hooks = textQueues.hooks.length > 0 
      ? textQueues.hooks.map(h => ({ id: h.id, text: h.text }))
      : [{ id: null, text: draftTexts.hookText || "Hook text" }];
    const supportings = textQueues.supportingTexts.length > 0 
      ? textQueues.supportingTexts.map(s => ({ id: s.id, text: s.text }))
      : [{ id: null, text: draftTexts.supportingText || "Supporting text" }];
    const ctas = textQueues.ctas.length > 0 
      ? textQueues.ctas.map(c => ({ id: c.id, text: c.text }))
      : [{ id: null, text: draftTexts.ctaText || "CTA" }];

    const combinations: TextCombination[] = [];
    for (const hook of hooks) {
      for (const supporting of supportings) {
        for (const cta of ctas) {
          combinations.push({
            hookId: hook.id,
            hookText: hook.text,
            supportingId: supporting.id,
            supportingText: supporting.text,
            ctaId: cta.id,
            ctaText: cta.text,
            combinationKey: getCombinationKey(hook.id, supporting.id, cta.id),
          });
        }
      }
    }
    return combinations;
  }, [textQueues, draftTexts]);

  const currentCombinationKey = getCombinationKey(
    editingCombination.hookId,
    editingCombination.supportingId,
    editingCombination.ctaId
  );

  const bgLayouts = layoutStore[background.id] || {};
  const styledCombinationKeys = new Set(Object.keys(bgLayouts));

  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setContainerSize({ width: rect.width, height: rect.height });
      }
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      setImageSize({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.src = background.url;
  }, [background.url]);

  // Keyboard navigation for precise positioning
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!selectedElement) return;
      if (editingText) return; // Don't move when editing text
      
      const isArrowKey = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key);
      if (!isArrowKey) return;
      
      e.preventDefault();
      
      const step = e.shiftKey ? 10 : 1; // Shift = 10 units, otherwise 1 unit
      let deltaX = 0;
      let deltaY = 0;
      
      switch (e.key) {
        case "ArrowUp":
          deltaY = -step;
          break;
        case "ArrowDown":
          deltaY = step;
          break;
        case "ArrowLeft":
          deltaX = -step;
          break;
        case "ArrowRight":
          deltaX = step;
          break;
      }
      
      if (selectedElement === "logo") {
        const currentLogo = layout.logoLayout || { x: 90, y: 90, scale: 1 };
        const newX = Math.max(0, Math.min(100, currentLogo.x + deltaX));
        const newY = Math.max(0, Math.min(100, currentLogo.y + deltaY));
        onLayoutChange({
          ...layout,
          logoLayout: { ...currentLogo, x: newX, y: newY },
        });
      } else {
        // Inline element update logic to avoid dependency on updateElementLayout
        const currentLayout = 
          selectedElement === "hook" ? hookLayout :
          selectedElement === "supporting" ? supportingLayout :
          ctaLayout;
        const newX = Math.max(0, Math.min(100, currentLayout.x + deltaX));
        const newY = Math.max(0, Math.min(100, currentLayout.y + deltaY));
        const layoutKey = 
          selectedElement === "hook" ? "hookLayout" :
          selectedElement === "supporting" ? "supportingLayout" :
          "ctaLayout";
        onLayoutChange({
          ...layout,
          [layoutKey]: { ...currentLayout, x: newX, y: newY },
        });
      }
    };
    
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedElement, editingText, layout, hookLayout, supportingLayout, ctaLayout, onLayoutChange]);

  const getDisplaySize = useCallback(() => {
    if (!imageSize.width || !imageSize.height || !containerSize.width || !containerSize.height) {
      return { width: containerSize.width, height: containerSize.height };
    }
    const imageAspect = imageSize.width / imageSize.height;
    const containerAspect = containerSize.width / containerSize.height;

    if (containerAspect > imageAspect) {
      const height = containerSize.height;
      const width = height * imageAspect;
      return { width, height };
    } else {
      const width = containerSize.width;
      const height = width / imageAspect;
      return { width, height };
    }
  }, [imageSize, containerSize]);

  const displaySize = getDisplaySize();

  const handleDrag = useCallback(
    (elementType: ElementType, e: React.MouseEvent | React.TouchEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(true);
      setSelectedElement(elementType);

      const startPos = "touches" in e ? e.touches[0] : e;
      const startX = startPos.clientX;
      const startY = startPos.clientY;

      // Capture the FULL current layout at drag start to preserve all properties
      let currentLayout: ElementLayout;
      if (elementType === "hook") currentLayout = { ...hookLayout };
      else if (elementType === "supporting") currentLayout = { ...supportingLayout };
      else if (elementType === "cta") currentLayout = { ...ctaLayout };
      else return;

      // Deep clone to ensure all nested objects (style, background) are preserved
      const frozenLayout = JSON.parse(JSON.stringify(currentLayout)) as ElementLayout;
      const startLayoutX = frozenLayout.x;
      const startLayoutY = frozenLayout.y;
      
      // Also freeze the full layout to preserve other elements
      const frozenFullLayout = JSON.parse(JSON.stringify(layout));

      const onMove = (moveEvent: MouseEvent | TouchEvent) => {
        const pos = "touches" in moveEvent ? moveEvent.touches[0] : moveEvent;
        const deltaX = pos.clientX - startX;
        const deltaY = pos.clientY - startY;

        const percentX = (deltaX / displaySize.width) * 100;
        const percentY = (deltaY / displaySize.height) * 100;

        const newX = Math.max(0, Math.min(100, startLayoutX + percentX));
        const newY = Math.max(0, Math.min(100, startLayoutY + percentY));

        // Only update x,y while preserving ALL other properties from the frozen layout
        const newElementLayout: ElementLayout = {
          ...frozenLayout,
          x: newX,
          y: newY,
        };

        if (elementType === "hook") {
          onLayoutChange({ ...frozenFullLayout, hookLayout: newElementLayout });
        } else if (elementType === "supporting") {
          onLayoutChange({ ...frozenFullLayout, supportingLayout: newElementLayout });
        } else if (elementType === "cta") {
          onLayoutChange({ ...frozenFullLayout, ctaLayout: newElementLayout });
        }
      };

      const onEnd = () => {
        setIsDragging(false);
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onEnd);
        window.removeEventListener("touchmove", onMove);
        window.removeEventListener("touchend", onEnd);
      };

      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onEnd);
      window.addEventListener("touchmove", onMove);
      window.addEventListener("touchend", onEnd);
    },
    [hookLayout, supportingLayout, ctaLayout, layout, onLayoutChange, displaySize]
  );

  const handleLogoDrag = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      if (!logo) return;
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(true);
      setSelectedElement("logo");

      const startPos = "touches" in e ? e.touches[0] : e;
      const startX = startPos.clientX;
      const startY = startPos.clientY;

      // Deep clone to freeze layout at drag start
      const currentLogoLayout = layout.logoLayout 
        ? JSON.parse(JSON.stringify(layout.logoLayout))
        : { x: 90, y: 90, scale: 1 };
      const frozenFullLayout = JSON.parse(JSON.stringify(layout));
      const startLayoutX = currentLogoLayout.x;
      const startLayoutY = currentLogoLayout.y;

      const onMove = (moveEvent: MouseEvent | TouchEvent) => {
        const pos = "touches" in moveEvent ? moveEvent.touches[0] : moveEvent;
        const deltaX = pos.clientX - startX;
        const deltaY = pos.clientY - startY;

        const percentX = (deltaX / displaySize.width) * 100;
        const percentY = (deltaY / displaySize.height) * 100;

        const newX = Math.max(0, Math.min(100, startLayoutX + percentX));
        const newY = Math.max(0, Math.min(100, startLayoutY + percentY));

        // Preserve scale and only update x,y
        onLayoutChange({
          ...frozenFullLayout,
          logoLayout: { ...currentLogoLayout, x: newX, y: newY },
        });
      };

      const onEnd = () => {
        setIsDragging(false);
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onEnd);
        window.removeEventListener("touchmove", onMove);
        window.removeEventListener("touchend", onEnd);
      };

      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onEnd);
      window.addEventListener("touchmove", onMove);
      window.addEventListener("touchend", onEnd);
    },
    [logo, layout, onLayoutChange, displaySize]
  );

  const handleResize = useCallback(
    (elementType: ElementType, e: React.MouseEvent | React.TouchEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsResizing(true);
      setSelectedElement(elementType);

      const startPos = "touches" in e ? e.touches[0] : e;
      const startX = startPos.clientX;
      const startY = startPos.clientY;

      let currentScale: number;
      if (elementType === "logo") {
        currentScale = layout.logoLayout?.scale || 1;
      } else if (elementType === "hook") {
        currentScale = hookLayout.scale || 1;
      } else if (elementType === "supporting") {
        currentScale = supportingLayout.scale || 1;
      } else {
        currentScale = ctaLayout.scale || 1;
      }
      const startScale = currentScale;

      const onMove = (moveEvent: MouseEvent | TouchEvent) => {
        const pos = "touches" in moveEvent ? moveEvent.touches[0] : moveEvent;
        const deltaX = pos.clientX - startX;
        const deltaY = pos.clientY - startY;
        const delta = (deltaX + deltaY) / 2;
        const scaleChange = delta / 100;
        const minScale = elementType === "logo" ? 0.1 : 0.25;
        const newScale = Math.max(minScale, Math.min(4, startScale + scaleChange));

        if (elementType === "logo") {
          onLayoutChange({
            ...layout,
            logoLayout: { ...(layout.logoLayout || { x: 90, y: 90, scale: 1 }), scale: newScale },
          });
        } else if (elementType === "hook") {
          onLayoutChange({ ...layout, hookLayout: { ...hookLayout, scale: newScale } });
        } else if (elementType === "supporting") {
          onLayoutChange({ ...layout, supportingLayout: { ...supportingLayout, scale: newScale } });
        } else if (elementType === "cta") {
          onLayoutChange({ ...layout, ctaLayout: { ...ctaLayout, scale: newScale } });
        }
      };

      const onEnd = () => {
        setIsResizing(false);
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onEnd);
        window.removeEventListener("touchmove", onMove);
        window.removeEventListener("touchend", onEnd);
      };

      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onEnd);
      window.addEventListener("touchmove", onMove);
      window.addEventListener("touchend", onEnd);
    },
    [hookLayout, supportingLayout, ctaLayout, layout, onLayoutChange]
  );

  const updateElementLayout = (type: ElementType, updates: Partial<ElementLayout>) => {
    if (type === "hook") {
      onLayoutChange({ ...layout, hookLayout: { ...hookLayout, ...updates } });
    } else if (type === "supporting") {
      onLayoutChange({ ...layout, supportingLayout: { ...supportingLayout, ...updates } });
    } else if (type === "cta") {
      onLayoutChange({ ...layout, ctaLayout: { ...ctaLayout, ...updates } });
    }
  };

  const getSelectedLayout = (): ElementLayout | null => {
    if (selectedElement === "hook") return hookLayout;
    if (selectedElement === "supporting") return supportingLayout;
    if (selectedElement === "cta") return ctaLayout;
    return null;
  };

  const getSelectedText = (): string => {
    if (selectedElement === "hook") return hookLayout.editedText ?? textElements.hookText;
    if (selectedElement === "supporting") return supportingLayout.editedText ?? textElements.supportingText;
    if (selectedElement === "cta") return ctaLayout.editedText ?? textElements.ctaText;
    return "";
  };

  const selectedLayout = getSelectedLayout();

  const renderDraggableElement = (
    type: ElementType,
    elementLayout: ElementLayout,
    text: string,
    originalText: string
  ) => {
    if (!text && !originalText) return null;
    const displayText = elementLayout.editedText ?? originalText;
    if (!displayText) return null;

    const isSelected = selectedElement === type;
    const isEditing = editingText === type;
    const style = elementLayout.style;
    const bg = elementLayout.background;
    const elementScale = elementLayout.scale || 1;

    const scaleFactor = displaySize.width / 1200;
    const fontSize = Math.max(12, style.fontSize * scaleFactor * elementScale);

    return (
      <div
        key={type}
        className={`absolute cursor-move select-none transition-shadow ${
          isSelected ? "ring-2 ring-primary ring-offset-2" : ""
        }`}
        style={{
          left: `${elementLayout.x}%`,
          top: `${elementLayout.y}%`,
          transform: "translate(-50%, -50%)",
          zIndex: isSelected ? 20 : 10,
        }}
        onMouseDown={(e) => !isEditing && handleDrag(type, e)}
        onTouchStart={(e) => !isEditing && handleDrag(type, e)}
        onClick={(e) => {
          e.stopPropagation();
          setSelectedElement(type);
        }}
        onDoubleClick={(e) => {
          e.stopPropagation();
          setEditingText(type);
        }}
        data-testid={`draggable-${type}`}
      >
        {bg.enabled && (
          <div
            className="absolute inset-0 -z-10"
            style={{
              backgroundColor: bg.color,
              opacity: bg.opacity,
              borderRadius: bg.borderRadius * elementScale,
              padding: `${bg.paddingY * elementScale}px ${bg.paddingX * elementScale}px`,
              margin: `-${bg.paddingY * elementScale}px -${bg.paddingX * elementScale}px`,
            }}
          />
        )}
        {isEditing ? (
          <Textarea
            autoFocus
            className="min-w-[200px] bg-background/90 text-foreground"
            value={displayText}
            onChange={(e) => updateElementLayout(type, { editedText: e.target.value })}
            onBlur={() => setEditingText(null)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                setEditingText(null);
              }
            }}
            data-testid={`input-edit-${type}`}
          />
        ) : (
          <div
            className="whitespace-pre-wrap"
            style={{
              fontFamily: style.fontFamily,
              fontSize: `${fontSize}px`,
              color: style.color,
              textAlign: style.textAlign,
              fontWeight: style.fontWeight === "bold" ? 700 : 400,
              textShadow: "2px 2px 4px rgba(0,0,0,0.5)",
              maxWidth: displaySize.width * 0.8,
            }}
          >
            {displayText}
          </div>
        )}
        {isSelected && !isEditing && (
          <>
            <div className="absolute -left-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Move className="h-3 w-3" />
            </div>
            <div
              className="absolute -bottom-2 -right-2 flex h-5 w-5 cursor-se-resize items-center justify-center rounded-sm bg-primary text-primary-foreground"
              onMouseDown={(e) => handleResize(type, e)}
              onTouchStart={(e) => handleResize(type, e)}
              data-testid={`resize-handle-${type}`}
            >
              <div className="h-2 w-2 border-b-2 border-r-2 border-primary-foreground" />
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <div className="flex h-full w-full flex-col lg:flex-row">
      <aside className="hidden w-64 flex-shrink-0 border-r lg:block">
        <div className="flex h-full flex-col">
          <div className="flex-shrink-0 border-b p-3">
            <h3 className="text-sm font-medium">Permutations</h3>
            <p className="text-xs text-muted-foreground">
              {allCombinations.length} combination{allCombinations.length !== 1 ? "s" : ""} for this background
            </p>
          </div>
          <ScrollArea className="flex-1">
            <div className="space-y-1 p-2">
              {allCombinations.map((combo, index) => {
                const isActive = combo.combinationKey === currentCombinationKey;
                const isStyled = styledCombinationKeys.has(combo.combinationKey);
                return (
                  <button
                    key={combo.combinationKey}
                    onClick={() => onCombinationChange(combo.hookId, combo.supportingId, combo.ctaId)}
                    className={`relative w-full rounded-md p-2 text-left transition-colors ${
                      isActive
                        ? "bg-primary/10 ring-1 ring-primary"
                        : "hover-elevate"
                    }`}
                    data-testid={`button-permutation-${index}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1 space-y-1">
                        <p className="truncate text-xs font-medium" title={combo.hookText}>
                          {combo.hookText.substring(0, 25)}{combo.hookText.length > 25 ? "..." : ""}
                        </p>
                        <p className="truncate text-xs text-muted-foreground" title={combo.supportingText}>
                          {combo.supportingText.substring(0, 30)}{combo.supportingText.length > 30 ? "..." : ""}
                        </p>
                        <Badge variant="secondary" className="text-xs">
                          {combo.ctaText.substring(0, 15)}{combo.ctaText.length > 15 ? "..." : ""}
                        </Badge>
                      </div>
                      {isStyled && (
                        <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-green-500" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </ScrollArea>
        </div>
      </aside>

      <div className="relative flex-1 flex flex-col overflow-hidden bg-muted/20">
        <div className="absolute top-0 left-0 right-0 z-50 flex items-center justify-between gap-2 border-b bg-background/95 backdrop-blur px-4 py-2">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={onCancel} data-testid="button-cancel-style">
              <X className="mr-1 h-3 w-3" />
              Exit
            </Button>
            <Button size="sm" onClick={onSave} data-testid="button-save-style">
              <Check className="mr-1 h-3 w-3" />
              Next
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={onCopyToSameBackground}
              title="Copy layout to all permutations with this background"
              data-testid="button-copy-same-background"
            >
              <Copy className="mr-1 h-3 w-3" />
              Copy to Background
            </Button>
            {backgrounds.length > 1 && (
              <Button 
                variant="outline" 
                size="sm" 
                onClick={onCopyToAllImages}
                title="Copy layout to all images and permutations"
                data-testid="button-copy-all-images"
              >
                <CopyCheck className="mr-1 h-3 w-3" />
                Copy to All
              </Button>
            )}
          </div>
        </div>

        <div
          ref={containerRef}
          className="relative flex flex-1 w-full items-center justify-center p-4 pt-16"
          onClick={() => setSelectedElement(null)}
        >
          <div
            className="relative overflow-hidden rounded-md shadow-lg"
            style={{
              width: displaySize.width,
              height: displaySize.height,
            }}
          >
            <img
              src={background.url}
              alt={background.name}
              className="h-full w-full object-cover"
            />
            <div
              className="absolute inset-0"
              style={{
                backgroundColor: `rgba(0, 0, 0, ${layout.darkOverlayOpacity})`,
              }}
            />

            {(isDragging || isResizing) && (
              <>
                <div className="pointer-events-none absolute left-1/2 top-0 bottom-0 w-px -translate-x-1/2 bg-cyan-400/60" />
                <div className="pointer-events-none absolute top-1/2 left-0 right-0 h-px -translate-y-1/2 bg-cyan-400/60" />
                <div className="pointer-events-none absolute left-[33.33%] top-0 bottom-0 w-px -translate-x-1/2 bg-cyan-400/30" />
                <div className="pointer-events-none absolute left-[66.66%] top-0 bottom-0 w-px -translate-x-1/2 bg-cyan-400/30" />
                <div className="pointer-events-none absolute top-[33.33%] left-0 right-0 h-px -translate-y-1/2 bg-cyan-400/30" />
                <div className="pointer-events-none absolute top-[66.66%] left-0 right-0 h-px -translate-y-1/2 bg-cyan-400/30" />
              </>
            )}

            {renderDraggableElement("hook", hookLayout, hookLayout.editedText || "", textElements.hookText)}
            {renderDraggableElement("supporting", supportingLayout, supportingLayout.editedText || "", textElements.supportingText)}
            {renderDraggableElement("cta", ctaLayout, ctaLayout.editedText || "", textElements.ctaText)}

            {logo && (
              <div
                className={`absolute cursor-move select-none transition-shadow ${
                  selectedElement === "logo" ? "ring-2 ring-primary ring-offset-2" : ""
                }`}
                style={{
                  left: `${layout.logoLayout?.x || 90}%`,
                  top: `${layout.logoLayout?.y || 90}%`,
                  transform: "translate(-50%, -50%)",
                  zIndex: selectedElement === "logo" ? 20 : 10,
                }}
                onMouseDown={(e) => handleLogoDrag(e)}
                onTouchStart={(e) => handleLogoDrag(e)}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedElement("logo");
                }}
                data-testid="draggable-logo"
              >
                <img
                  src={logo.url}
                  alt="Logo"
                  className="object-contain"
                  style={{
                    width: `${64 * (layout.logoLayout?.scale || 1)}px`,
                    height: `${64 * (layout.logoLayout?.scale || 1)}px`,
                  }}
                />
                {selectedElement === "logo" && (
                  <>
                    <div className="absolute -left-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Move className="h-3 w-3" />
                    </div>
                    <div
                      className="absolute -bottom-2 -right-2 flex h-5 w-5 cursor-se-resize items-center justify-center rounded-sm bg-primary text-primary-foreground"
                      onMouseDown={(e) => handleResize("logo", e)}
                      onTouchStart={(e) => handleResize("logo", e)}
                      data-testid="resize-handle-logo"
                    >
                      <div className="h-2 w-2 border-b-2 border-r-2 border-primary-foreground" />
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <aside className="w-full border-t lg:w-80 lg:border-l lg:border-t-0">
        <ScrollArea className="h-full max-h-[300px] lg:max-h-full">
          <div className="space-y-6 p-4">
            {(textQueues.hooks.length > 1 || textQueues.supportingTexts.length > 1 || textQueues.ctas.length > 1) && (
              <div className="space-y-3">
                <h3 className="text-sm font-medium">Text Combination</h3>
                <p className="text-xs text-muted-foreground">Select which text combination to style</p>
                {textQueues.hooks.length > 1 && editingCombination.hookId && (
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Hook</Label>
                    <Select
                      value={editingCombination.hookId}
                      onValueChange={(value) => onCombinationChange(
                        value,
                        editingCombination.supportingId,
                        editingCombination.ctaId
                      )}
                    >
                      <SelectTrigger data-testid="select-combination-hook">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {textQueues.hooks.map((h) => (
                          <SelectItem key={h.id} value={h.id}>{h.text.substring(0, 30)}{h.text.length > 30 ? "..." : ""}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                {textQueues.supportingTexts.length > 1 && editingCombination.supportingId && (
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Supporting</Label>
                    <Select
                      value={editingCombination.supportingId}
                      onValueChange={(value) => onCombinationChange(
                        editingCombination.hookId,
                        value,
                        editingCombination.ctaId
                      )}
                    >
                      <SelectTrigger data-testid="select-combination-supporting">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {textQueues.supportingTexts.map((s) => (
                          <SelectItem key={s.id} value={s.id}>{s.text.substring(0, 30)}{s.text.length > 30 ? "..." : ""}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                {textQueues.ctas.length > 1 && editingCombination.ctaId && (
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">CTA</Label>
                    <Select
                      value={editingCombination.ctaId}
                      onValueChange={(value) => onCombinationChange(
                        editingCombination.hookId,
                        editingCombination.supportingId,
                        value
                      )}
                    >
                      <SelectTrigger data-testid="select-combination-cta">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {textQueues.ctas.map((c) => (
                          <SelectItem key={c.id} value={c.id}>{c.text.substring(0, 30)}{c.text.length > 30 ? "..." : ""}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <Separator />
              </div>
            )}
            <div>
              <h3 className="mb-3 text-sm font-medium">Select Element</h3>
              <div className="flex flex-wrap gap-2">
                {[
                  { type: "hook" as ElementType, label: "Hook Text" },
                  { type: "supporting" as ElementType, label: "Supporting" },
                  { type: "cta" as ElementType, label: "CTA" },
                  ...(logo ? [{ type: "logo" as ElementType, label: "Logo" }] : []),
                ].map(({ type, label }) => (
                  <Button
                    key={type}
                    variant={selectedElement === type ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedElement(type)}
                    data-testid={`button-select-element-${type}`}
                  >
                    {type === "logo" && <ImageIcon className="mr-1 h-3 w-3" />}
                    {label}
                  </Button>
                ))}
              </div>
            </div>

            {selectedElement && selectedElement !== "logo" && selectedLayout && (
              <>
                <Separator />

                <div className="space-y-4">
                  <h3 className="text-sm font-medium">Text Style</h3>

                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground">Font Family</Label>
                    <Select
                      value={selectedLayout.style.fontFamily}
                      onValueChange={(value) =>
                        updateElementLayout(selectedElement, {
                          style: { ...selectedLayout.style, fontFamily: value },
                        })
                      }
                    >
                      <SelectTrigger data-testid="select-font-family">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {FONT_FAMILIES.map((font) => (
                          <SelectItem key={font} value={font}>
                            {font}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground">
                      Font Size: {selectedLayout.style.fontSize}px
                    </Label>
                    <Slider
                      value={[selectedLayout.style.fontSize]}
                      min={12}
                      max={120}
                      step={1}
                      onValueChange={([value]) =>
                        updateElementLayout(selectedElement, {
                          style: { ...selectedLayout.style, fontSize: value },
                        })
                      }
                      data-testid="slider-font-size"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground">
                      Scale: {Math.round((selectedLayout.scale || 1) * 100)}%
                    </Label>
                    <Slider
                      value={[selectedLayout.scale || 1]}
                      min={0.25}
                      max={4}
                      step={0.05}
                      onValueChange={([value]) =>
                        updateElementLayout(selectedElement, { scale: value })
                      }
                      data-testid="slider-scale"
                    />
                    <p className="text-xs text-muted-foreground">
                      Drag corner to resize, or adjust slider
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground">Text Color</Label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={selectedLayout.style.color}
                        onChange={(e) =>
                          updateElementLayout(selectedElement, {
                            style: { ...selectedLayout.style, color: e.target.value },
                          })
                        }
                        className="h-9 w-12 cursor-pointer rounded border"
                        data-testid="input-text-color"
                      />
                      <Input
                        value={selectedLayout.style.color}
                        onChange={(e) =>
                          updateElementLayout(selectedElement, {
                            style: { ...selectedLayout.style, color: e.target.value },
                          })
                        }
                        className="flex-1"
                        data-testid="input-text-color-hex"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Label className="text-xs text-muted-foreground">Alignment</Label>
                    <div className="flex gap-1">
                      {[
                        { align: "left" as const, icon: AlignLeft },
                        { align: "center" as const, icon: AlignCenter },
                        { align: "right" as const, icon: AlignRight },
                      ].map(({ align, icon: Icon }) => (
                        <Button
                          key={align}
                          variant={selectedLayout.style.textAlign === align ? "default" : "outline"}
                          size="icon"
                          onClick={() =>
                            updateElementLayout(selectedElement, {
                              style: { ...selectedLayout.style, textAlign: align },
                            })
                          }
                          data-testid={`button-align-${align}`}
                        >
                          <Icon className="h-4 w-4" />
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant={selectedLayout.style.fontWeight === "bold" ? "default" : "outline"}
                      size="icon"
                      onClick={() =>
                        updateElementLayout(selectedElement, {
                          style: {
                            ...selectedLayout.style,
                            fontWeight: selectedLayout.style.fontWeight === "bold" ? "normal" : "bold",
                          },
                        })
                      }
                      data-testid="button-toggle-bold"
                    >
                      <Bold className="h-4 w-4" />
                    </Button>
                    <Label className="text-xs text-muted-foreground">Bold</Label>
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium">Background Rectangle</h3>
                    <Switch
                      checked={selectedLayout.background.enabled}
                      onCheckedChange={(checked) =>
                        updateElementLayout(selectedElement, {
                          background: { ...selectedLayout.background, enabled: checked },
                        })
                      }
                      data-testid="switch-bg-enabled"
                    />
                  </div>

                  {selectedLayout.background.enabled && (
                    <>
                      <div className="space-y-2">
                        <Label className="text-xs text-muted-foreground">Background Color</Label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={selectedLayout.background.color}
                            onChange={(e) =>
                              updateElementLayout(selectedElement, {
                                background: { ...selectedLayout.background, color: e.target.value },
                              })
                            }
                            className="h-9 w-12 cursor-pointer rounded border"
                            data-testid="input-bg-color"
                          />
                          <Input
                            value={selectedLayout.background.color}
                            onChange={(e) =>
                              updateElementLayout(selectedElement, {
                                background: { ...selectedLayout.background, color: e.target.value },
                              })
                            }
                            className="flex-1"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label className="text-xs text-muted-foreground">
                          Opacity: {Math.round(selectedLayout.background.opacity * 100)}%
                        </Label>
                        <Slider
                          value={[selectedLayout.background.opacity]}
                          min={0}
                          max={1}
                          step={0.05}
                          onValueChange={([value]) =>
                            updateElementLayout(selectedElement, {
                              background: { ...selectedLayout.background, opacity: value },
                            })
                          }
                          data-testid="slider-bg-opacity"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label className="text-xs text-muted-foreground">
                          Padding: {selectedLayout.background.paddingX}px / {selectedLayout.background.paddingY}px
                        </Label>
                        <div className="grid grid-cols-2 gap-2">
                          <Slider
                            value={[selectedLayout.background.paddingX]}
                            min={0}
                            max={60}
                            step={2}
                            onValueChange={([value]) =>
                              updateElementLayout(selectedElement, {
                                background: { ...selectedLayout.background, paddingX: value },
                              })
                            }
                          />
                          <Slider
                            value={[selectedLayout.background.paddingY]}
                            min={0}
                            max={40}
                            step={2}
                            onValueChange={([value]) =>
                              updateElementLayout(selectedElement, {
                                background: { ...selectedLayout.background, paddingY: value },
                              })
                            }
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label className="text-xs text-muted-foreground">
                          Border Radius: {selectedLayout.background.borderRadius}px
                        </Label>
                        <Slider
                          value={[selectedLayout.background.borderRadius]}
                          min={0}
                          max={30}
                          step={1}
                          onValueChange={([value]) =>
                            updateElementLayout(selectedElement, {
                              background: { ...selectedLayout.background, borderRadius: value },
                            })
                          }
                          data-testid="slider-bg-radius"
                        />
                      </div>
                    </>
                  )}
                </div>

                <Separator />

                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">
                    Dark Overlay: {Math.round(layout.darkOverlayOpacity * 100)}%
                  </Label>
                  <Slider
                    value={[layout.darkOverlayOpacity]}
                    min={0}
                    max={0.8}
                    step={0.05}
                    onValueChange={([value]) =>
                      onLayoutChange({ ...layout, darkOverlayOpacity: value })
                    }
                    data-testid="slider-overlay-opacity"
                  />
                </div>
              </>
            )}

            {selectedElement === "logo" && logo && (
              <>
                <Separator />

                <div className="space-y-4">
                  <h3 className="text-sm font-medium">Logo Settings</h3>

                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground">
                      Scale: {Math.round((layout.logoLayout?.scale || 1) * 100)}%
                    </Label>
                    <Slider
                      value={[layout.logoLayout?.scale || 1]}
                      min={0.1}
                      max={4}
                      step={0.05}
                      onValueChange={([value]) =>
                        onLayoutChange({
                          ...layout,
                          logoLayout: { ...(layout.logoLayout || { x: 90, y: 90, scale: 1 }), scale: value },
                        })
                      }
                      data-testid="slider-logo-scale"
                    />
                    <p className="text-xs text-muted-foreground">
                      Drag corner to resize, or adjust slider
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground">Position</Label>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <p className="mb-1 text-xs text-muted-foreground">X: {Math.round(layout.logoLayout?.x || 90)}%</p>
                        <Slider
                          value={[layout.logoLayout?.x || 90]}
                          min={0}
                          max={100}
                          step={1}
                          onValueChange={([value]) =>
                            onLayoutChange({
                              ...layout,
                              logoLayout: { ...(layout.logoLayout || { x: 90, y: 90, scale: 1 }), x: value },
                            })
                          }
                          data-testid="slider-logo-x"
                        />
                      </div>
                      <div>
                        <p className="mb-1 text-xs text-muted-foreground">Y: {Math.round(layout.logoLayout?.y || 90)}%</p>
                        <Slider
                          value={[layout.logoLayout?.y || 90]}
                          min={0}
                          max={100}
                          step={1}
                          onValueChange={([value]) =>
                            onLayoutChange({
                              ...layout,
                              logoLayout: { ...(layout.logoLayout || { x: 90, y: 90, scale: 1 }), y: value },
                            })
                          }
                          data-testid="slider-logo-y"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">
                    Dark Overlay: {Math.round(layout.darkOverlayOpacity * 100)}%
                  </Label>
                  <Slider
                    value={[layout.darkOverlayOpacity]}
                    min={0}
                    max={0.8}
                    step={0.05}
                    onValueChange={([value]) =>
                      onLayoutChange({ ...layout, darkOverlayOpacity: value })
                    }
                    data-testid="slider-overlay-opacity-logo"
                  />
                </div>
              </>
            )}
          </div>
        </ScrollArea>
      </aside>
    </div>
  );
}
