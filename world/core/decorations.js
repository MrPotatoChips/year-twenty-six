/* Things several months share. Each takes the month being built (see month-builder.js) and adds something to it. */
const FIESTA_COLORS = ['#ef3f35', '#ffcf2e', '#2f8fd8', '#3fb56a', '#ffffff', '#f04a8c'];
const PAROL_COLORS = [
  ['#ff4a3f', '#ffe27a'],
  ['#3fc46a', '#fff0a8'],
  ['#ff8a2c', '#ffffff'],
  ['#f04aa0', '#ffe27a'],
  ['#3f9aff', '#ffffff'],
];
const isNightTime = (month) => month.settings.lightStrength < 2;

/* turns rows of [distance, side, scale, turn] into spots on the ground; without a turn they face the road */
const placeAll = (month, rows) =>
  rows.map(([distance, side, scale = 1.3, turn]) => ({
    ...month.groundAt(distance, side),
    scale,
    turn: turn ?? (side > 0 ? -1 : 1) * month.between(0.75, 1.25),
  }));

const addLines = (month, points, color) => {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  const lines = new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ color }));
  lines.frustumCulled = false;
  month.group.add(lines);
};

const HOMES = {
  kubo: { walls: () => PROPS.kubo(), windows: () => PROPS.kuboWindows() },
  yellowHouse: { walls: () => PROPS.house('#e9d2a4', '#8a5a3a'), windows: () => PROPS.houseWindows() },
  greenHouse: { walls: () => PROPS.house('#a9d2c4', '#7a4a34'), windows: () => PROPS.houseWindows() },
};
const addHomes = (month, spots, kind = 'kubo') => {
  month.addCopies(HOMES[kind].walls(), MATERIALS.solid, spots);
  month.addCopies(HOMES[kind].windows(), MATERIALS.glowing, spots, false, 0);
  if (isNightTime(month)) spots.forEach((spot) => month.glow(spot.x, spot.y + 2.3 * spot.scale, spot.z, '#ff9d3c', 3));
};

const addChurch = (month, distance, side, scale, turn) => {
  const spot = { ...month.groundAt(distance, side), scale, turn };
  spot.y -= 0.3;
  month.addCopies(PROPS.church(), MATERIALS.solid, [spot]);
  month.addCopies(PROPS.churchWindows(), MATERIALS.glowing, [spot], false, 0);
  if (isNightTime(month)) month.glow(spot.x, spot.y + 3, spot.z + 3, '#ffb04a', 3);
};

/* strings of fiesta flags across the road, every `step` */
const addBanderitas = (month, step, firstDistance = 5) => {
  const flagsByColor = FIESTA_COLORS.map(() => []),
    poles = [],
    string = [];
  for (let distance = firstDistance, row = 0; distance < MONTH_LENGTH; distance += step, row++) {
    const z = month.startZ - distance,
      x = roadX(z),
      y = roadY(z) + 5.2;
    for (const side of [-1, 1]) poles.push({ x: x + side * 4.4, y: roadY(z) - 0.4, z, scale: 1, turn: 0 });
    let previous = null;
    for (let i = 0; i <= 18; i++) {
      const across = i / 18,
        point = [x - 4.4 + across * 8.8, y - Math.sin(across * Math.PI) * 0.95, z - (row % 2 ? across : 1 - across) * 1.2 + 0.6];
      if (previous) string.push(...previous, ...point);
      previous = point;
      if (i && i < 18) flagsByColor[(i + row) % 6].push({ x: point[0], y: point[1], z: point[2], scale: 1.05, turn: 0 });
    }
  }
  flagsByColor.forEach((spots, i) => month.addCopies(PROPS.pennant(FIESTA_COLORS[i]), MATERIALS.grass, spots, false, 0));
  month.addCopies(PROPS.bambooPole(5.7), MATERIALS.solid, poles);
  addLines(month, string, '#efe6d0');
};

const addParols = (month, spots) =>
  PAROL_COLORS.forEach((colors, i) => {
    const sameColor = spots.filter((_, j) => j % 5 === i);
    month.addCopies(PROPS.parol(...colors), MATERIALS.glowing, sameColor, false, 0);
    sameColor.forEach((spot) => month.glow(spot.x, spot.y, spot.z, colors[0], 3));
  });

const addCoconutPalms = (month, count, { near = 11, far = 65 } = {}) =>
  month.addCopies(PROPS.coconutPalm(), MATERIALS.tree, month.scatter(count, near, far, 0.85, 1.45, { spacing: 3.4 }));
const addBananaPlants = (month, count, near = 9, far = 40) =>
  month.addCopies(PROPS.bananaPlant(), MATERIALS.tree, month.scatter(count, near, far, 0.8, 1.4, { spacing: 2.6 }));
const addGrass = (month, count = 900, colors = ['#6fb448', '#93c95c']) =>
  month.addCopies(PROPS.grassTuft(...colors), MATERIALS.grass, month.scatter(count, 3.4, 36, 0.6, 1.4), false);
const addFlowers = (month, colors, count, near, far, minScale, maxScale, options) =>
  colors.forEach((color) =>
    month.addCopies(PROPS.flower(color), MATERIALS.grass, month.scatter(count, near, far, minScale, maxScale, options), false),
  );
/* the same plant all along the edges of the looping side roads */
const plantLoopEdges = (month, plant) => month.addCopies(plant, MATERIALS.grass, month.loopEdges, false);

/* a flock flying in a V, circling slowly */
const addBirds = (month, count, x, y, distance, color = '#2c3440') => {
  const wingShape = new THREE.BufferGeometry();
  wingShape.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.25, 1, 0, 0.1, 0, 0, 0.25], 3));
  wingShape.computeVertexNormals();
  const flock = new THREE.Group(),
    material = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }),
    birds = [];
  for (let i = 0; i < count; i++) {
    const bird = new THREE.Group(),
      rightWing = new THREE.Mesh(wingShape, material),
      leftWing = new THREE.Mesh(wingShape, material),
      rank = Math.ceil(i / 2);
    leftWing.scale.x = -1;
    bird.add(rightWing, leftWing);
    bird.position.set((i % 2 ? 1 : -1) * rank * 1.7, month.between(-0.4, 0.4), rank * 1.5);
    flock.add(bird);
    birds.push({ rightWing, leftWing });
  }
  month.group.add(flock);
  month.onFrame((time) => {
    flock.position.set(
      x + Math.sin(time * 0.05) * 24,
      y + Math.sin(time * 0.3),
      month.startZ - distance - Math.cos(time * 0.05) * 20,
    );
    flock.rotation.y = Math.sin(time * 0.05) * 0.7;
    birds.forEach(({ rightWing, leftWing }, i) => {
      const flap = Math.sin(time * 6 + i) * 0.55;
      rightWing.rotation.z = flap;
      leftWing.rotation.z = -flap;
    });
  });
};
