import {
  Application,
  Assets,
  ColorSource,
  Container,
  Graphics,
  Sprite,
  Texture,
  Text
} from 'pixi.js';
import { Scene } from '../utils/SceneManager';
import { EmojiText } from '../ui/EmojiText';
import {
  type DialogueData,
  type DialogueEntry,
  type EmojiDescriptor,
  MAGIC_WORDS_ENDPOINT,
  fallbackDialogueData
} from '../data/dialogue';

interface CharacterAvatar {
  texture: Texture;
  position: 'left' | 'right';
}

export class MagicWordsScene implements Scene {
  public readonly root = new Container();
  private readonly bubbles = new Container();
  private emojiTextures = new Map<string, Texture>();
  private avatarTextures = new Map<string, CharacterAvatar>();
  private assetsLoaded = false;
  private viewportWidth = 0;
  private viewportHeight = 0;
  private dialogueData?: DialogueData;
  private dataPromise?: Promise<void>;

  async init(app: Application): Promise<void> {
    this.root.removeChildren();
    this.root.addChild(this.bubbles);
    this.root.alpha = 0.98;

    await this.ensureDialogueData();
    await this.loadAssets();
    this.buildBubbles(app.renderer.width, app.renderer.height);
  }

  update(): void {
    // no-op
  }

  destroy(): void {
    this.bubbles.removeChildren();
  }

  resize(width: number, height: number): void {
    if (width === this.viewportWidth && height === this.viewportHeight) {
      return;
    }
    this.viewportWidth = width;
    this.viewportHeight = height;
    this.buildBubbles(width, height);
  }

  private async ensureDialogueData(): Promise<void> {
    if (this.dialogueData) {
      return;
    }
    if (!this.dataPromise) {
      this.dataPromise = this.fetchDialogueData().then((data) => {
        this.dialogueData = data;
      });
    }
    await this.dataPromise;
  }

  private async fetchDialogueData(): Promise<DialogueData> {
    try {
      const response = await fetch(MAGIC_WORDS_ENDPOINT, { cache: 'no-cache' });
      if (!response.ok) {
        throw new Error(`MagicWords request failed (${response.status})`);
      }
      const data = (await response.json()) as DialogueData;
      return this.normalizeData(data);
    } catch (error) {
      console.warn('[MagicWordsScene] Falling back to local dialogue data.', error);
      return this.normalizeData(fallbackDialogueData);
    }
  }

  private normalizeData(data: DialogueData): DialogueData {
    const dialogue = data.dialogue ?? [];
    const emojies = data.emojies ?? [];
    const avatars = data.avatars ?? [];
    return { dialogue, emojies, avatars };
  }

  private async loadAssets(): Promise<void> {
    if (this.assetsLoaded || !this.dialogueData) {
      return;
    }

    const emojiEntries = this.collectEmojiEntries(this.dialogueData);
    const emojiPromises = emojiEntries.map(async (emoji) => {
      const texture = await Assets.load<Texture>(emoji.url);
      this.emojiTextures.set(emoji.name, texture);
    });

    const avatarPromises = (this.dialogueData.avatars ?? []).map(async (avatar) => {
      const texture = await Assets.load<Texture>(avatar.url);
      this.avatarTextures.set(avatar.name, { texture, position: avatar.position });
    });

    await Promise.all([...emojiPromises, ...avatarPromises]);
    this.assetsLoaded = true;
  }

  private collectEmojiEntries(data: DialogueData): EmojiDescriptor[] {
    const entries = new Map<string, EmojiDescriptor>();
    data.emojies?.forEach((emoji) => entries.set(emoji.name, emoji));

    const placeholders = this.extractPlaceholders(data.dialogue ?? []);
    placeholders.forEach((name) => {
      if (!entries.has(name)) {
        entries.set(name, {
          name,
          url: `https://api.dicebear.com/9.x/fun-emoji/png?seed=${encodeURIComponent(name)}`
        });
      }
    });

    return Array.from(entries.values());
  }

