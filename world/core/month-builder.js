/* Builds one month: ground, water, roads, signs, then the month's own scenery, then its four picture frames.
   The scenery comes from build(month) in that month's file. It receives:
     settings      the month's own settings (colours, light, land...)
     group         add your own THREE objects here
     startZ        where the month begins; the road runs toward smaller z
     random()      0 to 1, the same on every visit; between(min, max) does the same for a range
     groundAt(distance, side)   a spot on the ground, `distance` into the month and `side` to the right of the road
     scatter(count, near, far, minScale, maxScale, options)   many random spots, `near` to `far` from the road
     addCopies(shape, material, spots, castShadow, tintVariation)   puts a copy of a shape on every spot
     glow(x, y, z, color, size)   a soft light; size 1 is a small bulb, 3 a big lantern
     loopEdges     spots along the edges of the looping side roads
     onFrame(update)   calls update(time) on every frame while the month is in sight
   A spot is { x, y, z } and may have scale, stretchY, tiltX, turn and tiltZ. */
function createMonthBuilder({ scene, frames, frameUpdates, waterMaterial, glowTexture }) {
  const groundMaterial = createGroundMaterial();
  function createGround(monthNumber, fromZ, toZ) {
    const isDetailed = monthNumber === 7; // Banaue's steps need a finer mesh
    const length = fromZ - toZ,
      columns = isDetailed ? 190 : 88,
      rows = Math.round(length / (isDetailed ? 1.1 : 2.2));
    const geometry = new THREE.PlaneGeometry(1, 1, columns, rows),
      positions = geometry.attributes.position;
    const colors = new Float32Array(positions.count * 3),
      normals = new Float32Array(positions.count * 3),
      normal = new THREE.Vector3();
    for (let i = 0; i < positions.count; i++) {
      const across = positions.getX(i) * 2,
        z = fromZ - (0.5 + positions.getY(i)) * length;
      const x = roadX(z) + Math.sign(across) * (Math.abs(across) * 34 + Math.abs(across) ** 3 * 116); // finer near the road
      positions.setXYZ(i, x, groundHeight(x, z), z);

      const blend = monthBlendAt(z),
        groundColor = blended(blend, 'groundColor'),
        patchColor = blended(blend, 'patchColor');
      const patchiness = clamp(noise(x * 0.09 + 3, z * 0.09) * 1.5 - 0.25, 0, 1),
        shade = 0.92 + 0.14 * hashNoise(x, z);
      for (let c = 0; c < 3; c++) colors[i * 3 + c] = lerp(groundColor[c], patchColor[c], patchiness) * shade;
      if (isDetailed) {
        // the walls of the terraces are bare earth
        const steepness = Math.max(
          Math.abs(groundHeight(x + 0.7, z) - groundHeight(x - 0.7, z)),
          Math.abs(groundHeight(x, z + 0.7) - groundHeight(x, z - 0.7)),
        );
        if (steepness > 0.8) for (let c = 0; c < 3; c++) colors[i * 3 + c] *= [0.55, 0.4, 0.3][c];
      }
      normal
        .set(groundHeight(x - 0.8, z) - groundHeight(x + 0.8, z), 1.6, groundHeight(x, z - 0.8) - groundHeight(x, z + 0.8))
        .normalize()
        .toArray(normals, i * 3);
    }
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    const ground = new THREE.Mesh(geometry, groundMaterial);
    ground.receiveShadow = true;
    ground.frustumCulled = false;
    return ground;
  }

  function createWater(startZ) {
    const water = new THREE.Mesh(new THREE.PlaneGeometry(320, MONTH_LENGTH + 24), waterMaterial);
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, -0.85, startZ - MONTH_LENGTH / 2);
    water.frustumCulled = false;
    return water;
  }

  function addLoopRoads(month, keepClear) {
    const { settings, group, startZ } = month,
      surfaceTexture = roadTexture(settings.road, true),
      sideColor = LOOP_ROAD_SIDE_COLORS[settings.road];
    for (const loop of LOOP_ROADS) {
      const pillars = [];
      addLoopRoad(group, loopRoadPath(startZ, loop), 4.2, surfaceTexture, sideColor).forEach(({ center, toEdge }, i) => {
        keepClear.push(center);
        const ground = groundHeight(center.x, center.z);
        if (i % 9 === 4 && center.y - ground > 1.8)
          pillars.push({ x: center.x, y: ground - 1, z: center.z, scale: 1, stretchY: center.y - ground + 0.5, turn: 0 });
        if (i > 14 && i % 2 === 0)
          for (const side of [-1, 1])
            month.loopEdges.push({
              x: center.x + toEdge.x * side * 0.93,
              y: center.y,
              z: center.z + toEdge.z * side * 0.93,
              scale: month.between(0.8, 1.25),
            });
      });
      month.addCopies(mergeShapes([shape(cylinder(0.32, 0.4, 1, 8), sideColor, [0, 0.5, 0])]), MATERIALS.solid, pillars);
    }
  }

  function addSigns(month, monthNumber) {
    const { settings, group } = month;
    const signs = [
      { side: -4.3, distance: 6, scale: 1.25, text: settings.name, turn: 0.22 },
      { side: 9.5, distance: 40, scale: 0.8, turn: -0.35 },
      { side: -11, distance: 79, scale: 0.8, turn: 0.4 },
      { side: 13, distance: 108, scale: 0.75, turn: -0.3 },
    ];
    signs.forEach(({ side, distance, scale, text, turn }, i) => {
      const spot = month.groundAt(distance, side),
        sign = new THREE.Group(),
        canvas = document.createElement('canvas');
      canvas.width = canvas.height = 512;
      drawSign(canvas, text, SIGN_ARROWS[(monthNumber * 3 + i) % 4]);
      const texture = canvasTexture(canvas);
      const face = new THREE.Mesh(
        new THREE.PlaneGeometry(2, 2),
        new THREE.MeshLambertMaterial({
          map: texture,
          transparent: true,
          alphaTest: 0.5,
          emissive: '#ffffff',
          emissiveMap: texture,
          emissiveIntensity: Math.max(settings.stars, settings.darkness || 0) * 0.3,
        }),
      );
      face.position.set(0, 3.3, 0.07);
      face.rotation.z = (month.random() - 0.5) * 0.16;
      const post = new THREE.Mesh(mergeShapes([shape(cylinder(0.07, 0.07, 4.4, 8), '#8d9296', [0, 1.2, 0])]), MATERIALS.solid);
      face.castShadow = post.castShadow = true;
      sign.add(face, post);
      sign.scale.setScalar(scale);
      sign.position.set(spot.x, Math.max(spot.y, -1.2), spot.z);
      sign.rotation.y = turn;
      group.add(sign);
    });
  }

  /* two posts and a bar, with a stack of three prints hanging from it; app.js draws the pictures on them */
  function addPictureFrame(month, monthNumber, { distance, side }, index) {
    const z = month.startZ - distance,
      spot = month.groundAt(distance, side * 6.5),
      y = roadY(z) + 2.75,
      group = new THREE.Group(),
      hub = new THREE.Group();
    group.position.set(spot.x, y, z);
    group.rotation.y = Math.atan2(-side * 0.72, 0.69);

    const wood = '#6d4c35',
      postHeight = y - spot.y + 2.1;
    const stand = new THREE.Mesh(
      mergeShapes([
        shape(box(0.16, postHeight, 0.16), wood, [-2.55, 2.1 - postHeight / 2, -0.2]),
        shape(box(0.16, postHeight, 0.16), wood, [2.55, 2.1 - postHeight / 2, -0.2]),
        shape(box(5.6, 0.16, 0.2), wood, [0, 2.12, -0.2]),
      ]),
      MATERIALS.solid,
    );
    stand.castShadow = true;
    group.add(stand);

    const brightness = 1 - month.settings.stars * 0.16;
    const prints = [
      { tilt: 0, shade: 1 },
      { tilt: -0.05, shade: 0.88 },
      { tilt: 0.06, shade: 0.76 },
    ].map(({ tilt, shade }, i) => {
      const print = new THREE.Mesh(
        new THREE.PlaneGeometry(4.3, 3.6),
        new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }),
      );
      print.position.set(0, 0, -0.05 * i);
      print.rotation.z = tilt;
      print.material.color.setScalar(shade * brightness);
      hub.add(print);
      return print;
    });
    prints[0].castShadow = true;
    hub.add(
      new THREE.Mesh(
        mergeShapes([-1.5, 1.5].map((x) => shape(box(0.05, 0.42, 0.05), '#30292a', [x, 1.95, -0.05]))),
        MATERIALS.solid,
      ),
    );
    group.add(hub);
    month.group.add(group);

    const pictureFrame = { month: monthNumber, index, z, side, group, hub, prints, hover: 0, shown: 0, texture: null };
    prints.forEach((print) => (print.userData.pictureFrame = pictureFrame));
    frames.push(pictureFrame);
  }

  function addGlows(group, glows) {
    for (const { minSize, maxSize, pointSize, opacity } of [
      { minSize: 0, maxSize: 1.01, pointSize: 1.5, opacity: 0.95 },
      { minSize: 1.01, maxSize: 99, pointSize: 7, opacity: 0.5 },
    ]) {
      const sameSize = glows.filter((glow) => glow.size >= minSize && glow.size < maxSize);
      if (!sameSize.length) continue;
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(
          sameSize.flatMap((glow) => [glow.x, glow.y, glow.z]),
          3,
        ),
      );
      geometry.setAttribute(
        'color',
        new THREE.Float32BufferAttribute(
          sameSize.flatMap((glow) => toColor(glow.color).toArray()),
          3,
        ),
      );
      group.add(
        new THREE.Points(
          geometry,
          new THREE.PointsMaterial({
            map: glowTexture,
            vertexColors: true,
            size: pointSize,
            transparent: true,
            opacity,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            fog: false,
          }),
        ),
      );
    }
  }

  return function buildMonth(monthNumber) {
    const settings = WORLD_MONTHS[monthNumber],
      startZ = -monthNumber * MONTH_LENGTH,
      group = new THREE.Group();
    const random = seededRandom(monthNumber * 97 + 11),
      between = (min, max) => min + random() * (max - min);
    const keepClear = [],
      glows = []; // keepClear: points on the loop roads, where nothing tall may grow
    group.visible = false;
    scene.add(group);

    const groundAt = (distance, side) => {
      const z = startZ - distance,
        x = roadX(z) + side;
      return { x, z, y: groundHeight(x, z) };
    };

    const matrix = new THREE.Matrix4(),
      position = new THREE.Vector3(),
      rotation = new THREE.Quaternion(),
      angles = new THREE.Euler(),
      size = new THREE.Vector3(),
      tint = new THREE.Color();
    const addCopies = (geometry, material, spots, castShadow = true, tintVariation = 0.14) => {
      if (!spots.length) return;
      const near = [],
        far = []; // the road never comes close to these, so a simpler shape will do
      for (const spot of spots) {
        const scale = spot.scale || 1;
        angles.set(spot.tiltX || 0, spot.turn ?? random() * 6.28, spot.tiltZ || 0);
        matrix.compose(
          position.set(spot.x, spot.y, spot.z),
          rotation.setFromEuler(angles),
          size.set(scale, scale * (spot.stretchY || 1), scale),
        );
        const copy = { matrix: matrix.clone(), shade: 1 - tintVariation / 2 + random() * tintVariation };
        (geometry.simpleShape && Math.abs(spot.x - roadX(spot.z)) > 24 ? far : near).push(copy);
      }
      const addAll = (shape, copies, hasShadow) => {
        if (!copies.length) return;
        const mesh = new THREE.InstancedMesh(shape, material, copies.length);
        copies.forEach(({ matrix, shade }, i) => {
          mesh.setMatrixAt(i, matrix);
          mesh.setColorAt(i, tint.setRGB(shade, shade, shade));
        });
        mesh.castShadow = hasShadow;
        mesh.receiveShadow = true;
        group.add(mesh);
      };
      // big groups are split along the road, so the parts behind you need not be drawn
      const isBig = geometry.attributes.position.count * spots.length > 40000,
        PARTS = isBig ? 4 : 1;
      for (let part = 0; part < PARTS; part++) {
        const isInPart = ({ matrix }) =>
          clamp(Math.floor(((startZ - matrix.elements[14]) / MONTH_LENGTH) * PARTS), 0, PARTS - 1) === part;
        addAll(geometry, near.filter(isInPart), castShadow);
        addAll(geometry.simpleShape, far.filter(isInPart), castShadow);
      }
    };

    /* options: from, to (distance into the month), onlySide (1 or -1), curve (higher crowds the road),
       lowest (skip spots under this height in flooded months), spacing (stay this far from the loop roads) */
    const scatter = (
      count,
      near,
      far,
      minScale,
      maxScale,
      { from = 0, to = MONTH_LENGTH, onlySide, curve = 1.4, lowest = -0.7, spacing } = {},
    ) => {
      const spots = [];
      for (let tries = 0; spots.length < count && tries < count * 6; tries++) {
        const distance = between(from, to),
          side = onlySide || (random() < 0.5 ? -1 : 1),
          spot = groundAt(distance, side * (near + (far - near) * random() ** curve));
        if (settings.flooded && spot.y < lowest) continue;
        if (spacing && keepClear.some((point) => Math.hypot(point.x - spot.x, point.z - spot.z) < spacing)) continue;
        spot.scale = between(minScale, maxScale);
        spots.push(spot);
      }
      return spots;
    };

    const month = {
      settings,
      group,
      startZ,
      random,
      between,
      groundAt,
      addCopies,
      scatter,
      loopEdges: [],
      glow: (x, y, z, color, size = 1) => glows.push({ x, y, z, color, size }),
      onFrame: (update) => frameUpdates.push({ group, update }),
    };

    const fromZ = monthNumber ? startZ : 60,
      toZ = startZ - MONTH_LENGTH - (monthNumber === 11 ? 170 : 0);
    group.add(createGround(monthNumber, fromZ, toZ));
    if (settings.flooded) group.add(createWater(startZ));
    group.add(createMainRoad(monthNumber, settings, startZ, toZ));
    addLoopRoads(month, keepClear);
    addSigns(month, monthNumber);
    settings.build(month);
    PICTURE_SPOTS.forEach((spot, index) => addPictureFrame(month, monthNumber, spot, index));
    addGlows(group, glows);
    return group;
  };
}
