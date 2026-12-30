/* The models that drive past. The front of each one points toward +z.
   ride: where you sit, up on the roof. solidParts: see solids.js. wheels: [x, z, radius]. Lamps: [x, y, z]. body(color) builds everything that does not turn. */
const rider = (x, y, z, shirtColor) => [
  shape(new THREE.CapsuleGeometry(0.17, 0.26, 6, 12), shirtColor, [x, y + 0.26, z], [0, 0, 0], [1.25, 1, 0.9]),
  shape(sphere(0.16, 14, 10), '#a9714b', [x, y + 0.74, z]),
  shape(sphere(0.175, 14, 10), '#1f1a1c', [x, y + 0.8, z - 0.03], [0, 0, 0], [1, 0.8, 1]),
];

const wheel = (radius, width = 0.28) =>
  mergeShapes([
    shape(cylinder(radius, radius, width, 28), '#22242c', [0, 0, 0], [0, 0, Math.PI / 2]),
    shape(cylinder(radius * 0.55, radius * 0.55, width + 0.04, 20), '#c9d0d6', [0, 0, 0], [0, 0, Math.PI / 2]),
    ...[0, 1, 2].map((i) =>
      shape(softBox(width + 0.08, radius * 0.98, radius * 0.16), '#5b626c', [0, 0, 0], [(i * Math.PI) / 3, 0, 0]),
    ),
  ]);

/* a car body cut from its outline seen from the side: points are [along, height], with room for the wheels */
const carSide = (width, color, outline, wheelPlaces = []) => {
  const side = new THREE.Shape();
  outline.forEach(([along, height], i) => (i ? side.lineTo(along, height) : side.moveTo(along, height)));
  for (const along of [...wheelPlaces].sort((a, b) => b - a)) {
    side.lineTo(along + 0.44, 0.42);
    side.absarc(along, 0.42, 0.44, 0, Math.PI, false);
  }
  side.closePath();
  const geometry = new THREE.ExtrudeGeometry(side, {
    depth: width - 0.12,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 3,
    curveSegments: 14,
  });
  geometry.translate(0, 0, -(width - 0.12) / 2).rotateY(-Math.PI / 2);
  return shape(geometry, color);
};

const fourWheels = (halfWidth, frontZ, backZ, radius) => [
  [-halfWidth, frontZ, radius],
  [halfWidth, frontZ, radius],
  [-halfWidth, backZ, radius],
  [halfWidth, backZ, radius],
];
const lampPair = (x, y, z) => [
  [-x, y, z],
  [x, y, z],
];

