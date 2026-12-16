import * as THREE from 'three';

export class PlayerController {
  constructor(camera, cameraController, audioManager) {
    this.camera = camera;
    this.cameraController = cameraController;
    this.audio = audioManager;

    this.position = new THREE.Vector3(0, 0, 5);
    this.walkSpeed = 4.2;
    this.runSpeed = 6.8;
    this.radius = 0.42;
    this.keys = {};
    this.colliders = []; // Array of THREE.Box3
    this.stepTimer = 0;

    this._onKeyDown = (e) => {
      const el = document.activeElement;
      const tag = el?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el?.isContentEditable) return;
      this.keys[e.code] = true;
    };
    this._onKeyUp = (e) => { this.keys[e.code] = false; };
    this._onBlur = () => { this.resetKeys(); };

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', this._onBlur);
  }

  setColliders(boxes) {
    this.colliders = boxes;
  }

  setPosition(x, y, z) {
    this.position.set(x, y, z);
    this.stepTimer = 0;
    this.camera.position.set(x, y + this.cameraController.baseHeight, z);
  }

  resetKeys() {
    this.keys = {};
  }

  update(dt, canMove) {
    if (!canMove) return false;

    const forward = new THREE.Vector3(0, 0, -1).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.cameraController.yaw);
    const right = new THREE.Vector3(1, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.cameraController.yaw);

    const moveDir = new THREE.Vector3();
    if (this.keys['KeyW'] || this.keys['ArrowUp']) moveDir.add(forward);
    if (this.keys['KeyS'] || this.keys['ArrowDown']) moveDir.sub(forward);
    if (this.keys['KeyD'] || this.keys['ArrowRight']) moveDir.add(right);
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) moveDir.sub(right);

    const isMoving = moveDir.lengthSq() > 0.001;
    const isRunning = Boolean(this.keys['ShiftLeft'] || this.keys['ShiftRight']);

    if (isMoving) {
      moveDir.normalize();
      const speed = isRunning ? this.runSpeed : this.walkSpeed;
      const totalDx = moveDir.x * speed * dt;
      const totalDz = moveDir.z * speed * dt;
      const steps = Math.max(1, Math.ceil(Math.max(Math.abs(totalDx), Math.abs(totalDz)) / 0.1));
      const dx = totalDx / steps;
      const dz = totalDz / steps;

      // Sub-stepped axis-separated AABB collision resolution
      for (let s = 0; s < steps; s++) {
        this.position.x += dx;
        if (this.checkCollision()) {
          this.position.x -= dx;
        }

        this.position.z += dz;
        if (this.checkCollision()) {
          this.position.z -= dz;
        }
      }

      this.stepTimer += dt;
      const stepInterval = isRunning ? 0.34 : 0.5;
      if (this.stepTimer >= stepInterval) {
        this.stepTimer = 0;
        this.audio.playFootstep(isRunning);
      }
    }

    this.camera.position.x = this.position.x;
    this.camera.position.z = this.position.z;
    this.cameraController.baseHeight = this.position.y + 1.72;
    this.cameraController.applyHeadBob(dt, isMoving, isRunning);

    return isMoving;
  }

  checkCollision() {
    const pMinX = this.position.x - this.radius;
    const pMaxX = this.position.x + this.radius;
    const pMinZ = this.position.z - this.radius;
    const pMaxZ = this.position.z + this.radius;

    for (let i = 0; i < this.colliders.length; i++) {
      const box = this.colliders[i];
      if (!box.active) continue;
      if (
        pMaxX > box.min.x &&
        pMinX < box.max.x &&
        pMaxZ > box.min.z &&
        pMinZ < box.max.z &&
        this.position.y + 1.6 > box.min.y &&
        this.position.y < box.max.y
      ) {
        return true;
      }
    }
    return false;
  }

  dispose() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    window.removeEventListener('blur', this._onBlur);
  }
}
