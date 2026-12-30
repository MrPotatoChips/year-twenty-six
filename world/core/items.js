/* Things to find while you roam: a kampilan (sword), a pana (bow), a sibat (spear) and stones, and clay pots to break
   with them, as in the pukpok-palayok game at a fiesta. Walk over a thing to pick it up. */
const ITEMS = {
  sword: { name: 'Sword', action: 'Swing', help: 'click to swing it' },
  bow: { name: 'Bow', action: 'Shoot', help: 'hold to draw it, let go to shoot' },
  spear: { name: 'Spear', action: 'Throw', help: 'click to throw it, then walk over it to get it back' },
  stones: { name: 'Stones', action: 'Throw', help: 'click to throw one' },
};
const STONES_IN_A_PILE = 5;

const ITEM_MODELS = {
  // held at the origin, the blade points up
  sword: () =>
    mergeShapes([
      shape(cylinder(0.075, 0.035, 0.85, 4), '#cfd8dc', [0, 0.56, 0], [0, Math.PI / 4, 0], [1, 1, 0.22]),
      shape(cone(0.075, 0.16, 4), '#cfd8dc', [0.018, 1.06, 0], [0, Math.PI / 4, 0], [1, 1, 0.22]),
      shape(box(0.24, 0.045, 0.07), '#c89b3c', [0, 0.12, 0]),
      shape(cylinder(0.026, 0.026, 0.24, 8), '#5b3420', [0, 0, 0]),
      shape(cone(0.035, 0.13, 6), '#c89b3c', [0.035, -0.16, 0], [0, 0, 2.7]),
      shape(cone(0.035, 0.13, 6), '#c89b3c', [-0.035, -0.16, 0], [0, 0, -2.7]),
    ]),
  // stands upright and shoots toward smaller z
  bow: () => {
    const curve = Array.from({ length: 11 }, (_, i) => {
      const t = i / 5 - 1;
      return [0, t * 0.62, -0.2 * (1 - t * t)];
    });
    return mergeShapes([
      ...curve.slice(1).map((to, i) => stick(curve[i], to, 0.02, 0.02, i === 4 || i === 5 ? '#b3262b' : '#8a5a2b')),
      stick(curve[0], curve[10], 0.005, 0.005, '#f2ead6'),
    ]);
  },
  // these two point toward smaller z; the tip is at the origin, so they stick where they hit
  arrow: () =>
    mergeShapes([
      stick([0, 0, 0.05], [0, 0, 0.8], 0.011, 0.011, '#b98a4e'),
      shape(cone(0.03, 0.1, 6), '#59636b', [0, 0, 0.02], [-Math.PI / 2, 0, 0]),
      shape(box(0.1, 0.006, 0.14), '#d8332f', [0, 0, 0.72]),
      shape(box(0.006, 0.1, 0.14), '#d8332f', [0, 0, 0.72]),
    ]),
  spear: () =>
    mergeShapes([
      stick([0, 0, 0.2], [0, 0, 1.9], 0.022, 0.018, '#8a5a2b'),
      shape(cone(0.06, 0.34, 4), '#cfd8dc', [0, 0, 0.12], [-Math.PI / 2, 0, 0], [1, 1, 0.4]),
      shape(cylinder(0.034, 0.034, 0.14, 8), '#b3262b', [0, 0, 0.34], [Math.PI / 2, 0, 0]),
    ]),
  stone: () => shape(lumpyBall(0.1, 5), '#9a958b'),
  stones: () =>
    mergeShapes(
      [
        [0, 0.09, 0],
        [0.17, 0.08, 0.05],
        [-0.14, 0.08, 0.1],
        [0.02, 0.08, -0.17],
        [0.03, 0.22, 0],
      ].map((place, i) => shape(lumpyBall(0.13, i + 2), i % 2 ? '#8d887e' : '#a8a297', place)),
    ),
  potStand: () =>
    mergeShapes([
      stick([-1.2, -0.6, 0], [-1.2, 3.1, 0], 0.06, 0.05, '#b79a52'),
      stick([1.2, -0.6, 0], [1.2, 3.1, 0], 0.06, 0.05, '#b79a52'),
      stick([-1.4, 3, 0], [1.4, 3, 0], 0.05, 0.05, '#a88a45'),
      stick([0, 3, 0], [0, 2.4, 0], 0.012, 0.012, '#e8dcc0'),
    ]),
  // hangs from the origin
  pot: () =>
    mergeShapes([
      shape(sphere(0.34, 18, 12), '#b5562f', [0, -0.36, 0], [0, 0, 0], [1, 0.88, 1]),
      shape(cylinder(0.24, 0.18, 0.12, 16), '#9c4526', [0, -0.05, 0]),
      shape(new THREE.TorusGeometry(0.335, 0.025, 6, 22), '#f3d27a', [0, -0.34, 0], [Math.PI / 2, 0, 0]),
    ]),
};
const POT_HEIGHT = 2.4;

