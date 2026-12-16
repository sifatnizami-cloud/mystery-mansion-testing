import * as THREE from 'three';

export class CameraController {
  constructor(camera, domElement) {
    this.camera = camera;
    this.domElement = domElement;
    this.yaw = 0;
    this.pitch = 0;
    this.sensitivity = 1.0;
    this.isLocked = false;
    this.headBobTimer = 0;
    this.baseHeight = 1.72;

    this._onMouseMove = this.onMouseMove.bind(this);
    this._onPointerLockChange = this.onPointerLockChange.bind(this);

    document.addEventListener('mousemove', this._onMouseMove);
    document.addEventListener('pointerlockchange', this._onPointerLockChange);
  }

  setSensitivity(val) {
    this.sensitivity = val;
  }

  lock() {
    if (document.pointerLockElement !== this.domElement) {
      try {
        const res = this.domElement.requestPointerLock?.();
        if (res && typeof res.catch === 'function') {
          res.catch(() => {});
        }
      } catch {
        // Ignore pointer lock rejection when not triggered by a valid gesture
      }
    }
  }

  unlock() {
    if (document.pointerLockElement) {
      document.exitPointerLock?.();
    }
  }

  reset() {
    this.yaw = 0;
    this.pitch = 0;
    this.headBobTimer = 0;
    this.baseHeight = 1.72;
    this.camera.quaternion.identity();
  }

  onPointerLockChange() {
    this.isLocked = document.pointerLockElement === this.domElement;
    if (this.onLockChange) this.onLockChange(this.isLocked);
  }

  onMouseMove(e) {
    if (!this.isLocked) return;
    const scale = 0.0022 * this.sensitivity;
    this.yaw -= e.movementX * scale;
    this.pitch -= e.movementY * scale;
    const maxPitch = Math.PI / 2 - 0.08;
    this.pitch = Math.max(-maxPitch, Math.min(maxPitch, this.pitch));

    const euler = new THREE.Euler(this.pitch, this.yaw, 0, 'YXZ');
    this.camera.quaternion.setFromEuler(euler);
  }

  applyHeadBob(dt, isMoving, isRunning) {
    if (isMoving) {
      this.headBobTimer += dt * (isRunning ? 12 : 8);
      this.camera.position.y = this.baseHeight + Math.sin(this.headBobTimer) * 0.032;
    } else {
      const alpha = 1 - Math.exp(-10 * dt);
      this.camera.position.y = THREE.MathUtils.lerp(this.camera.position.y, this.baseHeight, alpha);
    }
  }

  dispose() {
    document.removeEventListener('mousemove', this._onMouseMove);
    document.removeEventListener('pointerlockchange', this._onPointerLockChange);
  }
}
