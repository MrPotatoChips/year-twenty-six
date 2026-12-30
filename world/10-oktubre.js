/* Oktubre: MassKara sa Bacolod. Smiling masks, banderitas and fields of sugar cane at sunset. */
{
  const smilingMask = (faceColor, seed) => {
    const featherColors = ['#ff3f9a', '#ffd23c', '#3fa0ff', '#4fd07a', '#ff7a2c', '#b45ae0'],
      parts = [shape(sphere(1, 32, 24), faceColor, [0, 0, 0], [0, 0, 0], [0.95, 1.2, 0.4])];
    for (let i = 0; i < 15; i++) {
      const angle = (i / 14) * Math.PI;
      parts.push(
        shape(
          sphere(0.3, 12, 10),
          featherColors[(i + seed) % 6],
          [Math.cos(angle) * 1.3, 0.25 + Math.sin(angle) * 1.55, -0.1],
          [0, 0, angle - Math.PI / 2],
          [0.6, 2.2, 0.3],
        ),
        shape(sphere(0.11, 10, 8), '#ffffff', [Math.cos(angle) * 1.68, 0.3 + Math.sin(angle) * 1.98, 0]),
      );
    }
    for (const side of [-1, 1])
      parts.push(
        shape(new THREE.TorusGeometry(0.2, 0.055, 8, 20, Math.PI), '#2a1a3a', [side * 0.38, 0.16, 0.41]),
        shape(sphere(0.17, 12, 8), '#ff6a8a', [side * 0.56, -0.22, 0.29], [0, 0, 0], [1, 0.8, 0.4]),
        shape(cone(0.12, 0.5, 4), featherColors[(seed + 2) % 6], [side * 0.46, 0.56, 0.32], [0, 0, -side * 1.25], [1, 1, 0.4]),
      );
    parts.push(
      shape(new THREE.TorusGeometry(0.42, 0.1, 10, 24, Math.PI), '#d8203a', [0, -0.3, 0.36], [0.1, 0, Math.PI]),
      shape(new THREE.CircleGeometry(0.36, 14, Math.PI, Math.PI), '#ffffff', [0, -0.3, 0.42]),
      shape(facetedBall(0.13), '#ffb01f', [0, 0.85, 0.3]),
    );
    return paintLight(mergeShapes(parts));
  };

  const sugarCane = () => {
    const leaves = createSheet(),
      stalks = [];
    for (let i = 0; i < 4; i++) {
      const x = Math.cos(i * 1.6) * 0.22,
        z = Math.sin(i * 1.6) * 0.22,
        height = 2.1 + i * 0.22;
      stalks.push(shape(cylinder(0.045, 0.06, height, 6), i % 2 ? '#a8903c' : '#93a648', [x, height / 2, z]));
      for (let leaf = 0; leaf < 5; leaf++)
        addBlade(leaves, [x, height * (0.62 + leaf * 0.095), z], {
          angle: i + leaf * 2.4,
          lean: 0.75,
          rise: 0.95,
          droop: 0.85,
          width: 0.1,
          color: leaf % 2 ? '#7cb84a' : '#97c858',
          steps: 4,
        });
    }
    return mergeShapes([...stalks, leaves.finish()]);
  };

  const FACE_COLORS = ['#fff3e2', '#ffd94f', '#ffc4d6'];

  function addRoadsideMasks(month) {
    const masks = [],
      poles = [];
    for (let distance = 13, i = 0; distance < MONTH_LENGTH; distance += 12.5, i++) {
      const side = i % 2 ? 1 : -1,
        spot = month.groundAt(distance + 3, side * 5.6);
      masks.push({ x: spot.x, y: spot.y + 3.7, z: spot.z, scale: 1.15, turn: -side * 0.5 });
      poles.push({ ...spot, y: spot.y - 0.3, z: spot.z - 0.4, scale: 1, turn: 0 });
      month.glow(spot.x, spot.y + 3.7, spot.z - 0.4, FIESTA_COLORS[[5, 1, 2][i % 3]], 3);
    }
    FACE_COLORS.forEach((color, i) =>
      month.addCopies(
        smilingMask(color, i * 2),
        MATERIALS.glowing,
        masks.filter((_, j) => j % 3 === i),
        false,
        0,
      ),
    );
    month.addCopies(PROPS.bambooPole(3.4), MATERIALS.solid, poles);
  }

  /* four giant masks that turn and sway */
  function addGiantMasks(month) {
    [
      { distance: 20, side: -17, face: 0 },
      { distance: 52, side: 18, face: 1 },
      { distance: 84, side: -18, face: 2 },
      { distance: 112, side: 17, face: 0 },
    ].forEach(({ distance, side, face }, i) => {
      const spot = month.groundAt(distance, side),
        mask = new THREE.Mesh(smilingMask(FACE_COLORS[face], i + 1), MATERIALS.glowing);
      mask.position.set(spot.x, spot.y + 6.5, spot.z);
      mask.scale.setScalar(3.4);
      month.group.add(mask);
      month.addCopies(
        PROPS.bambooPole(6),
        MATERIALS.solid,
        [-1, 1].map((offset) => ({ ...spot, x: spot.x + offset, z: spot.z - 1, scale: 1 })),
      );
      month.onFrame((time) => {
        mask.rotation.set(0, (side > 0 ? -0.6 : 0.6) + Math.sin(time * 0.6 + i) * 0.18, Math.sin(time * 0.8 + i) * 0.07);
        mask.position.y = spot.y + 6.5 + Math.sin(time + i) * 0.25;
      });
      month.glow(spot.x, spot.y + 7, spot.z - 1.5, '#ff4fa8', 3);
    });
  }

  WORLD_MONTHS[9] = {
    name: 'Oktubre',
    place: 'MassKara sa Bacolod',
    busSign: 'BACOLOD', // on the jeeps, tricycles and buses

    // sky
    skyTop: '#24175a',
    skyMiddle: '#8a3f9a',
    horizon: '#ff9a78',
    sunColor: '#ffc48a',
    sunHeight: 0.05,
    stars: 0.5,
    mayon: 0,
    clouds: 0.5,
    ridges: 0.07,

    // light
    lightColor: '#ffc0c0',
    lightStrength: 1.9,
    ambientColor: '#b090dc',
    ambientStrength: 1.9,
    fogDistance: 145,

    // land and road (dips are the ground beside the road; negative holds water)
    groundColor: '#6f9a48',
    patchColor: '#8a8a50',
    road: 'cobble',
    roadHills: 0.6,
    landHeight: 2,
    dipLeft: 0,
    dipRight: 0,
    terraces: 0,

    // what floats or falls in the air (stretch: 1 dust, 1.9 petals, 30 rain; blink: 1 fireflies)
    particleColor: '#ff5fb0',
    particleSize: 0.19,
    particleAmount: 0.6,
    particleStretch: 1.9,
    particleBlink: 0,
    wind: [0.4, -1.2, 0.2],

    build(month) {
      addBanderitas(month, 14, 9);
      addRoadsideMasks(month);
      addGiantMasks(month);

      month.addCopies(sugarCane(), MATERIALS.grass, month.scatter(1300, 11, 48, 0.9, 1.4, { curve: 1.1 }), false);
      addHomes(
        month,
        placeAll(month, [
          [34, 13.5, 1.25],
          [70, -13.5, 1.25],
          [99, 14, 1.25],
        ]),
        'yellowHouse',
      );
      addHomes(
        month,
        placeAll(month, [
          [40, -13, 1.25],
          [64, 14, 1.25],
          [120, -13, 1.25],
        ]),
        'greenHouse',
      );
      addGrass(month, 500);

      const bulbs = month.loopEdges.filter((_, i) => i % 2 === 0);
      bulbs.forEach((spot, i) => month.glow(spot.x, spot.y + 0.3, spot.z, FIESTA_COLORS[i % 6], 1));
      FIESTA_COLORS.forEach((color, i) => {
        const sameColor = bulbs.filter((_, j) => j % 6 === i).map((spot) => ({ ...spot, y: spot.y + 0.25 }));
        month.addCopies(shape(facetedBall(0.1, 0), color), MATERIALS.glowing, sameColor, false, 0);
      });
    },
  };
}
