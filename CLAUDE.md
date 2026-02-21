# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Next.js 16 project with TypeScript, using the App Router architecture. The project is named `poc_address` and appears to be a proof-of-concept for address-related functionality.

## Development Commands

**Development:**
```bash
npm run dev          # Start development server at http://localhost:3000
npm run build        # Build production bundle
npm run start        # Start production server
npm run lint         # Run ESLint on the codebase
```

## Technology Stack

- **Next.js 16.0.10** - App Router (not Pages Router)
- **React 19.2.1** - Latest React with concurrent features
- **TypeScript 5** - Strict mode enabled
- **Tailwind CSS v4** - Using new PostCSS-based architecture
- **ESLint** - Next.js configuration with TypeScript support

## Project Structure

```
src/
  app/              # App Router directory
    layout.tsx      # Root layout with Geist font setup
    page.tsx        # Home page
    globals.css     # Global Tailwind styles
public/             # Static assets (SVG icons)
```

## Key Architecture Details

**App Router:**
- This project uses Next.js App Router (not Pages Router)
- All routes are defined in the `src/app/` directory
- Server Components are the default (use `'use client'` directive when needed)
- Layouts are defined in `layout.tsx` files

**Path Aliases:**
- `@/*` resolves to `./src/*` (configured in tsconfig.json)
- Example: `import Component from '@/app/components/Component'`

**Font Setup:**
- Uses Geist Sans and Geist Mono fonts via `next/font/google`
- CSS variables: `--font-geist-sans` and `--font-geist-mono`
- Applied globally in root layout

**Tailwind CSS v4:**
- Using new `@tailwindcss/postcss` architecture (not legacy v3)
- Dark mode support enabled with `dark:` prefix classes
- Global styles in `src/app/globals.css`

**TypeScript Configuration:**
- Strict mode enabled
- JSX runtime: `react-jsx` (no need to import React)
- Target: ES2017
- Module resolution: bundler mode (for Next.js optimization)

## Styling Conventions

The project uses Tailwind's utility-first approach with dark mode variants. Current patterns observed:
- Dark mode toggle via system preference or class-based
- Typography: `text-zinc-*` shades for content hierarchy
- Spacing: Responsive with mobile-first approach
- Layout: Flexbox-centric with `gap` utilities

## Important Notes

- This is a fresh Next.js project with minimal custom code
- No API routes, database, or backend logic implemented yet
- No custom components outside of default page templates
- No environment variables or external service integrations configured
