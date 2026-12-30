/* Hulyo: maulang gabi sa Maynila. Tall buildings, sari-sari stores, parked jeepneys and tangled wires. */
{
  const building = (width, height, depth, color) =>
    mergeShapes([
      shape(box(width, height, depth), color, [0, height / 2, 0]),
      shape(box(width + 0.3, 0.3, depth + 0.3), '#6f7282', [0, height, 0]),
      // a ledge under every row of windows, and pillars at the corners
      ...Array.from({ length: Math.floor((height - 1) / 1.5) }, (_, i) =>
        shape(box(width + 0.16, 0.1, depth + 0.16), darker(color, 0.75), [0, 1.1 + i * 1.5, 0]),
      ),
      ...[-1, 1].flatMap((x) =>
        [-1, 1].map((z) => shape(box(0.4, height, 0.4), darker(color, 1.15), [(x * width) / 2, height / 2, (z * depth) / 2])),
      ),
      shape(cylinder(0.7, 0.7, 1.2, 8), '#8f94a4', [width * 0.2, height + 0.8, 0]),
    ]);

  const buildingWindows = (width, height, depth, seed) => {
    const parts = [],
      random = seededRandom(seed);
    for (let y = 1.6; y < height - 0.8; y += 1.5)
      for (let x = -width / 2 + 0.8; x < width / 2 - 0.3; x += 1.25)
        for (const side of [1, -1])
          if (random() < 0.5)
            parts.push(shape(box(0.65, 0.8, 0.05), random() < 0.8 ? '#ffd98a' : '#a8dcff', [x, y, side * (depth / 2 + 0.02)]));
    for (let y = 1.6; y < height - 0.8; y += 1.5)
      for (let z = -depth / 2 + 0.8; z < depth / 2 - 0.3; z += 1.25)
        for (const side of [1, -1])
          if (random() < 0.5) parts.push(shape(box(0.05, 0.8, 0.65), '#ffd98a', [side * (width / 2 + 0.02), y, z]));
    return mergeShapes(parts);
  };

  const sariSariStore = (signColor) =>
    mergeShapes([
      shape(box(3.6, 2.3, 2.2), '#5fb0a8', [0, 1.15, 0]),
      shape(box(4.2, 0.1, 3.3), '#b8543c', [0, 2.5, 0.35], [0.14, 0, 0]),
      shape(box(3.7, 0.12, 0.5), '#c99a5c', [0, 1, 1.25]),
      shape(box(2.7, 0.55, 0.08), signColor, [0, 2.95, 1.2]),
      ...Array.from(
        {
          length: 24,
        },
        (_, i) =>
          shape(box(0.2, 0.3, 0.06), ['#ef3f35', '#ffcf3f', '#3f8fd0', '#4fb56a', '#ff8a3c', '#ffffff'][(i * 5) % 6], [
            -1.5 + (i % 12) * 0.27,
            i < 12 ? 2 : 1.35,
            1.2,
          ]),
      ),
    ]);

  const storeWindow = () => shape(box(3.2, 1, 0.06), '#ffdc92', [0, 1.65, 1.11]);

  const headlights = () => mergeShapes([-0.62, 0.62].map((x) => shape(facetedBall(0.17), '#fff0b8', [x, 1.28, 2.98])));

  const electricPost = () =>
    mergeShapes([
      shape(cylinder(0.1, 0.14, 7, 7), '#8d8f94', [0, 3.5, 0]),
      shape(box(2, 0.1, 0.1), '#6b6d74', [0, 6.5, 0]),
      shape(box(1.5, 0.1, 0.1), '#6b6d74', [0, 6, 0]),
      shape(cylinder(0.25, 0.25, 0.7, 8), '#a5a9b0', [0.4, 5.4, 0]),
    ]);

  function addBuildings(month) {
    const buildings = [
      { size: [8, 13, 8], color: '#8a90a8' },
      { size: [10, 19, 9], color: '#a08f94' },
      { size: [7, 25, 8], color: '#7a8a98' },
      { size: [12, 15, 9], color: '#9a9aa8' },
      { size: [9, 32, 9], color: '#8f8078' },
    ];
    buildings.forEach(({ size, color }, kind) => {
      const spots = [];
      for (let block = 0; block < 6; block++)
        for (const side of [-1, 1]) {
          const distance = 6 + block * 24 + kind * 4.6 + (side > 0 ? 8 : 0),
            fromRoad = 26 + ((kind * 7 + block * 5) % 23);
          if (distance < MONTH_LENGTH) spots.push({ ...month.groundAt(distance, side * fromRoad), scale: 1, turn: 0 });
        }
      month.addCopies(
        makeSolid(building(...size, color), [{ half: [size[0] / 2, size[2] / 2], top: size[1] + 0.15 }]),
        MATERIALS.solid,
        spots,
      );
      month.addCopies(buildingWindows(...size, kind + 5), MATERIALS.glowing, spots, false, 0);
    });
  }

  function addStores(month) {
    ['#ef3f35', '#2f7fd8', '#ff8a2c'].forEach((signColor, i) => {
      const spots = placeAll(month, [
        [14, -10, 1.25],
        [36, 11, 1.25],
        [62, -11, 1.25],
        [66, 11, 1.25],
        [90, 11.5, 1.25],
        [110, -11, 1.25],
      ])
        .filter((_, j) => j % 3 === i)
        .map((spot) => ({ ...spot, turn: spot.x > roadX(spot.z) ? -1.1 : 1.1 }));
      month.addCopies(makeSolid(sariSariStore(signColor), [{ half: [1.85, 1.3], top: 2.55 }]), MATERIALS.solid, spots);
      month.addCopies(storeWindow(), MATERIALS.glowing, spots, false, 0);
      spots.forEach((spot) => month.glow(spot.x, spot.y + 2, spot.z, '#ff9d3c', 3));
    });
  }

  function addParkedJeeps(month) {
    ['#d8363a', '#2f7fc8', '#3fa05a', '#f0a02c'].forEach((color, i) => {
      const spots = placeAll(month, [
        [21, 6.2, 1.05, 0.06],
        [46, -9, 1.05, 3.1],
        [58, 6.4, 1.05, 0],
        [83, -6.4, 1.05, 3.2],
        [84, 6.5, 1.05, 0.05],
        [120, 6.3, 1.05, 0],
        [122, -6.4, 1.05, 3.1],
        [38, 15, 1.05, 0.2],
      ]).filter((_, j) => j % 4 === i);
      month.addCopies(PROPS.jeep(color), MATERIALS.painted, spots);
      month.addCopies(headlights(), MATERIALS.glowing, spots, false, 0);
      spots.forEach(({ x, y, z, turn }) => {
        for (const lamp of [-0.65, 0.65])
          month.glow(x + Math.cos(turn) * lamp + Math.sin(turn) * 3.2, y + 1.35, z + Math.cos(turn) * 3.2, '#ffe0a0', 1.5);
      });
    });
  }

  function addElectricWires(month) {
    const posts = [],
      wires = [];
    for (let distance = 4; distance < MONTH_LENGTH + 8; distance += 16)
      for (const side of [-1, 1]) {
        const z = month.startZ - distance;
        posts.push({ x: roadX(z) + side * 5.2, y: roadY(z) - 0.2, z, turn: 0 });
      }
    month.addCopies(
      makeSolid(electricPost(), [{ radius: 0.14, top: 7 }]),
      MATERIALS.solid,
      posts.filter((post) => post.z > month.startZ - MONTH_LENGTH),
    );
    posts.slice(0, -2).forEach((post, i) => {
      const next = posts[i + 2]; // the next one on the same side
      for (const offset of [-0.9, -0.4, 0.4, 0.9])
        for (let step = 0; step < 6; step++)
          for (const along of [step / 6, (step + 1) / 6]) {
            wires.push(
              lerp(post.x, next.x, along) + offset,
              post.y + 6.5 - Math.sin(along * Math.PI) * (0.7 + offset * 0.3),
              lerp(post.z, next.z, along),
            );
          }
    });
    addLines(month, wires, '#1c1e2a');
    posts.forEach((post) => month.glow(post.x, post.y + 5.6, post.z, '#ffd08a', 3));
  }

  WORLD_MONTHS[6] = {
    name: 'Hulyo',
    place: 'Maulang gabi sa Maynila',
    busSign: 'QUIAPO', // on the jeeps, tricycles and buses

    // sky
    skyTop: '#18213f',
    skyMiddle: '#3d4a78',
    horizon: '#8a7a98',
    sunColor: '#ffc79a',
    sunHeight: 0.05,
    stars: 0,
    mayon: 0,
    clouds: 0.7,
    ridges: 0,

    // light
    lightColor: '#c8c4e8',
    lightStrength: 1.3,
    ambientColor: '#8a90c0',
    ambientStrength: 2.1,
    darkness: 0.6,
    fogDistance: 125,

    // land and road (dips are the ground beside the road; negative holds water)
    groundColor: '#6d7078',
    patchColor: '#5c6b5c',
    road: 'asphalt',
    roadHills: 0,
    landHeight: 0.5,
    dipLeft: 0,
    dipRight: 0,
    terraces: 0,

    // what floats or falls in the air (stretch: 1 dust, 1.9 petals, 30 rain; blink: 1 fireflies)
    particleColor: '#cfe0ff',
    particleSize: 0.8,
    particleAmount: 0.95,
    particleStretch: 30,
    particleBlink: 0,
    wind: [1.2, -19, 0],

    build(month) {
      addBuildings(month);
      addStores(month);
      addParkedJeeps(month);
      addElectricWires(month);
      month.loopEdges
        .filter((_, i) => i % 3 === 0)
        .forEach((spot, i) => month.glow(spot.x, spot.y + 0.4, spot.z, i % 2 ? '#ffd27a' : '#ff6a5a', 1));
      addCoconutPalms(month, 14, { near: 13, far: 24 });
    },
  };
}
