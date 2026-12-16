import * as THREE from 'three';
import gsap from 'gsap';
import { ROOM_ZONES, DOORS } from './rooms/RoomDefinitions.js';
import { TextureFactory } from './TextureFactory.js';
import { FurnitureFactory } from './rooms/FurnitureFactory.js';

export class MansionBuilder {
  constructor(scene, interactionSystem, gameCallbacks) {
    this.scene = scene;
    this.interact = interactionSystem;
    this.cb = gameCallbacks;
    this.colliders = [];
    this.doorsMap = {};
    this.flickerLights = [];
    this.dustPoints = null;
  }

  build() {
    this.buildRooms();
    this.buildWallsAndDoorways();
    this.buildDoors();
    this.buildFurnitureAndClues();
    this.buildMoonlightWindows();
    this.buildDustParticles();
    return this.colliders;
  }

  addBoxCollider(minX, maxX, minZ, maxZ, minY = 0, maxY = 4) {
    const box = new THREE.Box3(
      new THREE.Vector3(minX, minY, minZ),
      new THREE.Vector3(maxX, maxY, maxZ)
    );
    box.active = true;
    this.colliders.push(box);
    return box;
  }

  buildRooms() {
    const ceilingMat = new THREE.MeshStandardMaterial({ color: 0x0f1015, roughness: 0.9 });

    ROOM_ZONES.forEach((r) => {
      const w = r.maxX - r.minX;
      const d = r.maxZ - r.minZ;
      const cx = (r.minX + r.maxX) / 2;
      const cz = (r.minZ + r.maxZ) / 2;

      let floorTex = TextureFactory.getWoodFloor();
      if (r.floor === 'marble') floorTex = TextureFactory.getMarbleFloor();
      if (r.floor === 'stone') floorTex = TextureFactory.getStoneTexture();

      const floorMat = new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.8 });
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(w, d), floorMat);
      floor.rotation.x = -Math.PI / 2;
      floor.position.set(cx, 0, cz);
      floor.receiveShadow = true;
      this.scene.add(floor);
      this.interact.registerOccluder(floor);

