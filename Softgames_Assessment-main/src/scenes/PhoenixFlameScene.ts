import { Application, BLEND_MODES, Container, Graphics, Point, Sprite, Texture } from 'pixi.js';
import { Scene } from '../utils/SceneManager';

interface FlameParticle {
  sprite: Sprite;
  life: number;
  maxLife: number;
  velocity: Point;
  rotationSpeed: number;
  scaleSpeed: number;
}

const PARTICLE_COUNT = 10;

export class PhoenixFlameScene implements Scene {
  public readonly root = new Container();
  private particles: FlameParticle[] = [];
  private flameTexture?: Texture;
  private center = new Point(0, 0);

  async init(app: Application): Promise<void> {
    this.root.removeChildren();
    this.flameTexture = this.createFlameTexture(app);
    this.center.set(app.renderer.width / 2, app.renderer.height * 0.7);
    this.spawnParticles();
  }

  update(deltaMS: number): void {
    const delta = deltaMS / 1000;
    this.particles.forEach((particle) => {
      particle.life += delta;
      const t = particle.life / particle.maxLife;
      particle.sprite.alpha = Math.max(0, 1 - t);
      particle.sprite.rotation += particle.rotationSpeed * delta;
      particle.sprite.scale.x += particle.scaleSpeed * delta;
      particle.sprite.scale.y += particle.scaleSpeed * delta * 1.4;

      particle.sprite.x += particle.velocity.x * delta;
      particle.sprite.y += particle.velocity.y * delta;

      if (particle.life >= particle.maxLife) {
        this.resetParticle(particle);
      }
    });
  }

  destroy(): void {
    this.particles.forEach((p) => p.sprite.destroy());
    this.particles = [];
  }

  resize(width: number, height: number): void {
    this.center.set(width / 2, height * 0.7);
    this.particles.forEach((particle) => {
      particle.sprite.x = this.center.x;
      particle.sprite.y = this.center.y;
    });
  }

  private spawnParticles(): void {
    if (!this.flameTexture) {
      return;
    }

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const sprite = new Sprite(this.flameTexture);
      sprite.anchor.set(0.5, 1);
      sprite.blendMode = BLEND_MODES.ADD;
      this.root.addChild(sprite);
      const particle: FlameParticle = {
        sprite,
        life: 0,
        maxLife: 1,
        velocity: new Point(0, 0),
        rotationSpeed: 0,
        scaleSpeed: 0
      };
      this.particles.push(particle);
      this.resetParticle(particle);
    }
  }

  private resetParticle(particle: FlameParticle): void {
    particle.life = 0;
    particle.maxLife = 0.8 + Math.random() * 0.7;
    particle.velocity.x = (Math.random() - 0.5) * 80;
    particle.velocity.y = -(120 + Math.random() * 120);
    particle.rotationSpeed = (Math.random() - 0.5) * 2;
    particle.scaleSpeed = 0.6 + Math.random() * 0.5;
    particle.sprite.scale.set(0.4 + Math.random() * 0.2);
    particle.sprite.position.set(this.center.x + (Math.random() - 0.5) * 40, this.center.y);
    particle.sprite.alpha = 1;
  }

  private createFlameTexture(app: Application): Texture {
    const g = new Graphics();
    const gradientColors = [0xfff4b0, 0xff9636, 0xff3b2f, 0x8b1b3b];
    for (let i = 0; i < gradientColors.length; i++) {
      const progress = 1 - i / gradientColors.length;
      g.beginFill(gradientColors[i], progress);
      g.drawCircle(64, 128 - i * 18, 48 - i * 6);
      g.endFill();
    }
    g.beginFill(0xffffff, 0.5);
    g.drawPolygon([32, 120, 64, 0, 96, 120]);
    g.endFill();

    const texture = app.renderer.generateTexture(g);
    g.destroy();
    return texture;
  }
}