/* world: { scene, camera, solids, traffic }. onEvent(name, detail) tells app.js what happened */
function createItems({ scene, camera, solids, traffic }) {
  const POTS_PER_MONTH = 4,
    PILE_RETURNS_AFTER = 45, // seconds
    MOST_IN_THE_AIR = 40,
    CANDY_COLORS = ['#e6332a', '#ffc928', '#2a9d5b', '#2f6fd0', '#e04f9b', '#b5562f'];
  const models = {},
    modelOf = (name) => (models[name] ||= ITEM_MODELS[name]());
  const pickups = [],
    pots = [],
    flying = [], // arrows, spears and stones, also the ones that already landed
    owned = { sword: false, bow: false, spear: false, stones: 0 };
  let selected = null,
    drawnFor = 0, // how long the bow has been drawn
    isUsing = false,
    swing = 1, // the arm: from 0 to 1 while swinging or throwing
    hasSwingHit = true,
    potsBroken = 0;
  const api = { owned, pots, pickups, onEvent: () => {}, place, update, select, selectNext, press, release, leave, hold };
  Object.defineProperties(api, {
    selected: { get: () => selected },
    potsBroken: { get: () => potsBroken },
    potCount: { get: () => pots.length },
  });

  /* ---------- finding a free place ---------- */
  function isFree(x, z) {
    const y = groundSurface(x, z);
    if (y < -0.5) return false;
    return solids.around(x, z).every((solid) =>
      solid.parts.every((part) => {
        if (wayOutOfPart(solid, part, x, y - 0.6, z, 1.3)) return false;
        const height = floorOfPart(solid, part, x, z);
        return height === null || height > y + 5 || height < y; // not on a hill or under a low road
      }),
    );
  }
  /* puts this month's things on the ground */
  function place(monthNumber, group) {
    const random = seededRandom(monthNumber * 53 + 7);
    const findPlace = (from, to, near, far) => {
      for (let attempt = 0; attempt < 60; attempt++) {
        const z = -monthNumber * MONTH_LENGTH - lerp(from, to, random()),
          x = roadX(z) + (random() < 0.5 ? -1 : 1) * lerp(near, far, random());
        if (isFree(x, z)) return { x, y: groundSurface(x, z), z };
      }
      return null;
    };
    const kinds = ['sword', 'bow', 'spear', 'stones', 'stones', 'stones'];
    kinds.forEach((kind, i) => {
      // the first month keeps them close to where you start
      const spot = monthNumber ? findPlace(12 + i * 18, 28 + i * 18, 4.5, 16) : findPlace(8 + i * 9, 18 + i * 9, 4, 8);
      if (!spot) return;
      const mesh = new THREE.Mesh(modelOf(kind), MATERIALS.painted);
      mesh.castShadow = true;
      mesh.position.set(spot.x, spot.y + (kind === 'stones' ? 0 : 1), spot.z);
      if (kind === 'sword') mesh.scale.setScalar(1.3);
      group.add(mesh);
      pickups.push({ kind, mesh, y: mesh.position.y, returnsIn: 0 });
    });
    for (let i = 0; i < POTS_PER_MONTH; i++) {
      const spot = findPlace(10 + i * 28, 34 + i * 28, 5.5, 20);
      if (!spot) continue;
      const stand = new THREE.Mesh(modelOf('potStand'), MATERIALS.painted),
        pot = new THREE.Mesh(modelOf('pot'), MATERIALS.painted),
        turn = (random() - 0.5) * 1.2;
      stand.position.set(spot.x, spot.y, spot.z);
      stand.rotation.y = turn;
      pot.position.set(spot.x, spot.y + POT_HEIGHT, spot.z);
      stand.castShadow = pot.castShadow = true;
      group.add(stand, pot);
      solids.add({ ...spot, turn, parts: [-1.2, 1.2].map((x) => ({ radius: 0.07, at: [x, 0], top: 3.05 })) });
      pots.push({ mesh: pot, sway: random() * 6, push: 0 });
    }
  }

  /* ---------- in the hand ---------- */
  const hand = new THREE.Group();
  hand.visible = false;
  camera.add(hand);
  const inHand = {};
  for (const kind of ['sword', 'bow', 'spear', 'stone', 'arrow']) {
    inHand[kind] = new THREE.Mesh(modelOf(kind), MATERIALS.painted);
    inHand[kind].frustumCulled = false;
    hand.add(inHand[kind]);
    if (kind === 'sword') inHand[kind].scale.setScalar(0.62);
  }

  const has = (kind) => !!owned[kind];
  function select(kind) {
    if (!has(kind)) return;
    selected = kind === selected ? null : kind; // choosing it again puts it away
    isUsing = false;
    drawnFor = 0;
    swing = 1;
    api.onEvent('change');
  }
  function selectNext(step) {
    const choices = Object.keys(ITEMS).filter(has);
    if (!choices.length) return;
    const next = choices[(choices.indexOf(selected) + step + choices.length) % choices.length];
    if (next !== selected) select(next);
  }
  function press() {
    if (!selected || isUsing) return;
    isUsing = true;
    if (selected === 'bow' || swing < 0.7) return;
    swing = 0;
    hasSwingHit = selected !== 'sword';
    if (selected === 'stones') {
      send('stone', 21);
      owned.stones--;
    } else if (selected === 'spear') {
      send('spear', 25);
      owned.spear = false;
    } else return;
    if (!has(selected)) selected = null;
    api.onEvent('change');
  }
  function release() {
    if (isUsing && selected === 'bow' && drawnFor > 0.12) {
      send('arrow', lerp(14, 46, Math.min(1, drawnFor / 0.8)));
      swing = 0;
    }
    isUsing = false;
    drawnFor = 0;
  }
  function hold(isRoaming) {
    hand.visible = isRoaming;
    if (!isRoaming) isUsing = false;
  }

  /* ---------- in the air ---------- */
  const forward = new THREE.Vector3(),
    along = new THREE.Vector3(),
    ahead = new THREE.Vector3(0, 0, -1);
  function send(kind, speed) {
    const mesh = new THREE.Mesh(modelOf(kind), MATERIALS.painted);
    mesh.castShadow = true;
    camera.getWorldDirection(forward);
    mesh.position
      .set(kind === 'arrow' ? 0.05 : 0.18, -0.1, -0.4)
      .applyQuaternion(camera.quaternion)
      .add(camera.position);
    const velocity = forward.clone().multiplyScalar(speed);
    velocity.y += kind === 'arrow' ? 0.6 : 2;
    mesh.quaternion.setFromUnitVectors(ahead, along.copy(velocity).normalize());
    scene.add(mesh);
    flying.push({ kind, mesh, velocity, age: 0, hasLanded: false });
    if (flying.length > MOST_IN_THE_AIR) {
      const oldest = flying.findIndex((thing) => thing.kind !== 'spear');
      remove(oldest);
    }
  }
  function remove(index) {
    const [thing] = flying.splice(index, 1);
    scene.remove(thing.mesh);
    return thing;
  }
  /* is this point inside something solid? */
  function solidAt({ x, y, z }) {
    if (y < groundSurface(x, z)) return 'ground';
    const isInside = (solid) =>
      solid.parts.some((part) => {
        const top = floorOfPart(solid, part, x, z);
        if (top === null || y > top) return false;
        const thickness = part.thickness || (part.archHeight || part.floorOnly ? 0.4 : null);
        if (thickness) return y > top - thickness;
        const heightScale = (solid.scale || 1) * (solid.stretchY || 1);
        return y > solid.y + (part.roof ? part.roof[0][2] - 0.2 : (part.bottom ?? -3)) * heightScale;
      });
    if (solids.around(x, z).some(isInside)) return 'solid';
    return traffic.solids(x, z).some(isInside) ? 'vehicle' : null;
  }
  function fly(thing, seconds) {
    const { mesh, velocity } = thing,
      steps = Math.max(1, Math.ceil((velocity.length() * seconds) / 0.15));
    velocity.y -= (thing.kind === 'arrow' ? 7 : 13) * seconds;
    for (let step = 0; step < steps; step++) {
      mesh.position.addScaledVector(velocity, seconds / steps);
      const pot = pots.find(({ mesh: { visible, position } }) => visible && isInPot(mesh.position, position, 0.42));
      if (pot) {
        breakPot(pot);
        velocity.multiplyScalar(0.55);
      }
      const hit = solidAt(mesh.position);
      if (!hit) continue;
      if (hit === 'vehicle' && thing.kind === 'arrow') thing.age = 1e9; // it would hang in the air when the vehicle leaves
      if (thing.kind === 'stone' && velocity.length() > 3) {
        // stones bounce
        mesh.position.addScaledVector(velocity, (-1.5 * seconds) / steps);
        if (hit === 'ground') velocity.set(velocity.x * 0.55, Math.abs(velocity.y) * 0.35, velocity.z * 0.55);
        else velocity.set(-velocity.x * 0.35, velocity.y * 0.5, -velocity.z * 0.35);
      } else {
        thing.hasLanded = true;
        if (thing.kind === 'spear') api.onEvent('landed', 'spear');
      }
      break;
    }
    if (thing.kind === 'stone') mesh.rotation.x += seconds * 9;
    else if (!thing.hasLanded) mesh.quaternion.setFromUnitVectors(ahead, along.copy(velocity).normalize());
  }
  const isInPot = (point, top, reach) => Math.hypot(point.x - top.x, point.y - top.y + 0.34, point.z - top.z) < reach;

  /* ---------- broken pots ---------- */
  const PIECES = 90,
    pieces = Array.from({ length: PIECES }, () => ({
      life: 0,
      place: new THREE.Vector3(),
      velocity: new THREE.Vector3(),
      spin: 0,
    })),
    pieceMesh = new THREE.InstancedMesh(shape(box(0.13, 0.09, 0.05), '#ffffff'), MATERIALS.painted, PIECES),
    pieceMatrix = new THREE.Matrix4(),
    pieceTurn = new THREE.Quaternion(),
    pieceAngles = new THREE.Euler(),
    pieceSize = new THREE.Vector3();
  pieceMesh.frustumCulled = false;
  pieceMesh.visible = false;
  for (let i = 0; i < PIECES; i++) pieceMesh.setColorAt(i, toColor(CANDY_COLORS[i % CANDY_COLORS.length]));
  scene.add(pieceMesh);
  let nextPiece = 0;
  function breakPot(pot) {
    pot.mesh.visible = false;
    pot.isBroken = true;
    potsBroken++;
    for (let i = 0; i < 30; i++) {
      const piece = pieces[nextPiece++ % PIECES],
        angle = Math.random() * 6.28,
        speed = 0.6 + Math.random() * 2.4;
      piece.life = 5;
      piece.spin = Math.random() * 9;
      piece.place.copy(pot.mesh.position).y -= 0.35;
      piece.velocity.set(Math.cos(angle) * speed, 1 + Math.random() * 3.4, Math.sin(angle) * speed);
    }
    api.onEvent('pot');
  }
  function movePieces(seconds) {
    if (!pieces.some((piece) => piece.life > 0)) return (pieceMesh.visible = false);
    pieceMesh.visible = true;
    pieces.forEach((piece, i) => {
      piece.life -= seconds;
      if (piece.life > 0) {
        const floor = groundSurface(piece.place.x, piece.place.z) + 0.04;
        if (piece.place.y > floor || piece.velocity.y > 0) {
          piece.velocity.y -= 11 * seconds;
          piece.place.addScaledVector(piece.velocity, seconds);
          piece.spin += seconds * 8;
        } else piece.place.y = floor;
      }
      pieceMatrix.compose(
        piece.place,
        pieceTurn.setFromEuler(pieceAngles.set(piece.spin, piece.spin * 1.7, 0)),
        pieceSize.setScalar(clamp(piece.life, 0, 1)),
      );
      pieceMesh.setMatrixAt(i, pieceMatrix);
    });
    pieceMesh.instanceMatrix.needsUpdate = true;
  }

  /* ---------- every frame ---------- */
  function pickUp(kind) {
    const isNew = !has(kind);
    if (kind === 'stones') owned.stones += STONES_IN_A_PILE;
    else owned[kind] = true;
    if (isNew && !selected) selected = kind;
    api.onEvent('picked', kind);
  }
  /* body: the roaming body, or null when you cannot pick anything up */
  function update(seconds, time, body) {
    const isClose = ({ x, y, z }, reach) =>
      body && Math.hypot(x - body.x, z - body.z) < reach && y > body.y - 1.2 && y < body.y + 2.6;
    for (const pickup of pickups) {
      const { mesh, kind } = pickup;
      if (pickup.returnsIn > 0 && (pickup.returnsIn -= seconds) <= 0) mesh.visible = true;
      if (!mesh.visible) continue;
      if (kind !== 'stones') {
        mesh.rotation.y = time * 1.2;
        mesh.position.y = pickup.y + Math.sin(time * 2 + mesh.position.x) * 0.09;
      }
      if ((kind === 'stones' || !has(kind)) && isClose(mesh.position, 1.5)) {
        mesh.visible = false;
        pickup.returnsIn = PILE_RETURNS_AFTER;
        pickUp(kind);
      }
    }
    for (const pot of pots) if (!pot.isBroken) pot.mesh.rotation.z = Math.sin(time * 1.3 + pot.sway) * 0.07;

    for (let i = flying.length - 1; i >= 0; i--) {
      const thing = flying[i],
        { position } = thing.mesh;
      thing.age += seconds;
      if (!thing.hasLanded) fly(thing, seconds);
      const isLost = position.y < -40 || thing.age > 90 || (position.y < -0.9 && isFloodedAt(position.z));
      if (thing.kind === 'spear') {
        if (isLost || (thing.age > 0.6 && thing.hasLanded && isClose(position, 1.9))) {
          remove(i);
          pickUp('spear'); // a lost one comes back to you
        }
      } else if (isLost) remove(i);
    }
    movePieces(seconds);
    moveHand(seconds, time);
  }

  function moveHand(seconds, time) {
    swing = Math.min(1, swing + seconds * (selected === 'sword' ? 2.9 : 2.4));
    if (isUsing && selected === 'bow' && swing >= 0.8) drawnFor += seconds;
    const pull = Math.min(1, drawnFor / 0.8),
      arc = Math.sin(swing * Math.PI),
      sway = Math.sin(time * 1.6) * 0.006;
    for (const kind in inHand) inHand[kind].visible = false;
    if (selected === 'sword') {
      const { sword } = inHand,
        across = swing < 1 ? smoothstep(0.05, 0.55, swing) * (1 - smoothstep(0.7, 1, swing)) : 0;
      sword.visible = true;
      sword.position.set(0.44 - across * 0.6, -0.4 + arc * 0.14 + sway, -0.95 - arc * 0.15);
      sword.rotation.set(-0.75 - arc * 0.6, 0.5, 0.12 + across * 1.5);
      if (!hasSwingHit && swing > 0.25) {
        hasSwingHit = true;
        camera.getWorldDirection(forward);
        for (const pot of pots) {
          if (!pot.mesh.visible) continue;
          along.copy(pot.mesh.position).sub(camera.position);
          along.y -= 0.35;
          if (along.length() < 2.8 && along.normalize().dot(forward) > 0.6) breakPot(pot);
        }
      }
    } else if (selected === 'bow') {
      const { bow, arrow } = inHand;
      bow.visible = true;
      bow.position.set(0.26 - pull * 0.12, -0.2 + sway, -0.8);
      bow.rotation.set(0, 0, -0.45 + pull * 0.25);
      arrow.visible = isUsing || swing >= 0.8;
      arrow.position.set(0.24 - pull * 0.12, -0.18 + sway, -1.12 + pull * 0.3);
      arrow.rotation.set(0, 0, 0);
    } else if (selected === 'spear') {
      inHand.spear.visible = true;
      inHand.spear.position.set(0.36, -0.26 + sway, -1.5);
      inHand.spear.rotation.set(0.06, 0.12, 0);
    } else if (selected === 'stones') {
      inHand.stone.visible = swing > 0.5;
      inHand.stone.position.set(0.34, -0.3 + sway - (1 - swing) * 0.4, -0.75);
    }
  }

  /* back on the main road: nothing may keep lying in the air or on the way */
  function leave() {
    for (let i = flying.length - 1; i >= 0; i--) if (remove(i).kind === 'spear') owned.spear = true;
    hold(false);
    api.onEvent('change');
  }
  return api;
}

