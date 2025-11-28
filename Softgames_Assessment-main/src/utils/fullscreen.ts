export function enableFullscreenOnInteraction(target: HTMLElement): void {
  const handler = () => {
    if (!document.fullscreenElement) {
      target.requestFullscreen().catch(() => {
        /* ignore failures: user blocked the request */
      });
    }
    window.removeEventListener('pointerdown', handler);
  };

  window.addEventListener('pointerdown', handler, { once: true });
}



