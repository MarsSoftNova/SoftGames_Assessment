# Softgames Assessment

This project implements the three requested minigames using **Pixi.js v7** and **TypeScript**, packaged with Vite:

- **Ace of Shadows** – 144 stacked card sprites that continuously migrate across stacks with smooth Bézier animations.
- **Magic Words** – Dialogue renderer that mixes formatted text with remote emoji sprites and avatar personas.
- **Phoenix Flame** – Fire particle showcase that reuses at most 10 sprites while producing a vivid phoenix-like flame.

All scenes share:

- Full-screen responsive rendering (desktop & mobile)
- In-game menu for switching tasks
- FPS counter in the top-left corner

## Getting Started

```bash
git clone <https://github.com/MarsSoftNova/Softgames_Assessment>
cd softgames-assessment
npm install
npm run dev
```

Open the printed URL to interact with the menu and tasks. The first pointer/touch event promotes the canvas to fullscreen mode.

### Building & Previewing

```bash
npm run build
npm run preview
```

The production build is emitted to `dist/`. Deploy that folder with any static host (e.g., Netlify, Vercel, GitHub Pages). The build uses relative paths, so it works out-of-the-box on most static servers.

## Project Structure

```
├── src
│   ├── data/dialogue.ts          # Dialogue, avatar, and emoji definitions
│   ├── scenes/                   # Scene implementations for each task
│   ├── ui/                       # Reusable UI widgets (menu, fps, emoji text)
│   └── utils/                    # Scene manager, fullscreen helper, resize hook
├── index.html
├── package.json
└── vite.config.ts
```

## Deployment Notes

- Push this folder to a public git repository of your choice.
- Run `npm run build` and upload the `dist/` directory to a static host to satisfy the “hosted web version” requirement. Include that URL when sharing the assessment.

## Scripts

| Command        | Description                          |
| -------------- | ------------------------------------ |
| `npm run dev`  | Starts the Vite development server   |
| `npm run build`| Type-checks and builds for production|
| `npm run preview` | Serves the production build locally |

Enjoy the experience! 🚀

