import { useState, useCallback } from "react";
import { Download, Package, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { renderAdToCanvas, loadImage } from "@/lib/renderAd";
import type { UploadedImage, TextElement, LogoPosition, GeneratedAd, TextQueues, DraftTexts, LayoutStore, AdLayout } from "@shared/schema";
import { getCombinationKey } from "@shared/schema";

interface PermutationGalleryProps {
  backgrounds: UploadedImage[];
  textQueues: TextQueues;
  draftTexts: DraftTexts;
  logo: UploadedImage | null;
  logoPosition: LogoPosition;
  layoutStore?: LayoutStore;
}

interface CombinationWithKey {
  textElement: TextElement;
  hookId: string | null;
  supportingId: string | null;
  ctaId: string | null;
}

export function PermutationGallery({
  backgrounds,
  textQueues,
  draftTexts,
  logo,
  logoPosition,
  layoutStore = {},
}: PermutationGalleryProps) {
  const [generatedAds, setGeneratedAds] = useState<GeneratedAd[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const canGenerate = backgrounds.length > 0;

  const generateTextCombinationsWithKeys = (): CombinationWithKey[] => {
    const hooksWithIds = textQueues.hooks.length > 0 
      ? textQueues.hooks.map((h) => ({ text: h.text, id: h.id }))
      : [{ text: draftTexts.hookText || "", id: null as string | null }];
    
    const supportingWithIds = textQueues.supportingTexts.length > 0
      ? textQueues.supportingTexts.map((s) => ({ text: s.text, id: s.id }))
      : [{ text: draftTexts.supportingText || "", id: null as string | null }];
    
    const ctasWithIds = textQueues.ctas.length > 0
      ? textQueues.ctas.map((c) => ({ text: c.text, id: c.id }))
      : [{ text: draftTexts.ctaText || "", id: null as string | null }];

    const combinations: CombinationWithKey[] = [];
    for (const hook of hooksWithIds) {
      for (const supporting of supportingWithIds) {
        for (const cta of ctasWithIds) {
          combinations.push({
            textElement: {
              hookText: hook.text,
              supportingText: supporting.text,
              ctaText: cta.text,
            },
            hookId: hook.id,
            supportingId: supporting.id,
            ctaId: cta.id,
          });
        }
      }
    }
    return combinations;
  };

  const handleGenerate = useCallback(async () => {
    if (!canGenerate) return;

    setIsGenerating(true);
    setGeneratedAds([]);
    setSelectedIds(new Set());

    const newAds: GeneratedAd[] = [];
    const canvas = document.createElement("canvas");
    const textCombinations = generateTextCombinationsWithKeys();

    let logoImg: HTMLImageElement | null = null;
    if (logo) {
      try {
        logoImg = await loadImage(logo.url);
      } catch {
        logoImg = null;
      }
    }

    for (const bg of backgrounds) {
      try {
        const bgImg = await loadImage(bg.url);

        for (const combo of textCombinations) {
          const combinationKey = getCombinationKey(combo.hookId, combo.supportingId, combo.ctaId);
          const layout = layoutStore[bg.id]?.[combinationKey];

          renderAdToCanvas({
            canvas,
            backgroundImage: bgImg,
            logoImage: logoImg,
            textElements: combo.textElement,
            logoPosition,
            layout,
          });

          const dataUrl = canvas.toDataURL("image/png");

          const ad: GeneratedAd = {
            id: crypto.randomUUID(),
            backgroundId: bg.id,
            backgroundUrl: bg.url,
            textElements: { ...combo.textElement },
            logoUrl: logo?.url || null,
            logoPosition,
            dataUrl,
          };
          newAds.push(ad);
        }
      } catch (error) {
        console.error("Error generating ad for background:", bg.name, error);
      }
    }

    setGeneratedAds(newAds);
    setSelectedIds(new Set(newAds.map((ad) => ad.id)));
    setIsGenerating(false);
  }, [canGenerate, backgrounds, textQueues, draftTexts, logo, logoPosition, layoutStore]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === generatedAds.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(generatedAds.map((ad) => ad.id)));
    }
  };

  const handleDownloadSingle = (ad: GeneratedAd) => {
    if (!ad.dataUrl) return;

    const link = document.createElement("a");
    link.download = `ad-${ad.id.slice(0, 8)}.png`;
    link.href = ad.dataUrl;
    link.click();
  };

  const handleDownloadSelected = async () => {
    const selected = generatedAds.filter((ad) => selectedIds.has(ad.id));
    if (selected.length === 0) return;

    if (selected.length === 1) {
      handleDownloadSingle(selected[0]);
      return;
    }

    setIsDownloading(true);

    const zip = new JSZip();
    const folder = zip.folder("ads");

    selected.forEach((ad, index) => {
      if (ad.dataUrl && folder) {
        const base64 = ad.dataUrl.split(",")[1];
        folder.file(`ad-${index + 1}.png`, base64, { base64: true });
      }
    });

    const blob = await zip.generateAsync({ type: "blob" });
    saveAs(blob, "ads.zip");

    setIsDownloading(false);
  };

  const handleDownloadAll = async () => {
    if (generatedAds.length === 0) return;

    setIsDownloading(true);

    if (generatedAds.length === 1 && generatedAds[0].dataUrl) {
      handleDownloadSingle(generatedAds[0]);
      setIsDownloading(false);
      return;
    }

    const zip = new JSZip();
    const folder = zip.folder("ads");

    generatedAds.forEach((ad, index) => {
      if (ad.dataUrl && folder) {
        const base64 = ad.dataUrl.split(",")[1];
        folder.file(`ad-${index + 1}.png`, base64, { base64: true });
      }
    });

    const blob = await zip.generateAsync({ type: "blob" });
    saveAs(blob, "all-ads.zip");

    setIsDownloading(false);
  };

  const hooksCount = Math.max(1, textQueues.hooks.length);
  const supportingCount = Math.max(1, textQueues.supportingTexts.length);
  const ctasCount = Math.max(1, textQueues.ctas.length);
  const textCombinationCount = hooksCount * supportingCount * ctasCount;
  const expectedPermutations = backgrounds.length * textCombinationCount;

  return (
    <div className="flex h-full flex-col">
      <div className="flex-shrink-0 space-y-4 p-4">
        <Button
          className="w-full"
          size="lg"
          onClick={handleGenerate}
          disabled={!canGenerate || isGenerating}
          data-testid="button-generate"
        >
          {isGenerating ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Package className="mr-2 h-4 w-4" />
              Generate ({expectedPermutations} ads)
            </>
          )}
        </Button>

        {!canGenerate && (
          <p className="text-center text-xs text-muted-foreground">
            Upload at least one background to generate ads
          </p>
        )}

        {canGenerate && (
          <p className="text-center text-xs text-muted-foreground">
            {backgrounds.length} bg × {hooksCount} hooks × {supportingCount} supporting × {ctasCount} CTAs
          </p>
        )}
      </div>

      {generatedAds.length > 0 && (
        <>
          <div className="flex items-center justify-between gap-2 border-t px-4 py-2">
            <label
              className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
              data-testid="button-select-all"
            >
              <Checkbox
                checked={selectedIds.size === generatedAds.length}
                onCheckedChange={toggleSelectAll}
              />
              <span>
                {selectedIds.size === generatedAds.length
                  ? "Deselect All"
                  : "Select All"}
              </span>
            </label>
            <span className="text-xs text-muted-foreground">
              {selectedIds.size} of {generatedAds.length} selected
            </span>
          </div>

          <ScrollArea className="flex-1 px-4">
            <div className="grid grid-cols-2 gap-3 pb-4">
              {generatedAds.map((ad) => (
                <MiniAdCard
                  key={ad.id}
                  ad={ad}
                  isSelected={selectedIds.has(ad.id)}
                  onToggleSelect={() => toggleSelect(ad.id)}
                  onDownload={() => handleDownloadSingle(ad)}
                />
              ))}
            </div>
          </ScrollArea>

          <div className="flex-shrink-0 space-y-2 border-t p-4">
            <Button
              variant="outline"
              className="w-full"
              onClick={handleDownloadSelected}
              disabled={selectedIds.size === 0 || isDownloading}
              data-testid="button-download-selected"
            >
              {isDownloading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Download className="mr-2 h-4 w-4" />
              )}
              Download Selected ({selectedIds.size})
            </Button>
            <Button
              variant="secondary"
              className="w-full"
              onClick={handleDownloadAll}
              disabled={isDownloading}
              data-testid="button-download-all"
            >
              {isDownloading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Download className="mr-2 h-4 w-4" />
              )}
              Download All as ZIP
            </Button>
          </div>
        </>
      )}

      {generatedAds.length === 0 && canGenerate && (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 p-4 text-center text-muted-foreground">
          <Package className="h-10 w-10 opacity-50" />
          <p className="text-sm">Generated ads will appear here</p>
          <p className="text-xs">
            Click "Generate" to create your ads
          </p>
        </div>
      )}
    </div>
  );
}