const VEHICLES = {
  jeep: {
    ride: { name: 'jeep', seat: [0, 2.75, 0.9], halfLength: 3 },
    solidParts: JEEP_PARTS,
    colors: ['#d8363a', '#2f7fc8', '#3fa05a'],
    wheels: fourWheels(0.95, 1.9, -1.6, 0.44),
    headlights: lampPair(0.62, 1.28, 2.98),
    tailLights: lampPair(0.85, 1.05, -2.66),
    sign: { width: 1.5, height: 0.36, y: 2.93, frontZ: 1.79, backZ: -2.56 },
    body: (color) =>
      mergeShapes([
        PROPS.jeep(color, false),
        shape(softBox(1, 1.5, 0.06), '#1a2036', [0, 1.65, -2.61]),
        shape(softBox(1.1, 0.1, 0.4), '#c9d0d6', [0, 0.62, -2.75]),
        shape(softBox(1.7, 0.42, 0.1), '#fff3d0', [0, 2.93, -2.48]),
        shape(softBox(0.5, 0.22, 0.5), '#eef1f4', [0, 1.68, 2.3]),
        stick([0, 1.7, 2.8], [0, 2, 2.95], 0.05, 0.02, '#ffd23c'),
        ...rider(-0.45, 1.75, 1.25, '#ffd23c'),
        ...[-1, 1].map((side) => shape(softBox(0.05, 0.1, 4), color, [side * 1.08, 2.76, -0.3])),
      ]),
  },
  tricycle: {
    ride: { name: 'tricycle', seat: [0.1, 2.3, 0.3], halfLength: 1.3 },
    solidParts: [{ half: [1.05, 1.15], top: 2.3 }],
    colors: ['#2f8fd8', '#ef3f35', '#3fb56a'],
    wheels: [
      [-0.6, 1.15, 0.36],
      [-0.6, -0.75, 0.36],
      [0.95, -0.25, 0.36],
    ],
    headlights: [[-0.6, 1.1, 1.05]],
    tailLights: [
      [-0.6, 0.8, -1.12],
      [0.85, 0.8, -1.12],
    ],
    sign: { width: 1.05, x: 0.02, height: 0.3, y: 2.42, frontZ: 0.98, backZ: -1.02 },
    body: (color) =>
      mergeShapes([
        shape(softBox(1.2, 0.85, 1.7), color, [0.35, 0.85, -0.05]),
        shape(softBox(1.22, 0.12, 1.72), '#ffd23c', [0.35, 1.05, -0.05]),
        shape(softBox(1.23, 0.06, 1.73), '#ffffff', [0.35, 0.8, -0.05]),
        shape(softBox(1.9, 0.1, 2.1), color, [0.02, 2.24, 0]),
        shape(softBox(1.94, 0.06, 2.14), '#eef1f4', [0.02, 2.17, 0]),
        ...[
          [-0.2, 0.75],
          [0.92, 0.75],
          [-0.2, -0.85],
          [0.92, -0.85],
        ].map(([x, z]) => shape(softBox(0.06, 0.98, 0.06), '#dfe4ea', [x, 1.7, z])),
        shape(softBox(1.05, 0.6, 0.04), '#9fc4d8', [0.36, 1.6, 0.8]),
        ...rider(0.38, 1.15, -0.35, '#f04a8c'),
        shape(softBox(0.26, 0.3, 0.75), color, [-0.6, 0.98, 0.4]),
        shape(softBox(0.3, 0.12, 0.8), '#22242c', [-0.6, 0.98, -0.35]),
        shape(softBox(0.3, 0.35, 0.5), '#6b727c', [-0.6, 0.55, 0.15]),
        shape(softBox(0.12, 0.1, 1.7), '#4a505a', [-0.6, 0.42, 0.1]),
        stick([-0.6, 0.36, 1.15], [-0.6, 1.3, 0.8], 0.06, 0.05, '#dfe4ea'),
        stick([-0.95, 1.32, 0.72], [-0.25, 1.32, 0.72], 0.035, 0.035, '#22242c'),
        stick([-0.42, 0.4, -0.2], [-0.42, 0.45, -1.1], 0.06, 0.07, '#c9d0d6'),
        shape(softBox(0.14, 0.06, 0.7), color, [-0.6, 0.76, 1.15]),
        shape(softBox(0.14, 0.06, 0.6), color, [-0.6, 0.76, -0.8]),
        ...rider(-0.6, 1.04, -0.25, '#ffffff'),
        stick([-0.8, 1.5, -0.2], [-0.9, 1.32, 0.7], 0.06, 0.05, '#a9714b'),
        stick([-0.4, 1.5, -0.2], [-0.3, 1.32, 0.7], 0.06, 0.05, '#a9714b'),
      ]),
  },
  bus: {
    ride: { name: 'bus', seat: [0, 3.2, 2.6], halfLength: 3.8 },
    solidParts: [{ half: [1.1, 3.75], top: 3.2 }],
    colors: ['#e8b21f', '#2f7fc8', '#d8363a'],
    wheels: fourWheels(0.95, 2.4, -2.1, 0.5),
    headlights: lampPair(0.78, 0.95, 3.72),
    tailLights: lampPair(0.85, 1.05, -3.7),
    sign: { width: 1.7, height: 0.36, y: 2.86, frontZ: 3.72, backZ: -3.72 },
    body: (color) =>
      mergeShapes([
        shape(softBox(2.1, 1.25, 7.3), color, [0, 1.12, 0]),
        shape(softBox(2.06, 0.95, 7.2), '#26304a', [0, 2.15, 0]),
        shape(softBox(2.1, 0.5, 7.3), '#f4f5f2', [0, 2.85, 0]),
        shape(softBox(1.7, 0.16, 4.6), '#d5dade', [0, 3.15, -0.4]),
        shape(softBox(2.13, 0.16, 7.32), '#ffffff', [0, 1.32, 0]),
        shape(softBox(2.13, 0.08, 7.32), '#22242c', [0, 0.56, 0]),
        ...[-3.6, -2.5, -1.4, -0.3, 0.8, 1.9, 2.7].map((z) => shape(softBox(2.11, 0.97, 0.13), '#f4f5f2', [0, 2.15, z])),
        shape(softBox(1.86, 0.9, 0.06), '#9fc4d8', [0, 2.12, 3.66]),
        shape(softBox(1.7, 0.75, 0.06), '#4a5a78', [0, 2.15, -3.66]),
        shape(softBox(2.14, 0.26, 0.16), '#c9d0d6', [0, 0.66, 3.66]),
        shape(softBox(2.14, 0.26, 0.16), '#c9d0d6', [0, 0.66, -3.66]),
        shape(softBox(0.8, 0.28, 0.05), '#22242c', [0, 0.98, 3.68]),
        shape(softBox(0.05, 1.75, 0.8), '#5b6a84', [1.05, 1.55, 3.05]),
        ...[-1, 1].map((side) => shape(softBox(0.16, 0.42, 0.1), '#22242c', [side * 1.18, 2.35, 3.72])),
        ...rider(-0.5, 1.62, 3.3, '#ffffff'),
      ]),
  },
  car: {
    ride: { name: 'car', seat: [0, 1.76, 0.2], halfLength: 2.1 },
    solidParts: [
      { half: [0.92, 2.12], top: 1.08 },
      { half: [0.72, 1.05], at: [0, -0.3], top: 1.76 },
    ],
    colors: ['#f4f5f2', '#c9343a', '#3a6fae'],
    wheels: fourWheels(0.84, 1.28, -1.25, 0.36),
    headlights: lampPair(0.62, 0.78, 2.1),
    tailLights: lampPair(0.66, 0.82, -2.1),
    hasPlate: true,
    sign: { width: 0.62, height: 0.2, y: 0.56, frontZ: 2.16, backZ: -2.16 },
    body: (color) =>
      mergeShapes([
        carSide(
          1.74,
          color,
          [
            [-2.08, 0.42],
            [-2.12, 0.82],
            [-2, 1.02],
            [-1.5, 1.06],
            [1.05, 1.04],
            [1.8, 0.92],
            [2.06, 0.78],
            [2.1, 0.42],
          ],
          [-1.25, 1.28],
        ),
        carSide(1.36, '#26304a', [
          [-1.62, 1],
          [-1.2, 1.6],
          [-0.9, 1.66],
          [0.32, 1.66],
          [0.6, 1.6],
          [1.2, 1],
        ]),
        shape(softBox(1.34, 0.08, 1.6, 0.04), color, [0, 1.69, -0.3]),
        ...[-1, 1].flatMap((side) => [
          stick([side * 0.7, 1.02, 1.17], [side * 0.68, 1.68, 0.5], 0.045, 0.045, color),
          stick([side * 0.7, 1.02, -1.6], [side * 0.68, 1.68, -1.06], 0.06, 0.06, color),
          stick([side * 0.71, 1.02, -0.22], [side * 0.69, 1.68, -0.22], 0.045, 0.045, color),
          shape(softBox(0.18, 0.14, 0.12, 0.05), color, [side * 0.96, 1.12, 0.82]),
          shape(softBox(0.02, 0.03, 0.2), '#dfe4ea', [side * 0.9, 0.9, 0.05]),
          shape(softBox(0.02, 0.03, 0.2), '#dfe4ea', [side * 0.9, 0.9, -0.85]),
          shape(softBox(0.02, 0.04, 2), '#30343e', [side * 0.9, 0.62, 0]),
        ]),
        shape(softBox(1.7, 0.2, 0.16), '#30343e', [0, 0.5, 2.06]),
        shape(softBox(1.7, 0.2, 0.16), '#30343e', [0, 0.5, -2.06]),
        shape(softBox(0.8, 0.16, 0.06), '#22242c', [0, 0.74, 2.12]),
        ...[-0.5, 0.5].map((z) => shape(softBox(1.4, 0.05, 0.06), '#c9d0d6', [0, 1.76, z - 0.3])),
        shape(softBox(0.9, 0.34, 0.7), '#b07a48', [-0.1, 1.92, -0.4]),
        shape(softBox(0.5, 0.26, 0.5), '#3fa05a', [0.35, 1.88, 0.3]),
      ]),
  },
};
