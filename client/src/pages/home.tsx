import { useState, useRef, useEffect } from "react";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { BackgroundUpload } from "@/components/BackgroundUpload";
import { LogoUpload } from "@/components/LogoUpload";
import { TextInputs } from "@/components/TextInputs";
import { CanvasPreview } from "@/components/CanvasPreview";
import { PermutationGallery } from "@/components/PermutationGallery";
import { StyleEditor } from "@/components/StyleEditor";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Palette } from "lucide-react";
import type { 
  UploadedImage, 
  TextElement, 
  LogoPosition, 
  TextQueues, 
  DraftTexts,
  AdLayout,
  LayoutStore,
} from "@shared/schema";
import { getCombinationKey } from "@shared/schema";

const DEFAULT_LAYOUT: AdLayout = {
  hookLayout: {
    x: 50,
    y: 35,
    scale: 1,
    style: { fontFamily: "Inter", fontSize: 48, color: "#ffffff", textAlign: "center", fontWeight: "bold" },
    background: { enabled: false, color: "#000000", opacity: 0.5, paddingX: 20, paddingY: 10, borderRadius: 8 },
  },
  supportingLayout: {
    x: 50,
    y: 55,
    scale: 1,
    style: { fontFamily: "Inter", fontSize: 24, color: "#ffffff", textAlign: "center", fontWeight: "normal" },
    background: { enabled: false, color: "#000000", opacity: 0.5, paddingX: 20, paddingY: 10, borderRadius: 8 },
  },
  ctaLayout: {
    x: 50,
    y: 75,
    scale: 1,
    style: { fontFamily: "Inter", fontSize: 20, color: "#ffffff", textAlign: "center", fontWeight: "bold" },
    background: { enabled: true, color: "#2563eb", opacity: 1, paddingX: 30, paddingY: 12, borderRadius: 6 },
  },
  logoLayout: { x: 90, y: 90, scale: 1 },
  darkOverlayOpacity: 0.4,
};

