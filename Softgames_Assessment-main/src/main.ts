import './style.css';
import { Application, Container } from 'pixi.js';
import { SceneManager } from './utils/SceneManager';
import { AceOfShadowsScene } from './scenes/AceOfShadowsScene';
import { MagicWordsScene } from './scenes/MagicWordsScene';
import { PhoenixFlameScene } from './scenes/PhoenixFlameScene';
import { MenuOverlay } from './ui/MenuOverlay';
import { FpsCounter } from './ui/FpsCounter';
import { attachResizeHandler } from './utils/responsive';
import { enableFullscreenOnInteraction } from './utils/fullscreen';

const rootEl = document.getElementById('app') as HTMLDivElement;

function bootstrap(): void {
  const app = new Application({
    backgroundColor: 0x05060a,
    resolution: window.devicePixelRatio || 1,
    antialias: true,
    autoDensity: true
  });

  rootEl.appendChild(app.view as HTMLCanvasElement);
  enableFullscreenOnInteraction(document.documentElement);

  const sceneLayer = new Container();
  const uiLayer = new Container();
  uiLayer.eventMode = 'static';
  app.stage.addChild(sceneLayer);
  app.stage.addChild(uiLayer);

  const manager = new SceneManager(app, sceneLayer);

  const menu = new MenuOverlay([
    { label: 'Ace of Shadows', onSelect: () => void manager.show(() => new AceOfShadowsScene()) },
    { label: 'Magic Words', onSelect: () => void manager.show(() => new MagicWordsScene()) },
    { label: 'Phoenix Flame', onSelect: () => void manager.show(() => new PhoenixFlameScene()) }
  ]);
  uiLayer.addChild(menu);

  const fps = new FpsCounter();
  fps.position.set(16, 16);
  uiLayer.addChild(fps);

  attachResizeHandler(app, (w, h) => {
    menu.reposition(w);
    manager.resize(w, h);
  });

  app.ticker.add(() => {
    const deltaMS = app.ticker.deltaMS;
    manager.update(deltaMS);
    fps.update(deltaMS);
  });

  void manager.show(() => new AceOfShadowsScene());
}

bootstrap();

