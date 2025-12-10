# Image Ad Creation App - Design Guidelines

## Design Approach

**Selected Approach:** Design System (Material Design) with Creative Tool Influences (Figma/Canva)

**Justification:** This is a utility-focused creative tool requiring efficiency, clarity, and professional polish. Material Design provides the structured foundation, while borrowing visual patterns from Figma and Canva ensures an intuitive creative workflow.

**Key Principles:**
- Clarity over decoration: Every element serves the creation workflow
- Visual hierarchy guides users through upload → customize → generate → export
- Generous workspace: Canvas preview dominates the interface
- Instant feedback: Real-time preview of all changes

## Typography

**Font Families:**
- Primary: Inter (interface, labels, buttons)
- Display: Inter (headings, emphasized text)

**Hierarchy:**
- Page Title: text-3xl font-bold
- Section Headers: text-xl font-semibold
- Input Labels: text-sm font-medium
- Body Text: text-base
- Helper Text: text-sm
- Button Text: text-sm font-medium

## Layout System

**Spacing Primitives:** Tailwind units of 2, 4, 6, and 8
- Micro spacing (gaps, padding): p-2, gap-2
- Standard spacing (form elements): p-4, m-4, gap-4
- Section spacing: p-6, py-8
- Large spacing (major sections): p-8, gap-8

**Grid Structure:**
- Left Sidebar: 320px fixed width (upload/input controls)
- Main Canvas: flex-1 (responsive preview area)
- Right Panel: 280px fixed width (permutation list, export options)

## Component Library

### Core Layout
**Three-Column Dashboard:**
- Left: Input controls with sticky header
- Center: Large canvas preview with zoom controls
- Right: Generated variations gallery

### Upload Components
**Background Upload Zone:**
- Large drag-and-drop area (min-h-48)
- Thumbnail grid below showing uploaded backgrounds (grid-cols-3, gap-2)
- Each thumbnail: aspect-video with overlay showing filename

**Logo Upload:**
- Compact drag-and-drop (h-32)
- Preview with corner position selector (4 radio buttons with visual indicators)

### Input Forms
**Text Input Fields:**
- Stacked layout with clear labels
- Character count indicator (text-xs, positioned right)
- All inputs: rounded-lg, p-4, border-2
- Hook text: Large textarea (h-24)
- Supporting text: Medium textarea (h-20)
- CTA text: Single-line input

### Canvas Preview
**Main Workspace:**
- Centered preview showing current background with text overlays
- Zoom controls: Bottom-right floating toolbar
- Text positioning handles (drag to reposition)
- Logo position preview in selected corner
- Background switcher: Thumbnail strip along bottom

### Permutation Gallery
**Variation Cards:**
- Grid layout: grid-cols-2 gap-4 (in right panel)
- Each card: aspect-video, shows mini preview
- Download button overlay on hover
- Checkbox for batch selection

### Action Buttons
**Primary Actions:**
- "Generate All Variations": Large, prominent (w-full, h-12)
- "Download Selected": Secondary button
- "Download All as ZIP": Secondary button
- Position: Sticky bottom of right panel

### Navigation
**Top Bar:**
- App title/logo: Left-aligned
- Primary action ("Generate"): Right-aligned
- Height: h-16, border-b-2

## Images

**No hero image required** - this is a tool-focused application.

**Image Usage:**
1. **Upload Placeholders:** Use simple icon illustrations (upload cloud icon) in empty drag-drop zones
2. **Preview Canvas:** User-uploaded backgrounds display full-size in center workspace
3. **Thumbnail Grid:** Small previews of uploaded backgrounds (96x96px)
4. **Variation Gallery:** Generated ad previews in right panel (auto-sized cards)

**Image Treatment:**
- All uploaded images: rounded-lg
- Canvas preview: No rounding (full canvas utilization)
- Thumbnails: rounded-md with subtle border

## Responsive Behavior

**Desktop (lg+):** Three-column layout as described
**Tablet (md):** Stack left panel above canvas, hide right panel (modal for variations)
**Mobile:** Single column, collapsible sections with accordion pattern

**Critical Spacing:**
- Container padding: px-4 (mobile), px-6 (tablet), px-8 (desktop)
- Section gaps: gap-6 (mobile), gap-8 (desktop)
- Form element spacing: space-y-4 consistently