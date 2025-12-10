import { useState } from "react";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { BackgroundUpload } from "@/components/BackgroundUpload";
import { LogoUpload } from "@/components/LogoUpload";
import { TextInputs } from "@/components/TextInputs";
import { CanvasPreview } from "@/components/CanvasPreview";
import { PermutationGallery } from "@/components/PermutationGallery";
import { ThemeToggle } from "@/components/ThemeToggle";
import type { UploadedImage, TextElement, LogoPosition, TextQueues, DraftTexts } from "@shared/schema";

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

  const selectedBackground = backgrounds.find((bg) => bg.id === selectedBackgroundId) || null;

  const previewText: TextElement = {
    hookText: draftTexts.hookText || (textQueues.hooks.length > 0 ? textQueues.hooks[0].text : ""),
    supportingText: draftTexts.supportingText || (textQueues.supportingTexts.length > 0 ? textQueues.supportingTexts[0].text : ""),
    ctaText: draftTexts.ctaText || (textQueues.ctas.length > 0 ? textQueues.ctas[0].text : ""),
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
          <div className="flex-1 overflow-hidden">
            <CanvasPreview
              background={selectedBackground}
              textElements={previewText}
              logo={logo}
              logoPosition={logoPosition}
            />
          </div>

          {backgrounds.length > 1 && (
            <div className="flex-shrink-0 border-t bg-muted/30 px-4 py-3">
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
            </div>
          )}
        </main>

        <aside className="hidden w-72 flex-shrink-0 border-l xl:block">
          <PermutationGallery
            backgrounds={backgrounds}
            textQueues={textQueues}
            draftTexts={draftTexts}
            logo={logo}
            logoPosition={logoPosition}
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
                queuedTexts={queuedTexts}
                currentText={currentText}
                logo={logo}
                logoPosition={logoPosition}
              />
            </div>
          </details>
        </div>
      </div>
    </div>
  );
}
