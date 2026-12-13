import type Phaser from 'phaser';

// Vista local en el ala de la Biblioteca. Cubre también rótulos y luces,
// sin modificar el mapa de iluminación que consultan los monjes.
export class LibraryShade {
  private image: Phaser.GameObjects.Image;
  private texture: Phaser.Textures.CanvasTexture;
  private edge = Infinity;

  constructor(scene: Phaser.Scene, private entrance: number, private radius: number) {
    this.texture = scene.textures.createCanvas('library_shade', 1, 1)!;
    this.image = scene.add.image(0, 0, this.texture).setDepth(25500).setVisible(false);
  }

  hides(x: number, y: number): boolean {
    const dx = x - this.image.x;
    const dy = y - this.image.y;
    return this.image.visible && dx + 2 * dy >= this.edge &&
      Math.hypot(dx, dy * 1.5) >= this.radius;
  }

  update(floor: number, x: number, y: number): void {
    const cam = this.image.scene.cameras.main;
    const w = Math.ceil(cam.width / cam.zoom / 2) + 4;
    const h = Math.ceil(cam.height / cam.zoom / 2) + 4;
    // En proyección 2:1, x + 2y = 64 gx. Incluir la altura de los anaqueles.
    const edge = 64 * this.entrance - x - 2 * y - 128;
    this.image.setVisible(floor === 0 && edge < w + 2 * h + 64);
    if (!this.image.visible) return;
    this.image.setPosition(x, y);
    const boundary = Math.max(-w - 2 * h, edge + Math.min(0, edge + 100) * 2);
    const resized = this.texture.width !== w * 2 || this.texture.height !== h * 2;
    if (!resized && boundary === this.edge) return;
    this.edge = boundary;
    if (resized) {
      this.texture.setSize(2 * w, 2 * h);
      this.image.setTexture(this.texture.key);
    }
    const ctx = this.texture.context;
    ctx.save();
    ctx.clearRect(0, 0, 2 * w, 2 * h);
    ctx.translate(w, h);
    ctx.save();
    ctx.scale(1, 2 / 3);
    const shade = ctx.createRadialGradient(0, 0, this.radius * 0.62, 0, 0, this.radius);
    shade.addColorStop(0, 'rgba(14,16,22,0)');
    shade.addColorStop(1, '#0e1016');
    ctx.fillStyle = shade;
    ctx.fillRect(-w, -2 * h, 2 * w, 4 * h);
    ctx.restore();
    // Difuminar el encuentro con el Scriptorium y la Iglesia.
    const fade = ctx.createLinearGradient(boundary - 64, 0, boundary - 64 + 64 / 5, 128 / 5);
    fade.addColorStop(0, 'transparent');
    fade.addColorStop(1, 'black');
    ctx.globalCompositeOperation = 'destination-in';
    ctx.fillStyle = fade;
    ctx.fillRect(-w, -h, 2 * w, 2 * h);
    ctx.restore();
    this.texture.refresh();
  }
}
