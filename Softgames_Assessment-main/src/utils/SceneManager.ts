import { Application, Container } from 'pixi.js';

export interface Scene {
  root: Container;
  init(app: Application): Promise<void> | void;
  update(deltaMS: number): void;
  resize?(width: number, height: number): void;
  destroy(): void;
}

export type SceneFactory = () => Scene;

export class SceneManager {
  private currentScene?: Scene;

  constructor(private readonly app: Application, private readonly layer: Container) {}

  async show(factory: SceneFactory): Promise<void> {
    if (this.currentScene) {
      this.layer.removeChild(this.currentScene.root);
      this.currentScene.destroy();
    }

    const nextScene = factory();
    this.currentScene = nextScene;

    await nextScene.init(this.app);
    this.layer.addChild(nextScene.root);
    nextScene.resize?.(this.app.renderer.width, this.app.renderer.height);
  }

  update(deltaMS: number): void {
    this.currentScene?.update(deltaMS);
  }

  resize(width: number, height: number): void {
    this.currentScene?.resize?.(width, height);
  }
}

