import { Container, Sprite, Text, Texture } from 'pixi.js';

interface EmojiTextOptions {
  emojiTextures: Map<string, Texture>;
  fontSize?: number;
  color?: number;
  maxWidth?: number;
  lineHeight?: number;
}

interface Segment {
  type: 'text' | 'emoji';
  value: string;
}

const placeholderSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32">
<circle cx="16" cy="16" r="15" fill="#303449"/>
<text x="16" y="22" font-size="18" font-family="Nunito" fill="#ffffff" text-anchor="middle">?</text>
</svg>`;
const placeholderTexture = Texture.from(`data:image/svg+xml;utf8,${encodeURIComponent(placeholderSvg)}`);

export class EmojiText extends Container {
  private readonly options: Required<Omit<EmojiTextOptions, 'maxWidth'>> & { maxWidth: number };

  constructor(text: string, options: EmojiTextOptions) {
    super();
    this.options = {
      fontSize: options.fontSize ?? 20,
      color: options.color ?? 0xf8fbff,
      lineHeight: options.lineHeight ?? (options.fontSize ?? 20) * 1.4,
      emojiTextures: options.emojiTextures,
      maxWidth: options.maxWidth ?? 520
    };

    this.renderText(text);
  }

  private renderText(text: string): void {
    const segments = this.parseSegments(text);
    let x = 0;
    let y = 0;
    const spaceWidth = this.options.fontSize * 0.45;

    segments.forEach((segment) => {
      if (segment.type === 'text') {
        const parts = segment.value.split(/(\s+)/);
        parts.forEach((part) => {
          if (!part) {
            return;
          }

          if (/\s+/.test(part)) {
            x += spaceWidth * (part.length / 1.5);
            return;
          }

          const textNode = new Text(part, {
            fill: this.options.color,
            fontFamily: 'Nunito',
            fontSize: this.options.fontSize,
            fontWeight: '500'
          });

          if (x + textNode.width > this.options.maxWidth) {
            x = 0;
            y += this.options.lineHeight;
          }

          textNode.position.set(x, y);
          this.addChild(textNode);
          x += textNode.width + 4;
        });
        return;
      }

      const texture = this.options.emojiTextures.get(segment.value) ?? placeholderTexture;
      const sprite = new Sprite(texture);
      const size = this.options.fontSize + 8;

      if (x + size > this.options.maxWidth) {
        x = 0;
        y += this.options.lineHeight;
      }

      sprite.width = size;
      sprite.height = size;
      sprite.y = y + (this.options.lineHeight - size) / 2;
      sprite.x = x;
      this.addChild(sprite);
      x += size + 4;
    });
  }

  private parseSegments(text: string): Segment[] {
    const segments: Segment[] = [];
    const regex = /\{(.*?)\}/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(text))) {
      if (match.index > lastIndex) {
        segments.push({
          type: 'text',
          value: text.slice(lastIndex, match.index)
        });
      }
      segments.push({ type: 'emoji', value: match[1].trim() });
      lastIndex = regex.lastIndex;
    }

    if (lastIndex < text.length) {
      segments.push({
        type: 'text',
        value: text.slice(lastIndex)
      });
    }

    return segments;
  }
}

