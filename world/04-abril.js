/* Abril: Palawan. The sea and limestone islands on the left, the beach on the right. */
{
  /* a tower of rock: grooves run down its sides, dark where the rain flows, and it is worn thin at the waterline */
  const limestoneTower = (seed, width, height, color) => {
    const tower = facetedBall(1, 9),
      { position } = tower.attributes;
    const grooveAt = (x, z) => {
      const angle = Math.atan2(z, x);
      return (
        noise(Math.cos(angle) * 5 + seed + 30, Math.sin(angle) * 5 + 30) * 0.65 +
        noise(Math.cos(angle) * 11 + seed + 60, Math.sin(angle) * 11 + 60) * 0.35
      );
    };
    for (let i = 0; i < position.count; i++) {
      const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)],
        ledges = noise(y * 7 + seed + 20, x * 1.5 + z + 20),
        bulge = 0.6 + grooveAt(x, z) * 0.5 + ledges * 0.24 - 0.18 * smoothstep(-0.36, -0.46, y),
        squared = 1 / Math.max(0.55, Math.hypot(x, z) ** 0.5); // steeper sides than a ball
      position.setXYZ(i, x * bulge * squared, y * (0.9 + 0.2 * noise(x * 3 + 20, z * 3 + seed + 20)), z * bulge * squared);
    }
    const rock = shape(smoothNormals(tower), color),
      colors = rock.attributes.color;
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i),
        z = position.getZ(i),
        stain = 0.5 + 0.75 * grooveAt(x, z);
      colors.setXYZ(i, colors.getX(i) * stain, colors.getY(i) * stain, colors.getZ(i) * stain * 0.97);
    }
    rock.scale(width, height, width);
    return smoothNormals(rock);
  };

  const limestoneIsland = (seed) => {
    const random = seededRandom(seed),
      leaves = createSheet(),
      parts = [],
      solidParts = [];
    for (let i = 0; i < 6; i++) {
      const height = 5 + random() * 9,
        x = (random() - 0.5) * 6,
        z = (random() - 0.5) * 6,
        width = 1.6 + random() * 1.5;
      const tower = limestoneTower(seed + i, width * 1.1, height * 0.7, i % 2 ? '#a9ada2' : '#bdbfb2');
      parts.push(tower.translate(x, height * 0.34, z));
      solidParts.push({ radius: width * 0.95, at: [x, z], top: height * 0.98 });
      for (let bush = 0; bush < 9; bush++) {
        const angle = random() * 6.28,
          up = 0.55 + random() * 0.5,
          out = width * 0.95 * Math.sqrt(Math.max(0.02, 1.05 - up)) * 1.2,
          center = [x + Math.cos(angle) * out, height * up, z + Math.sin(angle) * out];
        parts.push(shape(lumpyBall(0.8, bush + i, 1), '#2f6a38', center, [0, 0, 0], [1.1, 0.7, 1.1]));
        addLeaves(leaves, center, 0.95, 60, ['#3f8a46', '#5fa84c', '#2f7440'], 0.24, random);
      }
    }
    return makeSolid(mergeShapes([...parts, leaves.finish()]), solidParts);
  };

  const bangka = (color, sailColor) => {
    const hull = sphere(1, 24, 14);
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
        month.addCopies(limestoneIsland(kind * 7 + 3), MATERIALS.thin, islands);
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
        month.addSolid({ x: boat.position.x, y: -0.8, z, scale: boat.scale.x, parts: [{ radius: 0.9, top: 0.35 }] });
        floatOnWater(month, boat, i * 1.7, -0.8, isMoored ? 0.3 : month.between(0, 6));
      }
      addBirds(month, 9, -20, 15, 55, '#ffffff');
    },
  };
}