export default function Home() {
  const [backgrounds, setBackgrounds] = useState<UploadedImage[]>([]);
  const [selectedBackgroundId, setSelectedBackgroundId] = useState<string | null>(null);
  const [logo, setLogo] = useState<UploadedImage | null>(null);
  const [logoPosition, setLogoPosition] = useState<LogoPosition>("bottom-right");
  const [draftTexts, setDraftTexts] = useState<DraftTexts>({
    hookText: "",
    supportingText: "",
    ctaText: "",
  });
  const [textQueues, setTextQueues] = useState<TextQueues>({
    hooks: [],
    supportingTexts: [],
    ctas: [],
  });

  const [isStyleMode, setIsStyleMode] = useState(false);
  const [layoutStore, setLayoutStore] = useState<LayoutStore>({});
  const [editingLayout, setEditingLayout] = useState<AdLayout>(DEFAULT_LAYOUT);
  const [editingCombination, setEditingCombination] = useState<{
    hookId: string | null;
    supportingId: string | null;
    ctaId: string | null;
  }>({ hookId: null, supportingId: null, ctaId: null });
  
  const editingCombinationRef = useRef(editingCombination);
  useEffect(() => {
    editingCombinationRef.current = editingCombination;
  }, [editingCombination]);

  const selectedBackground = backgrounds.find((bg) => bg.id === selectedBackgroundId) || null;

  // Auto-save layout whenever it changes
  useEffect(() => {
    if (!isStyleMode || !selectedBackground) return;
    const current = editingCombinationRef.current;
    const combinationKey = getCombinationKey(current.hookId, current.supportingId, current.ctaId);
    
    setLayoutStore((prev) => ({
      ...prev,
      [selectedBackground.id]: {
        ...prev[selectedBackground.id],
        [combinationKey]: editingLayout,
      },
    }));
  }, [editingLayout, isStyleMode, selectedBackground]);

  const getEditingText = (): TextElement => {
    const hook = editingCombination.hookId 
      ? textQueues.hooks.find(h => h.id === editingCombination.hookId)?.text 
      : draftTexts.hookText;
    const supporting = editingCombination.supportingId 
      ? textQueues.supportingTexts.find(s => s.id === editingCombination.supportingId)?.text 
      : draftTexts.supportingText;
    const cta = editingCombination.ctaId 
      ? textQueues.ctas.find(c => c.id === editingCombination.ctaId)?.text 
      : draftTexts.ctaText;
    return {
      hookText: hook || "",
      supportingText: supporting || "",
      ctaText: cta || "",
    };
  };

  const previewText: TextElement = {
    hookText: draftTexts.hookText || (textQueues.hooks.length > 0 ? textQueues.hooks[0].text : ""),
    supportingText: draftTexts.supportingText || (textQueues.supportingTexts.length > 0 ? textQueues.supportingTexts[0].text : ""),
    ctaText: draftTexts.ctaText || (textQueues.ctas.length > 0 ? textQueues.ctas[0].text : ""),
  };

  const deepCloneLayout = (layout: AdLayout): AdLayout => {
    return JSON.parse(JSON.stringify(layout));
  };

  const enterStyleMode = () => {
    if (!selectedBackground) return;
    const initialHookId = textQueues.hooks.length > 0 ? textQueues.hooks[0].id : null;
    const initialSupportingId = textQueues.supportingTexts.length > 0 ? textQueues.supportingTexts[0].id : null;
    const initialCtaId = textQueues.ctas.length > 0 ? textQueues.ctas[0].id : null;
    
    const newCombination = { hookId: initialHookId, supportingId: initialSupportingId, ctaId: initialCtaId };
    editingCombinationRef.current = newCombination;
    setEditingCombination(newCombination);
    
    const combinationKey = getCombinationKey(initialHookId, initialSupportingId, initialCtaId);
    const bgLayouts = layoutStore[selectedBackground.id];
    const existingLayout = bgLayouts?.[combinationKey];
    
    if (existingLayout) {
      setEditingLayout(deepCloneLayout(existingLayout));
    } else if (bgLayouts && Object.keys(bgLayouts).length > 0) {
      const firstExistingLayout = Object.values(bgLayouts)[0];
      setEditingLayout(deepCloneLayout(firstExistingLayout));
    } else {
      setEditingLayout(deepCloneLayout(DEFAULT_LAYOUT));
    }
    setIsStyleMode(true);
  };

  const handleCombinationChange = (hookId: string | null, supportingId: string | null, ctaId: string | null) => {
    if (!selectedBackground) return;
    const newCombination = { hookId, supportingId, ctaId };
    editingCombinationRef.current = newCombination;
    setEditingCombination(newCombination);
    const combinationKey = getCombinationKey(hookId, supportingId, ctaId);
    const bgLayouts = layoutStore[selectedBackground.id];
    const existingLayout = bgLayouts?.[combinationKey];
    
    if (existingLayout) {
      setEditingLayout(deepCloneLayout(existingLayout));
    } else if (bgLayouts && Object.keys(bgLayouts).length > 0) {
      const firstExistingLayout = Object.values(bgLayouts)[0];
      setEditingLayout(deepCloneLayout(firstExistingLayout));
    } else {
      setEditingLayout(deepCloneLayout(DEFAULT_LAYOUT));
    }
  };

  const getAllCombinations = () => {
    const hooks = textQueues.hooks.length > 0 
      ? textQueues.hooks.map(h => ({ id: h.id, text: h.text }))
      : [{ id: null as string | null, text: draftTexts.hookText || "Hook text" }];
    const supportings = textQueues.supportingTexts.length > 0 
      ? textQueues.supportingTexts.map(s => ({ id: s.id, text: s.text }))
      : [{ id: null as string | null, text: draftTexts.supportingText || "Supporting text" }];
    const ctas = textQueues.ctas.length > 0 
      ? textQueues.ctas.map(c => ({ id: c.id, text: c.text }))
      : [{ id: null as string | null, text: draftTexts.ctaText || "CTA" }];

    const combinations: { hookId: string | null; supportingId: string | null; ctaId: string | null; key: string }[] = [];
    for (const hook of hooks) {
      for (const supporting of supportings) {
        for (const cta of ctas) {
          combinations.push({
            hookId: hook.id,
            supportingId: supporting.id,
            ctaId: cta.id,
            key: getCombinationKey(hook.id, supporting.id, cta.id),
          });
        }
      }
    }
    return combinations;
  };

  const saveLayout = () => {
    if (!selectedBackground) return;
    const current = editingCombinationRef.current;
    const combinationKey = getCombinationKey(current.hookId, current.supportingId, current.ctaId);
    
    setLayoutStore((prev) => ({
      ...prev,
      [selectedBackground.id]: {
        ...prev[selectedBackground.id],
        [combinationKey]: editingLayout,
      },
    }));

    const allCombinations = getAllCombinations();
    const currentIndex = allCombinations.findIndex(c => c.key === combinationKey);
    
    if (currentIndex < allCombinations.length - 1) {
      const nextCombo = allCombinations[currentIndex + 1];
      handleCombinationChange(nextCombo.hookId, nextCombo.supportingId, nextCombo.ctaId);
    } else {
      const currentBgIndex = backgrounds.findIndex(bg => bg.id === selectedBackground.id);
      if (currentBgIndex < backgrounds.length - 1) {
        const nextBg = backgrounds[currentBgIndex + 1];
        setSelectedBackgroundId(nextBg.id);
        setIsStyleMode(false);
        setTimeout(() => {
          setIsStyleMode(true);
          const firstCombo = allCombinations[0];
          const newCombination = { hookId: firstCombo.hookId, supportingId: firstCombo.supportingId, ctaId: firstCombo.ctaId };
          editingCombinationRef.current = newCombination;
          setEditingCombination(newCombination);
          const bgLayouts = layoutStore[nextBg.id];
          const existingLayout = bgLayouts?.[firstCombo.key];
          if (existingLayout) {
            setEditingLayout(deepCloneLayout(existingLayout));
          } else if (bgLayouts && Object.keys(bgLayouts).length > 0) {
            setEditingLayout(deepCloneLayout(Object.values(bgLayouts)[0]));
          } else {
            setEditingLayout(deepCloneLayout(DEFAULT_LAYOUT));
          }
        }, 50);
      } else {
        setIsStyleMode(false);
      }
    }
  };

  const cancelStyleMode = () => {
    setIsStyleMode(false);
  };

  const copyLayoutToSameBackground = () => {
    if (!selectedBackground) return;
    const allCombinations = getAllCombinations();
    const newBgLayouts: Record<string, AdLayout> = {};
    
    for (const combo of allCombinations) {
      newBgLayouts[combo.key] = deepCloneLayout(editingLayout);
    }
    
    setLayoutStore((prev) => ({
      ...prev,
      [selectedBackground.id]: newBgLayouts,
    }));
  };

  const copyLayoutToAllImages = () => {
    const allCombinations = getAllCombinations();
    const newLayoutStore: LayoutStore = {};
    
    for (const bg of backgrounds) {
      const bgLayouts: Record<string, AdLayout> = {};
      for (const combo of allCombinations) {
        bgLayouts[combo.key] = deepCloneLayout(editingLayout);
      }
      newLayoutStore[bg.id] = bgLayouts;
    }
    
    setLayoutStore(newLayoutStore);
  };

  return (
    <div className="flex h-screen w-full flex-col bg-background">
      <header className="flex h-14 flex-shrink-0 items-center justify-between gap-4 border-b px-4 lg:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
          <h1 className="text-lg font-semibold" data-testid="text-app-title">
            AdForge
          </h1>
        </div>
        <ThemeToggle />
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="hidden w-80 flex-shrink-0 border-r lg:block">
          <ScrollArea className="h-full">
            <div className="space-y-6 p-4">
              <BackgroundUpload
                backgrounds={backgrounds}
                onBackgroundsChange={setBackgrounds}
                selectedBackgroundId={selectedBackgroundId}
                onSelectBackground={setSelectedBackgroundId}
              />

              <Separator />

              <TextInputs
                draftTexts={draftTexts}
                onDraftTextsChange={setDraftTexts}
                textQueues={textQueues}
                onTextQueuesChange={setTextQueues}
              />

              <Separator />

              <LogoUpload
                logo={logo}
                onLogoChange={setLogo}
                position={logoPosition}
                onPositionChange={setLogoPosition}
              />
            </div>
          </ScrollArea>
        </aside>

        <main className="flex flex-1 flex-col overflow-hidden">
          {isStyleMode && selectedBackground ? (
            <StyleEditor
              background={selectedBackground}
              textElements={getEditingText()}
              logo={logo}
              logoPosition={logoPosition}
              layout={editingLayout}
              onLayoutChange={setEditingLayout}
              onSave={saveLayout}
              onCancel={cancelStyleMode}
              onCopyToSameBackground={copyLayoutToSameBackground}
              onCopyToAllImages={copyLayoutToAllImages}
              textQueues={textQueues}
              editingCombination={editingCombination}
              onCombinationChange={handleCombinationChange}
              layoutStore={layoutStore}
              draftTexts={draftTexts}
              backgrounds={backgrounds}
            />
          ) : (
            <>
              <div className="flex-1 overflow-hidden">
                <CanvasPreview
                  background={selectedBackground}
                  textElements={previewText}
                  logo={logo}
                  logoPosition={logoPosition}
                />
              </div>

              {selectedBackground && (
                <div className="flex-shrink-0 border-t bg-muted/30 px-4 py-3">
                  <div className="flex items-center justify-between gap-4">
                    {backgrounds.length > 1 ? (
                      <div className="flex items-center gap-2 overflow-x-auto">
                        {backgrounds.map((bg) => (
                          <button
                            key={bg.id}
                            className={`relative h-12 w-20 flex-shrink-0 overflow-hidden rounded-md transition-all ${
                              selectedBackgroundId === bg.id
                                ? "ring-2 ring-primary ring-offset-2 ring-offset-background"
                                : "opacity-60 hover:opacity-100"
                            }`}
                            onClick={() => setSelectedBackgroundId(bg.id)}
                            data-testid={`button-select-background-${bg.id}`}
                          >
                            <img
                              src={bg.url}
                              alt={bg.name}
                              className="h-full w-full object-cover"
                            />
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div />
                    )}
                    <Button
                      variant="outline"
                      onClick={enterStyleMode}
                      data-testid="button-style-align"
                    >
                      <Palette className="mr-2 h-4 w-4" />
                      Style & Align
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </main>

        <aside className="hidden w-72 flex-shrink-0 border-l xl:block">
          <PermutationGallery
            backgrounds={backgrounds}
            textQueues={textQueues}
            draftTexts={draftTexts}
            logo={logo}
            logoPosition={logoPosition}
            layoutStore={layoutStore}
          />
        </aside>
      </div>

      <div className="block border-t p-4 lg:hidden">
        <div className="space-y-4">
          <details className="group">
            <summary className="flex cursor-pointer items-center justify-between rounded-md bg-muted/50 px-4 py-2 text-sm font-medium">
              <span>Upload & Configure</span>
              <svg
                className="h-4 w-4 transition-transform group-open:rotate-180"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </summary>
            <div className="mt-4 space-y-6">
              <BackgroundUpload
                backgrounds={backgrounds}
                onBackgroundsChange={setBackgrounds}
                selectedBackgroundId={selectedBackgroundId}
                onSelectBackground={setSelectedBackgroundId}
              />
              <Separator />
              <TextInputs
                draftTexts={draftTexts}
                onDraftTextsChange={setDraftTexts}
                textQueues={textQueues}
                onTextQueuesChange={setTextQueues}
              />
              <Separator />
              <LogoUpload
                logo={logo}
                onLogoChange={setLogo}
                position={logoPosition}
                onPositionChange={setLogoPosition}
              />
            </div>
          </details>

          <details className="group xl:hidden">
            <summary className="flex cursor-pointer items-center justify-between rounded-md bg-muted/50 px-4 py-2 text-sm font-medium">
              <span>Generated Ads</span>
              <svg
                className="h-4 w-4 transition-transform group-open:rotate-180"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </summary>
            <div className="mt-4">
              <PermutationGallery
                backgrounds={backgrounds}
                textQueues={textQueues}
                draftTexts={draftTexts}
                logo={logo}
                logoPosition={logoPosition}
                layoutStore={layoutStore}
              />
            </div>
          </details>
        </div>
      </div>
    </div>
  );
}