      const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(w, d), ceilingMat);
      ceiling.rotation.x = Math.PI / 2;
      ceiling.position.set(cx, 4.0, cz);
      this.scene.add(ceiling);
      this.interact.registerOccluder(ceiling);

      // Room atmospheric PointLight
      const light = new THREE.PointLight(r.lightColor, r.lightInt, 16, 1.5);
      light.position.set(cx, 3.4, cz);
      this.scene.add(light);

      if (r.id === 'living_room' || r.id === 'basement' || r.id === 'secret_lab') {
        this.flickerLights.push({ light, base: r.lightInt, phase: Math.random() * 10 });
      }
    });
  }

  addWallSegment(x1, z1, x2, z2, wallMat) {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.05) return;

    const thickness = 0.28;
    const height = 4.0;
    const isHorizontal = Math.abs(dz) < 0.01;
    const w = isHorizontal ? len : thickness;
    const d = isHorizontal ? thickness : len;

    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, height, d), wallMat);
    wall.position.set((x1 + x2) / 2, height / 2, (z1 + z2) / 2);
    wall.receiveShadow = true;
    this.scene.add(wall);
    this.interact.registerOccluder(wall);

    this.addBoxCollider(
      wall.position.x - w / 2,
      wall.position.x + w / 2,
      wall.position.z - d / 2,
      wall.position.z + d / 2
    );
  }

  addWallWithDoors(x1, z1, x2, z2, wallMat, doorPositions = []) {
    const isHorizontal = Math.abs(z2 - z1) < 0.01;
    const doorHalf = 1.05;

    if (doorPositions.length === 0) {
      this.addWallSegment(x1, z1, x2, z2, wallMat);
      return;
    }

    if (isHorizontal) {
      const sorted = [...doorPositions].sort((a, b) => a - b);
      let cursor = Math.min(x1, x2);
      const end = Math.max(x1, x2);
      sorted.forEach((dx) => {
        this.addWallSegment(cursor, z1, dx - doorHalf, z1, wallMat);
        // Header above door
        const header = new THREE.Mesh(new THREE.BoxGeometry(doorHalf * 2, 1.3, 0.28), wallMat);
        header.position.set(dx, 3.35, z1);
        this.scene.add(header);
        this.interact.registerOccluder(header);
        cursor = dx + doorHalf;
      });
      this.addWallSegment(cursor, z1, end, z1, wallMat);
    } else {
      const sorted = [...doorPositions].sort((a, b) => a - b);
      let cursor = Math.min(z1, z2);
      const end = Math.max(z1, z2);
      sorted.forEach((dz) => {
        this.addWallSegment(x1, cursor, x1, dz - doorHalf, wallMat);
        const header = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.3, doorHalf * 2), wallMat);
        header.position.set(x1, 3.35, dz);
        this.scene.add(header);
        this.interact.registerOccluder(header);
        cursor = dz + doorHalf;
      });
      this.addWallSegment(x1, cursor, x1, end, wallMat);
    }
  }

  buildWallsAndDoorways() {
    const woodWall = new THREE.MeshStandardMaterial({ map: TextureFactory.getWallpaper('#1c2430', '#131922'), roughness: 0.85 });
    const stoneWall = new THREE.MeshStandardMaterial({ map: TextureFactory.getStoneTexture(), roughness: 0.9 });

    // South perimeter (z = 6) with Front Exit Door at x = 0
    this.addWallWithDoors(-18, 6, 18, 6, woodWall, [0]);

    // West perimeter (x = -18, z: -18..6)
    this.addWallSegment(-18, -18, -18, 6, woodWall);
    // East perimeter of Dining/Kitchen (x = 18, z: -18..6) with Basement Door at z = -12
    this.addWallWithDoors(18, -18, 18, 6, woodWall, [-12]);

    // Interior North-South walls at x = -6 and x = 6 (z: -18..6)
    this.addWallWithDoors(-6, -18, -6, 6, woodWall, [0]); // Living Room door at z=0
    this.addWallWithDoors(6, -18, 6, 6, woodWall, [0]);  // Dining Room door at z=0

    // Partition at z = -6 (x: -18..18) with Library (-12), Gallery (0), Kitchen (12)
    this.addWallWithDoors(-18, -6, 18, -6, woodWall, [-12, 0, 12]);

    // Partition at z = -18 (x: -18..18)
    this.addWallSegment(-18, -18, -6, -18, woodWall);
    this.addWallSegment(6, -18, 18, -18, woodWall);
    // Open archway between Gallery (-6..6) and Upper Hallway at z = -18 (doorway x=0)
    this.addWallWithDoors(-6, -18, 6, -18, woodWall, [0]);

    // Upper Hallway perimeter (x: -14..14, z: -22..-18)
    this.addWallSegment(-14, -22, -14, -18, woodWall);
    this.addWallSegment(14, -22, 14, -18, woodWall);
    this.addWallWithDoors(-14, -22, 14, -22, woodWall, [-8, 8]); // Master (-8) & Guest (8)

    // Master Bedroom walls (-14..-2, z: -34..-22) & Guest Bedroom walls (2..14, z: -34..-22)
    this.addWallSegment(-14, -34, -14, -22, woodWall);
    this.addWallSegment(-2, -34, -2, -22, woodWall);
    this.addWallSegment(-14, -34, -2, -34, woodWall);

    this.addWallSegment(2, -34, 2, -22, woodWall);
    this.addWallSegment(14, -34, 14, -22, woodWall);
    this.addWallSegment(2, -34, 14, -34, woodWall);

    // Basement, Secret Lab, Underground Room (x: 18..30, z: -42..-6)
    this.addWallSegment(18, -42, 18, -18, stoneWall);
    this.addWallSegment(30, -42, 30, -6, stoneWall);
    this.addWallSegment(18, -6, 30, -6, stoneWall);
    this.addWallSegment(18, -42, 30, -42, stoneWall);
    this.addWallWithDoors(18, -18, 30, -18, stoneWall, [24]); // Secret Lab door
    this.addWallWithDoors(18, -30, 30, -30, stoneWall, [24]); // Underground Room hatch
  }

  buildDoors() {
    const doorWood = new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.65 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xc9a24d, metalness: 0.7, roughness: 0.3 });

    DOORS.forEach((d) => {
      const halfDoor = 1.025;
      const pivot = new THREE.Group();
      // Place pivot at the hinge edge so the door swings cleanly out of the doorway
      pivot.position.set(
        d.x - Math.cos(d.rotY) * halfDoor,
        0,
        d.z + Math.sin(d.rotY) * halfDoor
      );
      pivot.rotation.y = d.rotY;

      const panel = new THREE.Mesh(new THREE.BoxGeometry(2.05, 2.7, 0.14), doorWood);
      panel.position.set(halfDoor, 1.35, 0);
      panel.castShadow = true;
      pivot.add(panel);

      const handleFront = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), goldMat);
      handleFront.position.set(1.82, 1.15, 0.1);
      pivot.add(handleFront);

      const handleBack = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), goldMat);
      handleBack.position.set(1.82, 1.15, -0.1);
      pivot.add(handleBack);

      this.scene.add(pivot);

      const isRot = Math.abs(d.rotY) > 0.1;
      const collider = this.addBoxCollider(
        d.x - (isRot ? 0.2 : 1.05),
        d.x + (isRot ? 0.2 : 1.05),
        d.z - (isRot ? 1.05 : 0.2),
        d.z + (isRot ? 1.05 : 0.2)
      );

      const defaultLabel = d.isExit ? d.label : `Open ${d.label}`;
      const doorState = {
        ...d,
        swingDir: d.swingDir ?? 1,
        defaultLocked: Boolean(d.locked),
        defaultLabel,
        pivot,
        collider,
        isOpen: false
      };
      this.doorsMap[d.id] = doorState;

      this.interact.register(pivot, {
        label: defaultLabel,
        onInteract: () => this.cb.onDoorInteract(doorState)
      });
    });
  }

  openDoorMesh(doorState, instant = false) {
    if (doorState.isOpen) return;
    doorState.isOpen = true;
    doorState.locked = false;
    doorState.collider.active = false;
    gsap.killTweensOf(doorState.pivot.rotation);
    const targetRot = doorState.rotY + Math.PI * 0.48 * (doorState.swingDir ?? 1);
    if (instant) {
      doorState.pivot.rotation.y = targetRot;
    } else {
      gsap.to(doorState.pivot.rotation, { y: targetRot, duration: 0.7, ease: 'power2.out' });
    }
    doorState.pivot.userData.interact.label = `${doorState.label} (Open)`;
  }

  resetDoors() {
    Object.values(this.doorsMap).forEach((door) => {
      gsap.killTweensOf(door.pivot.rotation);
      door.isOpen = false;
      door.locked = door.defaultLocked;
      door.collider.active = true;
      door.pivot.rotation.y = door.rotY;
      door.pivot.userData.interact.label = door.defaultLabel;
    });
  }

  addClueProp(x, y, z, clueId, label, color = 0xe5c16c, extraItemId = null) {
    const mesh = FurnitureFactory.createInteractiveProp(color, 0.36);
    mesh.position.set(x, y, z);
    this.scene.add(mesh);
    this.interact.register(mesh, {
      label,
      onInteract: () => this.cb.onClueInteract(clueId, extraItemId, mesh)
    });
  }

  addPuzzleProp(x, y, z, puzzleId, label, color = 0x6ce5c1) {
    const ped = FurnitureFactory.createPedestal(color);
    ped.position.set(x, 0, z);
    this.scene.add(ped);
    this.addBoxCollider(x - 0.5, x + 0.5, z - 0.5, z + 0.5);
    this.interact.register(ped, {
      label,
      onInteract: () => this.cb.onPuzzleInteract(puzzleId)
    });
  }

  buildFurnitureAndClues() {
    // 1. MAIN ENTRANCE (0, 0)
    const foyerTable = FurnitureFactory.createTable(1.4, 0.85, 1.0);
    foyerTable.position.set(0, 0, 1.5);
    this.scene.add(foyerTable);
    this.interact.registerOccluder(foyerTable);
    this.addBoxCollider(-0.7, 0.7, 1.0, 2.0);
    this.addClueProp(0, 0.98, 1.5, 'anonymous_letter', 'Read Anonymous Letter');

    const clock = FurnitureFactory.createGrandfatherClock();
    clock.position.set(-4.6, 0, -4.6);
    this.scene.add(clock);
    this.addBoxCollider(-5.1, -4.1, -5.1, -4.1);
    this.interact.register(clock, {
      label: 'Inspect Grandfather Clock',
      onInteract: () => this.cb.onClueInteract('clock_inscription')
    });

    // 2. LIVING ROOM (-12, 0)
    const livingTable = FurnitureFactory.createTable(2.0, 0.75, 1.1);
    livingTable.position.set(-12, 0, 0);
    this.scene.add(livingTable);
    this.interact.registerOccluder(livingTable);
    this.addBoxCollider(-13, -11, -0.6, 0.6);
    this.addClueProp(-12, 0.88, 0, 'torn_photo_1', 'Examine Torn Family Photograph');
    this.addPuzzleProp(-15.5, 0, 3.2, 'gramophone_audio', 'Use Parlor Gramophone (Puzzle)', 0xd99b43);

    // 3. LIBRARY (-12, -12)
    const shelf1 = FurnitureFactory.createBookshelf();
    shelf1.position.set(-16.8, 0, -12);
    shelf1.rotation.y = Math.PI / 2;
    this.scene.add(shelf1);
    this.interact.registerOccluder(shelf1);
    this.addBoxCollider(-17.3, -16.3, -13.3, -10.7);

    const libDesk = FurnitureFactory.createTable(2.0, 0.8, 1.0);
    libDesk.position.set(-12, 0, -12);
    this.scene.add(libDesk);
    this.interact.registerOccluder(libDesk);
    this.addBoxCollider(-13, -11, -12.6, -11.4);
    this.addClueProp(-12, 0.93, -12, 'library_ledger', 'Read Horologist’s Ledger');
    this.addPuzzleProp(-15, 0, -15, 'library_books', 'Inspect Sealed Bookshelf (Puzzle)', 0xc9a24d);

    // 4. DINING ROOM (12, 0)
    const diningTable = FurnitureFactory.createTable(4.0, 0.82, 1.5);
    diningTable.position.set(12, 0, 0);
    this.scene.add(diningTable);
    this.interact.registerOccluder(diningTable);
    this.addBoxCollider(10, 14, -0.8, 0.8);
    this.addClueProp(12, 0.95, 0, 'dining_guest_list', 'Read Final Dinner Place Cards');
    this.addPuzzleProp(15.5, 0, 3.5, 'dining_drawer', 'Unlock Mahogany Sideboard (Puzzle)', 0xc9a24d);

    // 5. KITCHEN (12, -12)
    const kitchenCounter = FurnitureFactory.createTable(3.2, 0.9, 1.0, 0x2c2b2e);
    kitchenCounter.position.set(12, 0, -15.2);
    this.scene.add(kitchenCounter);
    this.interact.registerOccluder(kitchenCounter);
    this.addBoxCollider(10.4, 13.6, -15.8, -14.6);
    this.addClueProp(12, 1.03, -15.2, 'servants_log', 'Read Servant’s Kitchen Log');
    this.addPuzzleProp(15.5, 0, -10.5, 'kitchen_hidden', 'Search Pantry & Hearth (Puzzle)', 0x8ea8c3);

    // 6. MASTER BEDROOM (-8, -28)
    const bed = FurnitureFactory.createBed();
    bed.position.set(-8, 0, -31.5);
    this.scene.add(bed);
    this.interact.registerOccluder(bed);
    this.addBoxCollider(-9.2, -6.8, -33, -30);

    const vanity = FurnitureFactory.createTable(1.6, 0.8, 0.8);
    vanity.position.set(-12, 0, -26);
    this.scene.add(vanity);
    this.interact.registerOccluder(vanity);
    this.addBoxCollider(-12.8, -11.2, -26.5, -25.5);
    this.addClueProp(-12, 0.93, -26, 'master_diary', 'Read Lady Eleanor’s Diary');
    this.addPuzzleProp(-4.5, 0, -26, 'master_photo', 'Restore Vanity Photograph (Puzzle)', 0xe5989b);

    // 7. GUEST BEDROOM (8, -28)
    const guestBed = FurnitureFactory.createBed();
    guestBed.position.set(8, 0, -31.5);
    this.scene.add(guestBed);
    this.interact.registerOccluder(guestBed);
    this.addBoxCollider(6.8, 9.2, -33, -30);
    this.addPuzzleProp(11.5, 0, -26, 'guest_trunk', 'Open Julian’s Brass Trunk (Puzzle)', 0x7aa2d4);

    // 8. BASEMENT (24, -12)
    this.addPuzzleProp(24, 0, -15.5, 'basement_passage', 'Align Celestial Wall Medallions (Puzzle)', 0x9fb6d1);

    // 9. SECRET LABORATORY (24, -24)
    const labTable = FurnitureFactory.createTable(2.6, 0.85, 1.2, 0x1e2229);
    labTable.position.set(24, 0, -24);
    this.scene.add(labTable);
    this.interact.registerOccluder(labTable);
    this.addBoxCollider(22.7, 25.3, -24.7, -23.3);
    this.addClueProp(24, 0.98, -24, 'alchemy_chalkboard', 'Read Chalkboard & Take Old Coin III', 0x6ce5c1, 'old_coin_3');
    this.addPuzzleProp(27.5, 0, -27, 'lab_symbols', 'Unlock Alchemical Floor Hatch (Puzzle)', 0x6ce5c1);

    // 10. HIDDEN UNDERGROUND ROOM (24, -36)
    const vaultTable = FurnitureFactory.createTable(1.8, 0.85, 1.0, 0x2a2015);
    vaultTable.position.set(21, 0, -36);
    this.scene.add(vaultTable);
    this.interact.registerOccluder(vaultTable);
    this.addBoxCollider(20, 22, -36.6, -35.4);
    this.addClueProp(21, 0.98, -36, 'vault_confession', 'Read Alistair’s Final Confession');

    const corePedestal = FurnitureFactory.createPedestal(0xe5c16c);
    corePedestal.position.set(24, 0, -38.5);
    this.scene.add(corePedestal);
    this.addBoxCollider(23.5, 24.5, -39, -38);
    this.interact.register(corePedestal, {
      label: 'Activate Chronometer Core / Sanctuary Seal',
      onInteract: () => this.cb.onFinalAltarInteract()
    });
  }

  buildMoonlightWindows() {
    const moonMat = new THREE.MeshBasicMaterial({ color: 0x6f8fb8 });
    const windowCoords = [
      [-17.8, 2.2, 0, Math.PI / 2],
      [17.8, 2.2, 0, -Math.PI / 2],
      [-13.8, 2.2, -28, Math.PI / 2],
      [13.8, 2.2, -28, -Math.PI / 2]
    ];
    windowCoords.forEach(([x, y, z, ry]) => {
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.0), moonMat);
      pane.position.set(x, y, z);
      pane.rotation.y = ry;
      this.scene.add(pane);
    });
  }

  buildDustParticles() {
    const count = 180;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 44;
      positions[i * 3 + 1] = Math.random() * 3.6 + 0.2;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 44;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({ color: 0xd8c394, size: 0.05, transparent: true, opacity: 0.45 });
    this.dustPoints = new THREE.Points(geo, mat);
    this.dustPoints.position.set(6, 0, -16);
    this.scene.add(this.dustPoints);
  }

  updateAtmosphere(time) {
    this.flickerLights.forEach((item) => {
      item.light.intensity = item.base + Math.sin(time * 7 + item.phase) * 0.14 + Math.cos(time * 13) * 0.06;
    });
    if (this.dustPoints) {
      this.dustPoints.rotation.y = time * 0.015;
    }
  }
}