  private extractPlaceholders(entries: DialogueEntry[]): Set<string> {
    const regex = /\{(.*?)\}/g;
    const results = new Set<string>();
    entries.forEach((entry) => {
      let match: RegExpExecArray | null;
      while ((match = regex.exec(entry.text))) {
        const token = match[1].trim();
        if (token) {
          results.add(token);
        }
      }
    });
    return results;
  }

  private buildBubbles(width: number, height: number): void {
    if (!this.dialogueData) {
      return;
    }
    this.bubbles.removeChildren();
    const maxWidth = Math.min(900, width * 0.85);
    const bubbleWidth = Math.max(320, maxWidth);
    const startX = (width - bubbleWidth) / 2;
    let cursorY = Math.max(40, height * 0.07);

    this.dialogueData.dialogue.forEach((entry, index) => {
      const avatar = this.avatarTextures.get(entry.name);
      const isLeft = avatar?.position !== 'right';
      const bubble = this.createBubble(entry, bubbleWidth, isLeft, index);
      bubble.x = startX + (isLeft ? 0 : bubbleWidth);
      bubble.y = cursorY;
      this.bubbles.addChild(bubble);
      cursorY += bubble.height + 24;
    });
  }

  private createBubble(entry: { name: string; text: string }, width: number, leftAligned: boolean, index: number): Container {
    const container = new Container();
    const padding = 24;
    const bubbleColor = this.pickBubbleColor(index);
    const bubble = new Graphics();
    bubble.x = leftAligned ? 0 : -width;
    container.addChild(bubble);

    const header = new Text(entry.name, {
      fill: 0xffffff,
      fontFamily: 'Nunito',
      fontSize: 22,
      fontWeight: '700'
    });
    header.x = bubble.x + padding;
    header.y = padding - 6;
    container.addChild(header);

    const emojiText = new EmojiText(entry.text, {
      emojiTextures: this.emojiTextures,
      color: 0xfefefe,
      fontSize: 20,
      maxWidth: width - padding * 2
    });
    emojiText.x = bubble.x + padding;
    emojiText.y = header.y + 30;
    container.addChild(emojiText);

    // Adjust bubble height to content
    const totalHeight = emojiText.height + padding * 2 + 16;
    bubble.clear();
    bubble.lineStyle({ width: 2, color: 0xffffff, alpha: 0.05 });
    bubble.beginFill(bubbleColor as number, 0.88);
    bubble.drawRoundedRect(bubble.x, 0, width, totalHeight, 24);
    bubble.endFill();
    bubble.lineStyle({ width: 0 });

    const avatar = this.avatarTextures.get(entry.name);
    const avatarSprite = avatar ? new Sprite(avatar.texture) : this.createFallbackAvatar(entry.name);
    const avatarSize = 72;
    avatarSprite.width = avatarSize;
    avatarSprite.height = avatarSize;
    avatarSprite.anchor.set(0.5);
    avatarSprite.y = totalHeight / 2;
    avatarSprite.x = leftAligned ? bubble.x - avatarSize / 2 - 12 : bubble.x + width + avatarSize / 2 + 12;
    container.addChild(avatarSprite);

    return container;
  }

  private createFallbackAvatar(name: string): Sprite {
    const color = this.stringToColor(name);
    const hex = color.toString(16).padStart(6, '0');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="72" height="72">
<circle cx="36" cy="36" r="34" fill="#${hex}" />
</svg>`;
    const texture = Texture.from(`data:image/svg+xml;utf8,${encodeURIComponent(svg)}`);
    const sprite = new Sprite(texture);
    sprite.anchor.set(0.5);
    return sprite;
  }

  private pickBubbleColor(index: number): ColorSource {
    const palette = [0x1f2a44, 0x2c1f44, 0x1f403b, 0x44221f];
    return palette[index % palette.length];
  }

  private stringToColor(value: string): number {
    let hash = 0;
    for (let i = 0; i < value.length; i++) {
      hash = value.charCodeAt(i) + ((hash << 5) - hash);
    }
    const color = hash & 0xffffff;
    return color | 0x303030;
  }
}