/* a kite big enough to hang from: the saranggola you glide with */
function createGlider() {
  const COLORS = ['#e6332a', '#ffc928', '#ffffff', '#2f6fd0'],
    points = [],
    colors = [];
  const addTriangle = (corners, color) => {
    points.push(...corners.flat());
    for (let i = 0; i < 3; i++) colors.push(...toColor(color).toArray());
  };
  for (const side of [-1, 1])
    COLORS.forEach((color, i) => {
      const inner = i / 4,
        outer = (i + 1) / 4,
        front = (t) => [side * t * 1.7, 0.42 - t * t * 0.4, -0.55 + t * 0.55],
        back = (t) => [side * t * 1.7, 0.3 - t * t * 0.32, 0.45 - t * 0.2];
      addTriangle([front(inner), front(outer), back(inner)], color);
      addTriangle([front(outer), back(outer), back(inner)], color);
    });
  const sail = new THREE.BufferGeometry();
  sail.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  sail.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  sail.computeVertexNormals();
  const glider = new THREE.Group(),
    wood = '#8a5a2b';
  glider.add(
    new THREE.Mesh(sail, MATERIALS.thin),
    new THREE.Mesh(
      mergeShapes([
        stick([-0.5, -0.42, 0], [0.5, -0.42, 0], 0.022, 0.022, wood),
        stick([-0.42, -0.42, 0], [-0.7, 0.32, -0.25], 0.014, 0.014, wood),
        stick([0.42, -0.42, 0], [0.7, 0.32, -0.25], 0.014, 0.014, wood),
        stick([0, 0.4, -0.55], [0, 0.29, 0.45], 0.02, 0.02, wood),
      ]),
      MATERIALS.painted,
    ),
  );
  glider.children.forEach((mesh) => {
    mesh.castShadow = true;
    mesh.frustumCulled = false;
  });
  glider.visible = false;
  return glider;
}