interface MiniAdCardProps {
  ad: GeneratedAd;
  isSelected: boolean;
  onToggleSelect: () => void;
  onDownload: () => void;
}

function MiniAdCard({
  ad,
  isSelected,
  onToggleSelect,
  onDownload,
}: MiniAdCardProps) {
  return (
    <Card
      className={`group relative overflow-hidden transition-all ${
        isSelected ? "ring-2 ring-primary" : ""
      }`}
      data-testid={`card-generated-ad-${ad.id}`}
    >
      <div className="aspect-video">
        {ad.dataUrl && (
          <img
            src={ad.dataUrl}
            alt="Generated ad"
            className="h-full w-full object-cover"
          />
        )}
      </div>

      <div className="absolute left-2 top-2">
        <Checkbox
          checked={isSelected}
          onCheckedChange={onToggleSelect}
          className="bg-white/80"
          data-testid={`checkbox-ad-${ad.id}`}
        />
      </div>

      <Button
        variant="ghost"
        size="icon"
        className="absolute right-2 top-2 h-7 w-7 bg-white/80 opacity-0 transition-opacity group-hover:opacity-100"
        onClick={onDownload}
        data-testid={`button-download-ad-${ad.id}`}
      >
        <Download className="h-4 w-4" />
      </Button>
    </Card>
  );
}
