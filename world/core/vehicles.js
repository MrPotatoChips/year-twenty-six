/* The models that drive past. The front of each one points toward +z.
   wheels: [x, z, radius]. Lamps: [x, y, z]. body(color) builds everything that does not turn. */
const rider = (x, y, z, shirtColor) => [
  shape(box(0.42, 0.55, 0.3), shirtColor, [x, y + 0.28, z]),
  shape(facetedBall(0.17, 1), '#a9714b', [x, y + 0.74, z]),
  shape(sphere(0.18, 8, 5), '#1f1a1c', [x, y + 0.8, z - 0.03], [0, 0, 0], [1, 0.8, 1]),
];

const wheel = (radius, width = 0.28) =>
  mergeShapes([
    shape(cylinder(radius, radius, width, 16), '#22242c', [0, 0, 0], [0, 0, Math.PI / 2]),
    shape(cylinder(radius * 0.55, radius * 0.55, width + 0.04, 10), '#c9d0d6', [0, 0, 0], [0, 0, Math.PI / 2]),
    ...[0, 1, 2].map((i) =>
      shape(box(width + 0.08, radius * 0.98, radius * 0.16), '#5b626c', [0, 0, 0], [(i * Math.PI) / 3, 0, 0]),
    ),
  ]);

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
    colors: ['#d8363a', '#2f7fc8', '#3fa05a'],
    wheels: fourWheels(0.95, 1.9, -1.6, 0.44),
    headlights: lampPair(0.62, 1.28, 2.98),
    tailLights: lampPair(0.85, 1.05, -2.66),
    sign: { width: 1.5, height: 0.36, y: 2.93, frontZ: 1.79, backZ: -2.56 },
    body: (color) =>
      mergeShapes([
        PROPS.jeep(color, false),
        shape(box(1, 1.5, 0.06), '#1a2036', [0, 1.65, -2.61]),
        shape(box(1.1, 0.1, 0.4), '#c9d0d6', [0, 0.62, -2.75]),
        shape(box(1.7, 0.42, 0.1), '#fff3d0', [0, 2.93, -2.48]),
        shape(box(0.5, 0.22, 0.5), '#eef1f4', [0, 1.68, 2.3]),
        stick([0, 1.7, 2.8], [0, 2, 2.95], 0.05, 0.02, '#ffd23c'),
        ...rider(-0.45, 1.75, 1.25, '#ffd23c'),
        ...[-1, 1].map((side) => shape(box(0.05, 0.1, 4), color, [side * 1.08, 2.76, -0.3])),
      ]),
  },
  tricycle: {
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
        shape(box(1.2, 0.85, 1.7), color, [0.35, 0.85, -0.05]),
        shape(box(1.22, 0.12, 1.72), '#ffd23c', [0.35, 1.05, -0.05]),
        shape(box(1.23, 0.06, 1.73), '#ffffff', [0.35, 0.8, -0.05]),
        shape(box(1.9, 0.1, 2.1), color, [0.02, 2.24, 0]),
        shape(box(1.94, 0.06, 2.14), '#eef1f4', [0.02, 2.17, 0]),
        ...[
          [-0.2, 0.75],
          [0.92, 0.75],
          [-0.2, -0.85],
          [0.92, -0.85],
        ].map(([x, z]) => shape(box(0.06, 0.98, 0.06), '#dfe4ea', [x, 1.7, z])),
        shape(box(1.05, 0.6, 0.04), '#9fc4d8', [0.36, 1.6, 0.8]),
        ...rider(0.38, 1.15, -0.35, '#f04a8c'),
        shape(box(0.26, 0.3, 0.75), color, [-0.6, 0.98, 0.4]),
        shape(box(0.3, 0.12, 0.8), '#22242c', [-0.6, 0.98, -0.35]),
        shape(box(0.3, 0.35, 0.5), '#6b727c', [-0.6, 0.55, 0.15]),
        shape(box(0.12, 0.1, 1.7), '#4a505a', [-0.6, 0.42, 0.1]),
        stick([-0.6, 0.36, 1.15], [-0.6, 1.3, 0.8], 0.06, 0.05, '#dfe4ea'),
        stick([-0.95, 1.32, 0.72], [-0.25, 1.32, 0.72], 0.035, 0.035, '#22242c'),
        stick([-0.42, 0.4, -0.2], [-0.42, 0.45, -1.1], 0.06, 0.07, '#c9d0d6'),
        shape(box(0.14, 0.06, 0.7), color, [-0.6, 0.76, 1.15]),
        shape(box(0.14, 0.06, 0.6), color, [-0.6, 0.76, -0.8]),
        ...rider(-0.6, 1.04, -0.25, '#ffffff'),
        stick([-0.8, 1.5, -0.2], [-0.9, 1.32, 0.7], 0.06, 0.05, '#a9714b'),
        stick([-0.4, 1.5, -0.2], [-0.3, 1.32, 0.7], 0.06, 0.05, '#a9714b'),
      ]),
  },
  bus: {
    colors: ['#e8b21f', '#2f7fc8', '#d8363a'],
    wheels: fourWheels(0.95, 2.4, -2.1, 0.5),
    headlights: lampPair(0.78, 0.95, 3.72),
    tailLights: lampPair(0.85, 1.05, -3.7),
    sign: { width: 1.7, height: 0.36, y: 2.86, frontZ: 3.72, backZ: -3.72 },
    body: (color) =>
      mergeShapes([
        shape(box(2.1, 1.25, 7.3), color, [0, 1.12, 0]),
        shape(box(2.06, 0.95, 7.2), '#26304a', [0, 2.15, 0]),
        shape(box(2.1, 0.5, 7.3), '#f4f5f2', [0, 2.85, 0]),
        shape(box(1.7, 0.16, 4.6), '#d5dade', [0, 3.15, -0.4]),
        shape(box(2.13, 0.16, 7.32), '#ffffff', [0, 1.32, 0]),
        shape(box(2.13, 0.08, 7.32), '#22242c', [0, 0.56, 0]),
        ...[-3.6, -2.5, -1.4, -0.3, 0.8, 1.9, 2.7].map((z) => shape(box(2.11, 0.97, 0.13), '#f4f5f2', [0, 2.15, z])),
        shape(box(1.86, 0.9, 0.06), '#9fc4d8', [0, 2.12, 3.66]),
        shape(box(1.7, 0.75, 0.06), '#4a5a78', [0, 2.15, -3.66]),
        shape(box(2.14, 0.26, 0.16), '#c9d0d6', [0, 0.66, 3.66]),
        shape(box(2.14, 0.26, 0.16), '#c9d0d6', [0, 0.66, -3.66]),
        shape(box(0.8, 0.28, 0.05), '#22242c', [0, 0.98, 3.68]),
        shape(box(0.05, 1.75, 0.8), '#5b6a84', [1.05, 1.55, 3.05]),
        ...[-1, 1].map((side) => shape(box(0.16, 0.42, 0.1), '#22242c', [side * 1.18, 2.35, 3.72])),
        ...rider(-0.5, 1.62, 3.3, '#ffffff'),
      ]),
  },
  car: {
    colors: ['#f4f5f2', '#c9343a', '#3a6fae'],
    wheels: fourWheels(0.84, 1.28, -1.25, 0.36),
    headlights: lampPair(0.62, 0.78, 2.1),
    tailLights: lampPair(0.66, 0.82, -2.1),
    hasPlate: true,
    sign: { width: 0.62, height: 0.2, y: 0.56, frontZ: 2.16, backZ: -2.16 },
    body: (color) =>
      mergeShapes([
        shape(box(1.8, 0.55, 4.2), color, [0, 0.72, 0]),
        shape(cylinder(1.02, 1.27, 0.62, 4).rotateY(Math.PI / 4), '#26304a', [0, 1.3, -0.2], [0, 0, 0], [0.92, 1, 1.42]),
        shape(box(1.34, 0.07, 1.95), color, [0, 1.63, -0.2]),
        ...[-1, 1].flatMap((side) => [
          stick([side * 0.82, 1, 1.02], [side * 0.66, 1.62, 0.74], 0.05, 0.05, color),
          stick([side * 0.82, 1, -1.42], [side * 0.66, 1.62, -1.12], 0.05, 0.05, color),
          stick([side * 0.84, 1, -0.2], [side * 0.68, 1.62, -0.2], 0.05, 0.05, color),
          shape(box(0.16, 0.14, 0.1), color, [side * 0.98, 1.12, 0.8]),
        ]),
        shape(box(1.7, 0.1, 1.1), color, [0, 1.02, 1.5]),
        shape(box(1.82, 0.18, 0.12), '#30343e', [0, 0.5, 2.08]),
        shape(box(1.82, 0.18, 0.12), '#30343e', [0, 0.5, -2.08]),
        shape(box(0.8, 0.16, 0.06), '#22242c', [0, 0.78, 2.1]),
        shape(box(1.5, 0.06, 1.6), '#c9d0d6', [0, 1.72, -0.2]),
        shape(box(0.9, 0.34, 0.7), '#b07a48', [-0.1, 1.92, -0.4]),
        shape(box(0.5, 0.26, 0.5), '#3fa05a', [0.35, 1.88, 0.3]),
      ]),
  },
};
