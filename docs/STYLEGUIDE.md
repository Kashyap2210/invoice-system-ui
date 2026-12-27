# Frontend (React) Style Guide

## Visual

- Neutral slate palette, clear typography, generous spacing.
- Use Tailwind utility classes; prefer consistent spacing (`p-4/5`, `gap-4/6`) and text scales.
- Keep layouts responsive (max-width containers, wrapping nav).

## Components

- Prefer small, composable components.
- Common components accept simple props (`title`, `children`, `variant`) and avoid app-specific logic.
- Pages compose common components + hooks.

## UX

- Show loading/error/empty states for async data.
- Disable submit actions while requests are in flight.
- Provide clear navigation back to safe routes (home/login).

## Accessibility

- Use semantic elements (`button`, `form`, `label`, `nav`, `main`, `header`).
- Inputs must have labels.
- Errors should be visible text, not color-only.

## Content

- Starter copy should be neutral and product-agnostic.
- Do not hardcode environment-specific URLs in components; use config/service layer.
