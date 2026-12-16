import * as THREE from 'three';

export class FurnitureFactory {
  static createTable(w = 2.2, h = 0.8, d = 1.1, color = 0x3a2214) {
    const group = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.7 });
    const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, d), mat);
    top.position.y = h;
    top.castShadow = true;
    top.receiveShadow = true;
    group.add(top);

    const legGeo = new THREE.BoxGeometry(0.1, h, 0.1);
    const offsets = [
      [-w / 2 + 0.12, h / 2, -d / 2 + 0.12],
      [w / 2 - 0.12, h / 2, -d / 2 + 0.12],
      [-w / 2 + 0.12, h / 2, d / 2 - 0.12],
      [w / 2 - 0.12, h / 2, d / 2 - 0.12]
    ];
    offsets.forEach(([lx, ly, lz]) => {
      const leg = new THREE.Mesh(legGeo, mat);
      leg.position.set(lx, ly, lz);
      group.add(leg);
    });
    return group;
  }

  static createGrandfatherClock() {
    const group = new THREE.Group();
    const wood = new THREE.MeshStandardMaterial({ color: 0x2b180e, roughness: 0.6 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xc9a24d, metalness: 0.7, roughness: 0.3 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.8, 2.5, 0.5), wood);
    body.position.y = 1.25;
    body.castShadow = true;
    group.add(body);

    const face = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.06, 16), gold);
    face.rotation.x = Math.PI / 2;
    face.position.set(0, 2.05, 0.26);
    group.add(face);
    return group;
  }

  static createBookshelf(w = 2.4, h = 2.8) {
    const group = new THREE.Group();
    const wood = new THREE.MeshStandardMaterial({ color: 0x29170d, roughness: 0.75 });
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.5), wood);
    frame.position.y = h / 2;
    frame.castShadow = true;
    group.add(frame);

    const bookColors = [0x6e2626, 0x243b2e, 0x25334a, 0x705425];
    for (let row = 0; row < 4; row++) {
      for (let b = 0; b < 6; b++) {
        const bMat = new THREE.MeshStandardMaterial({ color: bookColors[(row + b) % bookColors.length] });
        const book = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.34), bMat);
        book.position.set(-w / 2 + 0.3 + b * 0.36, 0.45 + row * 0.62, 0.14);
        group.add(book);
      }
    }
    return group;
  }

  static createBed() {
    const group = new THREE.Group();
    const wood = new THREE.MeshStandardMaterial({ color: 0x2a160c, roughness: 0.7 });
    const velvet = new THREE.MeshStandardMaterial({ color: 0x4b1822, roughness: 0.9 });
    const linen = new THREE.MeshStandardMaterial({ color: 0xcfc7b8, roughness: 0.9 });

    const base = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.45, 2.8), wood);
    base.position.y = 0.25;
    group.add(base);

    const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.3, 2.65), velvet);
    mattress.position.y = 0.55;
    group.add(mattress);

    const pillow = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.16, 0.5), linen);
    pillow.position.set(0, 0.75, -0.95);
    group.add(pillow);

    const headboard = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.6, 0.14), wood);
    headboard.position.set(0, 0.9, -1.35);
    group.add(headboard);
    return group;
  }

  static createPedestal(glowColor = 0xc9a24d) {
    const group = new THREE.Group();
    const stone = new THREE.MeshStandardMaterial({ color: 0x22242b, roughness: 0.8 });
    const gold = new THREE.MeshStandardMaterial({ color: glowColor, emissive: glowColor, emissiveIntensity: 0.45, metalness: 0.6, roughness: 0.25 });

    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 1.1, 12), stone);
    col.position.y = 0.55;
    group.add(col);

    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 1), gold);
    orb.position.y = 1.38;
    group.add(orb);
    return group;
  }

  static createInteractiveProp(color = 0xc9a24d, size = 0.35) {
    const mat = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.35,
      roughness: 0.35,
      metalness: 0.5
    });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(size, size * 0.45, size * 0.75), mat);
    return mesh;
  }
}
