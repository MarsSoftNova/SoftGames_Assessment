import {
  Application,
  Container,
  Graphics,
  Point,
  Sprite,
  Texture
} from 'pixi.js';
import { Scene } from '../utils/SceneManager';

interface CardAnimation {
  sprite: Sprite;
  start: Point;
  control: Point;
  end: Point;
  elapsed: number;
  duration: number;
  targetStack: CardStack;
}

class CardStack {
  public readonly container = new Container();
  public readonly cards: Sprite[] = [];
  constructor(public readonly anchor: Point) {
    this.container.sortableChildren = true;
  }

  push(card: Sprite): void {
    this.cards.push(card);
    this.container.addChild(card);
    this.layout();
  }

  pop(): Sprite | undefined {
    const card = this.cards.pop();
    if (card) {
      this.container.removeChild(card);
    }
    return card;
  }

  layout(): void {
    this.cards.forEach((card, index) => {
      card.x = 0;
      card.y = -index * 1.6;
      card.zIndex = index;
    });
  }
}

export class AceOfShadowsScene implements Scene {
  public readonly root = new Container();
  private stacks: CardStack[] = [];
  private textures: Texture[] = [];
  private timer = 0;
  private readonly animations: CardAnimation[] = [];
  private readonly stackCount = 4;
  private readonly cardsTotal = 144;
  private background?: Graphics;

  async init(app: Application): Promise<void> {
    this.root.removeChildren();
    this.root.sortableChildren = true;
    this.background?.destroy();
    this.background = new Graphics();
    this.drawBackground(app.renderer.width, app.renderer.height);
    if (this.background) {
      this.root.addChild(this.background);
    }

    this.textures = this.createCardTextures(app);
    this.createStacks(app);
    this.createCards();
    this.resize(app.renderer.width, app.renderer.height);
  }

  update(deltaMS: number): void {
    this.timer += deltaMS;
    if (this.timer >= 1000) {
      this.timer = 0;
      this.queueMove();
    }

    this.updateAnimations(deltaMS);
  }

  destroy(): void {
    this.root.removeChildren();
    this.animations.length = 0;
    this.stacks = [];
    this.background = undefined;
  }

  resize(width: number, height: number): void {
    if (this.background) {
      this.drawBackground(width, height);
    }
    const spacing = Math.min(180, width / (this.stackCount + 1));
    const centerX = width / 2;
    const baseY = height / 2 + 80;

    this.stacks.forEach((stack, i) => {
      const offset = (i - (this.stackCount - 1) / 2) * spacing;
      stack.container.position.set(centerX + offset, baseY);
    });
  }

  private createStacks(app: Application): void {
    this.stacks = [];
    for (let i = 0; i < this.stackCount; i++) {
      const stack = new CardStack(new Point(app.renderer.width / 2, app.renderer.height / 2));
      this.stacks.push(stack);
      this.root.addChild(stack.container);
    }
  }

  private createCardTextures(app: Application): Texture[] {
    const colors = [0xf55d81, 0x6dbb58, 0x55a6f5, 0xf3b63a, 0xb36ef5, 0xff8c41];
    return colors.map((color) => {
      const g = new Graphics();
      g.beginFill(color, 0.92);
      g.drawRoundedRect(0, 0, 120, 160, 16);
      g.endFill();

      g.lineStyle({ width: 4, color: 0xffffff, alpha: 0.4 });
      g.drawRoundedRect(0, 0, 120, 160, 16);
      g.lineStyle({ width: 0 });

      g.beginFill(0x000000, 0.08);
      g.drawRoundedRect(12, 12, 96, 136, 12);
      g.endFill();

      const texture = app.renderer.generateTexture(g);
      g.destroy();
      return texture;
    });
  }

  private createCards(): void {
    const cardsPerStack = Math.floor(this.cardsTotal / this.stackCount);
    let textureIndex = 0;

    this.stacks.forEach((stack, idx) => {
      const limit = idx === this.stacks.length - 1 ? this.cardsTotal - cardsPerStack * idx : cardsPerStack;
      for (let i = 0; i < limit; i++) {
        const card = new Sprite(this.textures[textureIndex % this.textures.length]);
        card.anchor.set(0.5);
        card.alpha = 0.96;
        stack.push(card);
        textureIndex++;
      }
    });
  }

  private queueMove(): void {
    const sources = this.stacks.filter((stack) => stack.cards.length > 0);
    if (sources.length < 2) {
      return;
    }

    const source = sources[Math.floor(Math.random() * sources.length)];
    let target = source;
    while (target === source) {
      target = this.stacks[Math.floor(Math.random() * this.stacks.length)];
    }

    const sprite = source.pop();
    if (!sprite) {
      return;
    }

    this.root.addChild(sprite);

    const start = sprite.getGlobalPosition();
    const control = new Point(
      (start.x + target.container.x) / 2 + (Math.random() - 0.5) * 120,
      start.y - 180 - Math.random() * 40
    );
    const end = new Point(target.container.x, target.container.y - target.cards.length * 1.6);

    const animation: CardAnimation = {
      sprite,
      start,
      control,
      end,
      elapsed: 0,
      duration: 2000,
      targetStack: target
    };

    sprite.scale.set(1);
    sprite.zIndex = 1000;
    sprite.position.copyFrom(start);
    this.animations.push(animation);
  }

  private updateAnimations(deltaMS: number): void {
    for (let i = this.animations.length - 1; i >= 0; i--) {
      const anim = this.animations[i];
      anim.elapsed += deltaMS;
      const t = Math.min(anim.elapsed / anim.duration, 1);
      const invT = 1 - t;
      const posX = invT * invT * anim.start.x + 2 * invT * t * anim.control.x + t * t * anim.end.x;
      const posY = invT * invT * anim.start.y + 2 * invT * t * anim.control.y + t * t * anim.end.y;

      anim.sprite.position.set(posX, posY);
      anim.sprite.rotation = Math.sin(t * Math.PI) * 0.1;
      anim.sprite.scale.set(1 + 0.05 * Math.sin(t * Math.PI));

      if (t >= 1) {
        anim.targetStack.push(anim.sprite);
        this.root.removeChild(anim.sprite);
        this.animations.splice(i, 1);
      }
    }
  }

  private drawBackground(width: number, height: number): void {
    if (!this.background) {
      return;
    }
    this.background.clear();
    this.background.beginFill(0x03040b, 0.65);
    this.background.drawRect(0, 0, width, height);
    this.background.endFill();
  }
}

