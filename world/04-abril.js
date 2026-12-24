/* Abril: Palawan. The sea and limestone islands on the left, the beach on the right. */
{
  const limestoneIsland = (seed) => {
    const random = seededRandom(seed),
      parts = [];
    for (let i = 0; i < 6; i++) {
      const height = 5 + random() * 9,
        x = (random() - 0.5) * 6,
        z = (random() - 0.5) * 6,
        width = 1.6 + random() * 1.5;
      parts.push(
        shape(
          lumpyBall(1, i + seed, 2),
          i % 2 ? '#8f988f' : '#a3aaa0',
          [x, height * 0.34, z],
          [0, random() * 6, 0],
          [width, height * 0.7, width],
        ),
      );
      for (let bush = 0; bush < 5; bush++)
        parts.push(
          shape(
            lumpyBall(0.95, bush + i, 1),
            ['#3f8a46', '#5fa84c', '#2f7440'][bush % 3],
            [x + (random() - 0.5) * width * 1.3, height * (0.66 + random() * 0.36), z + (random() - 0.5) * width * 1.3],
            [0, 0, 0],
            [1, 0.6, 1],
          ),
        );
    }
    return mergeShapes(parts);
  };

  const bangka = (color, sailColor) => {
    const hull = sphere(1, 12, 6);
    hull.scale(0.5, 0.4, 3);
    const positions = hull.attributes.position;
    for (let i = 0; i < positions.count; i++)
      positions.setY(i, Math.min(positions.getY(i), 0.06) + Math.abs(positions.getZ(i) / 3) ** 3 * 0.55);
    hull.computeVertexNormals();
    const parts = [shape(hull, '#ffffff', [0, 0.2, 0]), shape(box(1.02, 0.1, 3.6), color, [0, 0.3, 0])];
    for (const x of [-1.9, 1.9]) parts.push(shape(cylinder(0.06, 0.06, 4.4, 5), '#e9d2a0', [x, 0.02, 0], [Math.PI / 2, 0, 0]));
    for (const z of [-1.1, 1.1])
      parts.push(
        stick([-1.9, 0.05, z], [0, 0.55, z], 0.04, 0.04, '#e9d2a0'),
        stick([0, 0.55, z], [1.9, 0.05, z], 0.04, 0.04, '#e9d2a0'),
      );
    if (sailColor) {
      const sail = new THREE.BufferGeometry();
      sail.setAttribute(
        'position',
        new THREE.Float32BufferAttribute([0, 0.8, 0.1, 0, 5, 0.05, 0, 0.8, 2.3, 0, 0.8, -0.1, 0, 0.8, -1.9, 0, 4.4, 0], 3),
      );
      sail.computeVertexNormals();
      parts.push(shape(cylinder(0.05, 0.07, 5, 5), '#6b4a30', [0, 2.6, 0]), shape(sail, sailColor));
    } else
      parts.push(
        shape(box(1.3, 0.08, 2.2), color, [0, 1.5, 0]),
        ...[
          [-0.45, -0.9],
          [0.45, -0.9],
          [-0.45, 0.9],
          [0.45, 0.9],
        ].map(([x, z]) => shape(cylinder(0.03, 0.03, 1.2, 4), '#8a6038', [x, 0.9, z])),
      );
    return mergeShapes(parts);
  };

  /* rocks and turns a boat gently on the waves */
  const floatOnWater = (month, boat, phase, y, turn) =>
    month.onFrame((time) => {
      boat.position.y = y + Math.sin(time * 0.9 + phase) * 0.09;
      boat.rotation.set(
        Math.sin(time + phase) * 0.04,
        turn + Math.sin(time * 0.1 + phase) * 0.25,
        Math.sin(time * 0.8 + phase) * 0.05,
      );
    });

  WORLD_MONTHS[3] = {
    name: 'Abril',
    place: 'Mga isla at bangka sa Palawan',
    busSign: 'EL NIDO', // on the jeeps, tricycles and buses

    // sky
    skyTop: '#1678c8',
    skyMiddle: '#66c3ea',
    horizon: '#d6f4f0',
    sunColor: '#fffbe6',
    sunHeight: 0.34,
    stars: 0,
    mayon: 0,
    clouds: 0.7,
    ridges: 0,

    // light
    lightColor: '#fff6e0',
    lightStrength: 2.6,
    ambientColor: '#c4ecf4',
    ambientStrength: 1.6,
    fogDistance: 175,

    // land and road (dips are the ground beside the road; negative holds water)
    groundColor: '#f8e8bd',
    patchColor: '#efd8a2',
    road: 'plank',
    roadHills: 0,
    landHeight: 1.8,
    dipLeft: -3,
    dipRight: 0.3,
    terraces: 0,
    flooded: true,

    // what floats or falls in the air (stretch: 1 dust, 1.9 petals, 30 rain; blink: 1 fireflies)
    particleColor: '#ffffff',
    particleSize: 0.07,
    particleAmount: 0.1,
    particleStretch: 1,
    particleBlink: 0,
    wind: [1, 0.1, 0],

    build(month) {
      for (let kind = 0; kind < 4; kind++) {
        const islands = Array.from({ length: 5 }, (_, i) => {
          const z = month.startZ - 4 - (i * 4 + kind) * 6.3;
          return { x: roadX(z) - month.between(30, 88), y: -1.2, z, scale: month.between(0.9, 1.9) };
        });
        month.addCopies(limestoneIsland(kind * 7 + 3), MATERIALS.solid, islands);
      }

      const palms = [
        ...month.scatter(46, 8.5, 48, 0.85, 1.4, { onlySide: 1, spacing: 3 }),
        ...month.scatter(5, 4.4, 5.4, 0.8, 1, { onlySide: -1, lowest: -2 }),
      ];
      month.addCopies(PROPS.coconutPalm(), MATERIALS.tree, palms);
      addHomes(
        month,
        placeAll(month, [
          [24, 16],
          [57, 18],
          [92, 16],
          [118, 20],
        ]),
      );
      const rocks = month
        .scatter(20, 5, 26, 0.4, 1.4, { onlySide: -1, lowest: -5 })
        .map((spot) => ({ ...spot, y: Math.max(spot.y, -1.4) }));
      month.addCopies(PROPS.rock('#a5a698'), MATERIALS.solid, rocks);
      month.addCopies(
        PROPS.grassTuft('#8fae56', '#b5c468'),
        MATERIALS.grass,
        month.scatter(320, 4, 40, 0.8, 1.6, { onlySide: 1 }),
        false,
      );
      plantLoopEdges(month, PROPS.flower('#ff5f7a'));

      /* a rope on bamboo posts along the water */
      const posts = [],
        rope = [];
      for (let distance = 3; distance < MONTH_LENGTH; distance += 4) {
        const z = month.startZ - distance;
        posts.push({ x: roadX(z) - 3, y: roadY(z) - 1.6, z, turn: 0 });
      }
      posts.slice(0, -1).forEach((post, i) => {
        const next = posts[i + 1],
          sag = [(post.x + next.x) / 2, post.y + 2.15, (post.z + next.z) / 2];
        rope.push(post.x, post.y + 2.5, post.z, ...sag, ...sag, next.x, next.y + 2.5, next.z);
      });
      month.addCopies(PROPS.bambooPole(2.8), MATERIALS.solid, posts);
      addLines(month, rope, '#f4e6c0');

      const boatShapes = [
        bangka('#ff6a3c'),
        bangka('#2f8fd8'),
        bangka('#3fae6a'),
        bangka('#2f6fd0', '#3f7fe0'),
        bangka('#ffcf3f', '#ffffff'),
      ];
      for (let i = 0; i < 13; i++) {
        const boat = new THREE.Mesh(boatShapes[i % 5], MATERIALS.thin),
          z = month.startZ - 6 - i * 9.6,
          isMoored = i % 3 === 0;
        boat.position.set(roadX(z) - (isMoored ? 10.5 : month.between(17, 40)), -0.8, z);
        boat.scale.setScalar(month.between(1, 1.35));
        month.group.add(boat);
        floatOnWater(month, boat, i * 1.7, -0.8, isMoored ? 0.3 : month.between(0, 6));
      }
      addBirds(month, 9, -20, 15, 55, '#ffffff');
    },
  };
}
