import * as THREE from 'three';

export class TextureFactory {
  static cache = {};

  static getWoodFloor() {
    if (this.cache.wood) return this.cache.wood;
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#2d1c12';
    ctx.fillRect(0, 0, 256, 256);

    for (let y = 0; y < 256; y += 32) {
      ctx.fillStyle = y % 64 === 0 ? '#362216' : '#28180f';
      ctx.fillRect(0, y, 256, 30);
      ctx.fillStyle = '#140b06';
      ctx.fillRect(0, y + 30, 256, 2);

      // Wood grain lines
      ctx.strokeStyle = 'rgba(15, 8, 4, 0.25)';
      ctx.beginPath();
      ctx.moveTo(0, y + 10);
      ctx.lineTo(256, y + 12);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    this.cache.wood = tex;
    return tex;
  }

  static getMarbleFloor() {
    if (this.cache.marble) return this.cache.marble;
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    const size = 64;
    for (let y = 0; y < 256; y += size) {
      for (let x = 0; x < 256; x += size) {
        const dark = ((x + y) / size) % 2 === 0;
        ctx.fillStyle = dark ? '#16181f' : '#2a2c34';
        ctx.fillRect(x, y, size, size);
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    this.cache.marble = tex;
    return tex;
  }

  static getWallpaper(baseColor = '#1c2430', stripeColor = '#131922') {
    const key = `wall_${baseColor}`;
    if (this.cache[key]) return this.cache[key];
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = stripeColor;
    for (let x = 0; x < 128; x += 32) {
      ctx.fillRect(x, 0, 10, 128);
    }
    // Wainscoting trim at bottom
    ctx.fillStyle = '#24170f';
    ctx.fillRect(0, 96, 128, 32);
    ctx.fillStyle = '#8a6d33';
    ctx.fillRect(0, 94, 128, 2);

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 1);
    this.cache[key] = tex;
    return tex;
  }

  static getStoneTexture() {
    if (this.cache.stone) return this.cache.stone;
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#1f2229';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#101216';
    ctx.lineWidth = 3;

    for (let y = 0; y < 256; y += 32) {
      const offset = (y / 32) % 2 === 0 ? 0 : 32;
      for (let x = -32; x < 256; x += 64) {
        ctx.fillStyle = (x + y) % 96 === 0 ? '#272b33' : '#1b1e24';
        ctx.fillRect(x + offset, y, 62, 30);
        ctx.strokeRect(x + offset, y, 62, 30);
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 2);
    this.cache.stone = tex;
    return tex;
  }
}
