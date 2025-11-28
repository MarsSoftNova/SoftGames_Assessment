import { Application } from 'pixi.js';

export function attachResizeHandler(app: Application, onResize?: (w: number, h: number) => void): void {
  const resize = () => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    app.renderer.resize(width, height);
    onResize?.(width, height);
  };

  window.addEventListener('resize', resize);
  resize();
}



