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
2. Text variations can be queued for batch permutation generation
3. Canvas renders preview in real-time (showing draft text or last queued)
4. Generation creates all permutations: backgrounds × text variations
5. Generated ads exported as data URLs
6. Batch export creates ZIP file using JSZip

### Key Features
- **Multi-variation text queuing**: Add multiple hook/supporting/CTA combinations
- **Permutation generation**: Automatically creates all background × text combinations
- **Real-time preview**: Canvas updates as you type or change settings
- **Batch selection/download**: Select individual ads or use select-all for ZIP export
- **Dark mode**: Full theme support via ThemeProvider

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