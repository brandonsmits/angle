# AdForge - Image Ad Creation Tool

## Overview

AdForge is a client-side image ad creation tool that allows users to combine background images, text overlays, and logos to generate professional ad variations. The app follows a workflow of upload → customize → generate → export, with all ad rendering happening in the browser using HTML5 Canvas.

The application is built as a full-stack TypeScript project with a React frontend and Express backend. The backend primarily handles static file serving and object storage operations, while the core ad generation logic runs entirely on the client.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: React Query for server state, React useState for local UI state
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style)
- **Build Tool**: Vite with hot module replacement

The frontend follows a component-based architecture with a three-column layout:
- Left sidebar: Upload controls and text inputs
- Center: Canvas preview with real-time rendering
- Right panel: Generated ad variations gallery

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Runtime**: Node.js with tsx for development
- **Build**: esbuild for production bundling

The backend is minimal, handling:
- Static file serving for the SPA
- Object storage operations via Google Cloud Storage
- Presigned URL generation for file uploads

### Ad Rendering System
All ad generation happens client-side using the HTML5 Canvas API (`client/src/lib/renderAd.ts`). This includes:
- Background image compositing
- Text overlay rendering with dynamic font sizing
- Logo placement with configurable positioning
- Dark overlay for text readability

### Data Flow
1. Users upload images locally (stored as blob URLs)
2. Text elements (hooks, supporting texts, CTAs) are queued independently
3. Canvas renders preview in real-time (showing draft text when queues are empty)
4. Generation creates Cartesian product: backgrounds × hooks × supportingTexts × CTAs
5. Generated ads exported as data URLs
6. Batch export creates ZIP file using JSZip

### Independent Text Queuing System
Each text element type has its own queue, managed in `TextInputs.tsx`:
- **Hooks Queue**: Headlines/attention-grabbers (up to 100 characters each)
- **Supporting Texts Queue**: Secondary text (up to 200 characters each)
- **CTAs Queue**: Call-to-action buttons (up to 100 characters each)

Each queue has:
- Dedicated input field with add button
- Visual badges showing queued items with remove buttons
- Independent management (add/remove doesn't affect other queues)

**Permutation Formula**: Total ads = backgrounds × hooks × supportingTexts × CTAs
Example: 2 backgrounds × 3 hooks × 2 supporting × 2 CTAs = 24 unique ads

**Note on Responsive Layout**: The TextInputs component renders twice (desktop sidebar + mobile accordion), which may cause duplicate data-testids in automated testing. This is expected behavior.

### Key Features
- **Independent text queuing**: Queue hooks, supporting texts, and CTAs separately
- **Cartesian product generation**: Creates all possible combinations automatically
- **Real-time preview**: Canvas updates as you type or change settings
- **Batch selection/download**: Select individual ads or use select-all for ZIP export
- **Dark mode**: Full theme support via ThemeProvider
- **Style & Align mode**: WYSIWYG editor for customizing text positioning and styling

### Style & Align Mode
Accessible via the "Style & Align" button when a background is selected. Features:

**Text Positioning**:
- Drag-and-drop text elements anywhere on the canvas
- Positions stored as percentage-based coordinates for responsive rendering

**Text Styling**:
- Font family selection (Inter, Arial, Helvetica, Georgia, etc.)
- Font size slider (12-72px)
- Scale slider (25%-400%) for proportional resizing
- Text color picker
- Text alignment (left, center, right)
- Bold weight toggle

**Resizable Elements**:
- Drag corner handle (bottom-right) to resize any text element or logo
- Scale affects font size proportionally along with background padding and border radius
- Independent slider control available in the sidebar
- Scale property stored in layout (range 0.25 to 4.0, default 1.0)

**Background Rectangles**:
- Toggle background box behind text
- Color picker for background
- Opacity slider
- Padding and border radius controls

**Per-Combination Layouts**:
- Each background + text combination can have unique styling
- Combination selector appears when multiple items are in queues
- Layouts persist in layoutStore keyed by backgroundId + combinationKey

**Permutation Navigator**:
- Left sidebar in Style mode shows all text combinations for the selected background
- Each permutation displays truncated hook, supporting text, and CTA badge
- Green checkmark indicates combinations that have been styled
- Click any permutation to switch and style it

**Logo Placement**:
- Fully draggable logo positioning (anywhere on canvas)
- Resizable via corner drag handle or scale slider (10%-400%)
- Position controls via X/Y sliders in sidebar
- Logo selection button available when logo is uploaded

**Smart Styling Defaults**:
- When switching between permutations on the same background, styling carries over
- Logo positioning, dark overlay, text positions, and scales are preserved
- Uses deep cloning to ensure all layout properties transfer correctly
- New combinations inherit settings from any previously styled combination on the same background

**Auto-Save**:
- Layouts automatically save on every change (no manual save button needed)
- Changes are persisted to layoutStore immediately as you drag, resize, or adjust settings
- Exit Style Mode button at top of canvas (Cancel removed since all changes save automatically)

**Copy Layout Functions**:
- "Copy to All Permutations" - Applies current layout to all text combinations on the same background
- "Copy to All Images" - Applies current layout to all backgrounds (same combination key)
- Both use deep cloning to preserve all layout properties including logo, overlay, and text styles

**Alignment Guides**:
- Visual guides appear when dragging or resizing elements
- Center lines: Horizontal and vertical center at 50%
- Rule of thirds: Lines at 33.33% and 66.66% (both horizontal and vertical)
- Guides shown as dashed cyan lines for precise element positioning

**Keyboard Navigation**:
- Arrow keys move the selected element by 1% (precise positioning)
- Shift + Arrow keys move the selected element by 10% (faster movement)
- Works for all text elements (hook, supporting, CTA) and logo
- Disabled when editing text inline

**Technical Implementation**:
- `StyleEditor.tsx`: WYSIWYG editor component with draggable elements and permutation navigator
- `layoutStore` state in home.tsx: Maps backgroundId → combinationKey → AdLayout
- `editingCombinationRef`: Ref-based tracking for race-condition-free saves
- `deepCloneLayout`: Ensures full layout (including logo, overlay) carries over
- `renderAd.ts`: Applies saved layouts when generating final ads

### Database Schema
The schema (`shared/schema.ts`) defines Zod validation schemas for:
- Text elements (hook, supporting text, CTA)
- Logo positions (four corners)
- Ad configuration objects

Note: While Drizzle is configured, the app currently uses in-memory storage since all processing is client-side.

## External Dependencies

### Cloud Services
- **Google Cloud Storage**: Object storage for uploaded files, accessed via `@google-cloud/storage` through Replit's sidecar authentication proxy

### Key Libraries
- **Uppy**: File upload handling with dashboard UI
- **JSZip**: Client-side ZIP file generation for batch exports
- **file-saver**: Triggering file downloads in the browser

### UI Components
- **shadcn/ui**: Pre-built accessible components based on Radix UI primitives
- **Lucide React**: Icon library
- **Tailwind CSS**: Utility-first styling with custom design tokens

### Development Tools
- **Vite**: Development server and build tool
- **Drizzle Kit**: Database schema management (configured for PostgreSQL)
- **TypeScript**: Full type safety across frontend and backend