import { Container, Text } from 'pixi.js';

export class FpsCounter extends Container {
  private readonly label: Text;
  private elapsed = 0;
  private frames = 0;

  constructor() {
    super();
    this.label = new Text('FPS: 0', {
      fill: 0xb6f3ff,
      fontFamily: 'Nunito',
      fontSize: 16,
      fontWeight: '600'
    });

    this.addChild(this.label);
  }

  update(deltaMS: number): void {
    this.elapsed += deltaMS;
    this.frames += 1;

    if (this.elapsed >= 500) {
      const fps = Math.round((this.frames / this.elapsed) * 1000);
      this.label.text = `FPS: ${fps}`;
      this.elapsed = 0;
      this.frames = 0;
    }
  }
}



