import { Container, Graphics, Text } from 'pixi.js';

interface MenuItem {
  label: string;
  onSelect: () => void;
}

const BUTTON_WIDTH = 220;
const BUTTON_HEIGHT = 48;

export class MenuOverlay extends Container {
  private readonly buttons: Container[] = [];
  private background: Graphics;

  constructor(private readonly items: MenuItem[]) {
    super();
    this.eventMode = 'static';
    this.sortableChildren = true;
    this.background = new Graphics();
    this.addChild(this.background);
    this.drawBackground();
    this.createButtons();
  }

  private drawBackground(): void {
    this.background.clear();
    const height = this.items.length * (BUTTON_HEIGHT + 12) + 28;
    this.background.clear();
    this.background.lineStyle({ width: 2, color: 0xffffff, alpha: 0.08 });
    this.background.beginFill(0x11131c, 0.85);
    this.background.drawRoundedRect(0, 0, BUTTON_WIDTH + 32, height, 16);
    this.background.endFill();
    this.background.lineStyle({ width: 0 });
  }

  private createButtons(): void {
    this.items.forEach((item, index) => {
      const btn = this.buildButton(item.label, item.onSelect);
      btn.y = 16 + index * (BUTTON_HEIGHT + 12);
      btn.x = 16;
      this.buttons.push(btn);
      this.addChild(btn);
    });
  }

  private buildButton(label: string, onSelect: () => void): Container {
    const button = new Container();
    const bg = new Graphics();
    bg.lineStyle({ width: 2, color: 0xffffff, alpha: 0.05 });
    bg.beginFill(0x1e2233, 0.95);
    bg.drawRoundedRect(0, 0, BUTTON_WIDTH, BUTTON_HEIGHT, 12);
    bg.endFill();
    bg.lineStyle({ width: 0 });
    button.addChild(bg);

    const text = new Text(label, {
      fill: 0xf5f6fa,
      fontFamily: 'Nunito',
      fontSize: 18,
      fontWeight: '600'
    });

    text.anchor.set(0.5, 0.5);
    text.position.set(BUTTON_WIDTH / 2, BUTTON_HEIGHT / 2);
    button.addChild(text);

    button.eventMode = 'static';
    button.cursor = 'pointer';

    button.on('pointerover', () => {
      bg.alpha = 1;
      text.style.fill = 0xffffff;
    });

    button.on('pointerout', () => {
      bg.alpha = 0.95;
      text.style.fill = 0xf5f6fa;
    });

    button.on('pointertap', () => {
      onSelect();
    });

    return button;
  }

  reposition(stageWidth: number): void {
    const margin = stageWidth < 720 ? 12 : 32;
    this.x = stageWidth - (BUTTON_WIDTH + 32) - margin;
    this.y = margin;
  }
}



