import * as THREE from 'three';

export class InteractionSystem {
  constructor(camera) {
    this.camera = camera;
    this.raycaster = new THREE.Raycaster();
    this.raycaster.far = 3.8;
    this.interactables = []; // Array of THREE.Object3D with userData.interact
    this.occluders = []; // Solid walls, floors, ceilings, and furniture that block line of sight
    this.currentTarget = null;
    this.promptEl = document.getElementById('interaction-prompt');
    this.labelEl = document.getElementById('interaction-label');
    this.crosshairEl = document.getElementById('crosshair');
  }

  register(mesh, data) {
    mesh.userData.interact = data;
    this.interactables.push(mesh);
  }

  registerOccluder(mesh) {
    if (mesh) this.occluders.push(mesh);
  }

  clearTarget() {
    this.currentTarget = null;
    this.promptEl.classList.add('hidden');
    this.crosshairEl.classList.remove('active');
  }

  update() {
    this.raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera);
    const hits = this.raycaster.intersectObjects([...this.interactables, ...this.occluders], true);

    let found = null;
    for (const hit of hits) {
      let obj = hit.object;
      while (obj && !obj.userData.interact) {
        obj = obj.parent;
      }
      if (!obj) {
        // An occluder (wall, closed door header, table, etc.) is blocking the ray
        break;
      }
      if (!obj.userData.interact.disabled) {
        found = obj;
        break;
      }
    }

    this.currentTarget = found;
    if (found) {
      this.labelEl.textContent = found.userData.interact.label;
      this.promptEl.classList.remove('hidden');
      this.crosshairEl.classList.add('active');
    } else {
      this.promptEl.classList.add('hidden');
      this.crosshairEl.classList.remove('active');
    }
  }

  trigger() {
    if (this.currentTarget && this.currentTarget.userData.interact?.onInteract) {
      this.currentTarget.userData.interact.onInteract(this.currentTarget);
    }
  }
}
