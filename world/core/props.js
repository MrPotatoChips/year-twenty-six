/* Models that more than one month uses. A model only one month uses is in that month's file.
   simpleShape, where a model has one, is a lighter version for copies far from the road. */
const addArchLeaves = (sheet, random) => {
  for (let i = 0; i < 36; i++) {
    const angle = (i / 35) * Math.PI;
    addLeaves(
      sheet,
      [Math.cos(angle) * 4, Math.sin(angle) * 5.3 - 0.2, 0],
      0.3,
      14,
      ['#4a9a44', '#66b152', '#3b8440'],
      0.16,
      random,
    );
  }
};

const PROPS = {
  pine: (color = '#2c5d57') => {
    const build = (tiers, boughs, pairs) => {
      const sheet = createSheet();
      for (let tier = 0; tier < tiers; tier++) {
        const height = tier / tiers,
          reach = 1.95 * (1 - height) ** 0.85 + 0.2;
        for (let i = 0; i < boughs; i++)
          addFrond(sheet, [0, 1.15 + height * 5.5, 0], {
            angle: ((i + (tier % 2) / 2) / boughs) * 6.283 + hashNoise(tier, i) * 0.3,
            length: reach * (0.88 + hashNoise(i, tier) * 0.24),
            rise: 0.25,
            droop: 0.35 + reach * 0.38,
            leaflet: reach * 0.36 + 0.1,
            pairs,
            width: (reach * 0.6) / pairs + 0.03,
            color: darker(color, 1.15 + height * 0.7),
            hang: 0.4,
            sweep: 0.9,
          });
      }
      return mergeShapes([
        shape(cylinder(0.05, 0.22, 6.2, 8), '#5b4234', [0, 2.9, 0]),
        shape(cone(0.75, 5.2, 8), darker(color, 0.35), [0, 3.9, 0]),
        shape(cone(0.12, 0.8, 5), color, [0, 6.9, 0]),
        sheet.finish(),
      ]);
    };
    const pine = build(11, 10, 7);
    pine.simpleShape = build(7, 7, 3);
    return pine;
  },

  tree: (leafColors, seed = 1, trunk = '#5a4030') => {
    const build = (leavesPerCrown, leafSize) => {
      const random = seededRandom(seed),
        sheet = createSheet(),
        parts = [
          stick([0, -0.2, 0], [0.15, 2.2, 0], 0.34, 0.2, trunk),
          stick([0.15, 2.1, 0], [-1.1, 3.7, 0.3], 0.17, 0.09, trunk),
          stick([0.15, 2.1, 0], [1.2, 3.8, -0.3], 0.17, 0.09, trunk),
          stick([0.1, 2, 0], [0.1, 4, 0.9], 0.14, 0.08, trunk),
        ];
      for (let i = 0; i < 13; i++) {
        const angle = i * 2.4,
          spread = i < 9 ? 1.75 : 0.7,
          radius = 0.85 + random() * 0.55,
          center = [
            Math.cos(angle) * spread * (0.5 + random() * 0.7),
            3.6 + random() * 1.3 + (i > 8 ? 1 : 0),
            Math.sin(angle) * spread * (0.5 + random() * 0.7),
          ];
        parts.push(shape(lumpyBall(radius * 0.95, i + seed), darker(leafColors[i % leafColors.length], 0.62), center));
        addLeaves(sheet, center, radius, leavesPerCrown, leafColors, leafSize, seededRandom(seed * 50 + i));
      }
      return shadeByHeight(mergeShapes([...parts, sheet.finish()]), 2.6, 5.2, 0.62);
    };
    const tree = build(80, 0.17);
    tree.simpleShape = build(26, 0.27);
    return tree;
  },

  coconutPalm: () => {
    const build = (fronds, pairs) => {
      const parts = [],
        sheet = createSheet();
      let trunkTop = [0, -0.3, 0];
      for (let i = 0; i < 14; i++) {
        const t = (i + 1) / 14,
          next = [1.35 * t * t, t * 6.8, 0],
          radius = 0.22 - t * 0.09 + (i === 0 ? 0.08 : 0);
        parts.push(stick(trunkTop, next, radius + 0.025, radius - 0.01, i % 2 ? '#a58562' : '#937353'));
        trunkTop = next;
      }
      for (let i = 0; i < fronds; i++) {
        const isYoung = i % 3 === 0; // the young ones stand up in the middle
        addFrond(sheet, trunkTop, {
          angle: i * 2.39996,
          length: isYoung ? 2.5 : 3.2 + hashNoise(i, 2) * 0.5,
          rise: isYoung ? 2.6 : 1.5 + hashNoise(i, 5) * 0.5,
          droop: isYoung ? 1.7 : 2.9 + hashNoise(i, 8) * 1,
          leaflet: 0.95,
          pairs,
          width: 1.7 / pairs + 0.02,
          color: ['#4fa04a', '#69b552', '#3d8f45', '#8aae48'][i % 4],
          hang: 0.6,
          sweep: 0.75,
        });
      }
      for (let i = 0; i < 5; i++)
        parts.push(
          shape(sphere(0.19, 10, 8), i % 2 ? '#7d9a3c' : '#6b4a2c', [
            trunkTop[0] + Math.cos(i * 1.26) * 0.27,
            trunkTop[1] - 0.18,
            Math.sin(i * 1.26) * 0.27,
          ]),
        );
      return mergeShapes([...parts, sheet.finish()]);
    };
    const palm = build(17, 20);
    palm.simpleShape = build(12, 8);
    return palm;
  },

  rock: (color) => {
    const rock = shape(lumpyBall(1.15, 7, 4), color, [0, 0.3, 0], [0, 0, 0], [1.2, 0.8, 1]),
      { normal, color: colors } = rock.attributes,
      moss = toColor('#6f8a45');
    for (let i = 0; i < normal.count; i++) {
      const cover = smoothstep(0.55, 0.95, normal.getY(i)) * 0.6;
      colors.setXYZ(
        i,
        lerp(colors.getX(i), moss.r, cover),
        lerp(colors.getY(i), moss.g, cover),
        lerp(colors.getZ(i), moss.b, cover),
      );
    }
    return shadeByHeight(mergeShapes([rock]), -0.4, 0.6, 0.55);
  },

  grassTuft: (color, secondColor = color) => {
    const sheet = createSheet();
    for (let i = 0; i < 13; i++) {
      const angle = i * 2.4,
        spread = 0.04 + 0.26 * hashNoise(i, 4);
      addBlade(sheet, [Math.cos(angle) * spread, 0, Math.sin(angle) * spread], {
        angle: angle + hashNoise(i, 6) * 2,
        lean: 0.12 + hashNoise(i, 1) * 0.28,
        rise: 0.36 + hashNoise(i, 3) * 0.46,
        droop: 0.1 + hashNoise(i, 2) * 0.12,
        width: 0.055,
        color: i % 2 ? color : secondColor,
      });
    }
    return sheet.finish();
  },

  flower: (petalColor, centerColor = '#f4bc30') => {
    const sheet = createSheet();
    addBlossom(sheet, [0, 0.56, 0], [0.25, 1, 0.3], 0.17, petalColor, { centerColor });
    for (let i = 0; i < 3; i++)
      addBlade(sheet, [0, 0.02, 0], {
        angle: i * 2.1,
        lean: 0.24,
        rise: 0.3,
        droop: 0.12,
        width: 0.09,
        color: '#5aa548',
        widest: 0.5,
      });
    return mergeShapes([shape(cylinder(0.012, 0.018, 0.58, 4), '#4c9440', [0, 0.28, 0]), sheet.finish()]);
  },

  ripeRice: () => {
    const sheet = createSheet();
    for (let i = 0; i < 5; i++) {
      const angle = i * 2.4,
        root = [Math.cos(angle) * 0.14, 0, Math.sin(angle) * 0.14],
        lean = 0.12 + hashNoise(i, 2) * 0.12;
      addBlade(sheet, root, {
        angle,
        lean: lean + 0.2,
        rise: 0.8,
        droop: 0.2,
        width: 0.05,
        color: i % 2 ? '#b9a344' : '#d2ab46',
        steps: 2,
      });
      addBlade(sheet, root, { angle, lean, rise: 1.08, width: 0.03, color: '#cda23c', steps: 2 });
      // the heavy ear of grain bends over at the top
      addBlade(sheet, plus(root, [Math.cos(angle) * lean, 1.02, Math.sin(angle) * lean]), {
        angle,
        lean: 0.26,
        rise: 0.24,
        droop: 0.4,
        width: 0.13,
        color: i % 2 ? '#f3cb62' : '#e2ae42',
        rootShade: 0.8,
        widest: 0.5,
      });
    }
    return sheet.finish();
  },

  kubo: (roofColor = '#a8834a') => {
    const thatch = createSheet(),
      straw = [roofColor, darker(roofColor, 1.18), darker(roofColor, 0.8)];
    addRoofRows(thatch, [2.2, 1.9, 2.55], [0.5, 0.16, 4.95], {
      rows: 7,
      pieceWidth: 0.13,
      colors: straw,
      raggedness: 0.2,
      lift: 0.1,
    });
    const bambooWall = (count, width, place) =>
      Array.from({ length: count }, (_, i) =>
        shape(cylinder(0.045, 0.045, 1.5, 5), i % 3 ? '#cda463' : '#bb9152', place((i / (count - 1) - 0.5) * width)),
      );
    return mergeShapes([
      ...[-1.35, 0, 1.35].flatMap((x) => [-1.05, 1.05].map((z) => shape(cylinder(0.09, 0.11, 1.9, 8), '#6b4a2c', [x, 0.4, z]))),
      shape(box(3.5, 0.12, 2.9), '#8a6236', [0, 1.3, 0]),
      shape(box(3, 1.5, 2.4), '#c69c5a', [0, 2.1, 0]),
      ...[-1, 1].flatMap((side) => [
        ...bambooWall(27, 2.96, (x) => [x, 2.1, side * 1.2]),
        ...bambooWall(21, 2.36, (z) => [side * 1.5, 2.1, z]),
      ]),
      ...[1.4, 2.82].flatMap((y) =>
        [-1, 1].flatMap((side) => [
          shape(box(3.12, 0.08, 0.08), '#8a6236', [0, y, side * 1.24]),
          shape(box(0.08, 0.08, 2.5), '#8a6236', [side * 1.54, y, 0]),
        ]),
      ),
      ...[-0.95, 0.95].flatMap((x) => [
        // the shutter is propped open above the window
        shape(box(0.8, 0.05, 0.5), '#b48a4c', [x, 2.62, 1.44], [0.45, 0, 0]),
        shape(box(0.76, 0.07, 0.1), '#8a6236', [x, 1.85, 1.27]),
      ]),
      thatch.finish(),
      shape(
        new THREE.CylinderGeometry(0.5, 2.05, 2.3, 4, 1).rotateY(Math.PI / 4).scale(1.4, 1, 1.12),
        darker(roofColor, 0.4),
        [0, 3.66, 0],
      ),
      shape(cylinder(0.13, 0.13, 1.35, 8), darker(roofColor, 0.75), [0, 4.98, 0], [0, 0, Math.PI / 2]),
      shape(box(0.7, 1.2, 0.08), '#5b3c22', [0, 1.95, 1.25]),
      ...[-0.27, 0.27].map((x) => stick([x, 0, 2.3], [x, 1.35, 1.35], 0.05, 0.05, '#7a5530')),
      ...[0, 1, 2, 3].map((i) =>
        shape(cylinder(0.045, 0.045, 0.62, 6), '#a07644', [0, 0.25 + i * 0.3, 2.12 - i * 0.21], [0, 0, Math.PI / 2]),
      ),
    ]);
  },

  kuboWindows: () =>
    mergeShapes(
      [
        [-0.95, 1.24],
        [0.95, 1.24],
        [-0.9, -1.24],
        [0.9, -1.24],
      ]
        .map(([x, z]) => shape(box(0.62, 0.62, 0.06), '#ffcf70', [x, 2.2, z]))
        .concat([1.54, -1.54].map((x) => shape(box(0.06, 0.62, 0.8), '#ffcf70', [x, 2.2, 0]))),
    ),

  house: (wallColor, trimColor) => {
    const tiles = createSheet();
    addRoofRows(tiles, [2.3, 2.1, 3.42], [0.75, 0.5, 4.75], {
      rows: 8,
      pieceWidth: 0.24,
      colors: ['#a5513a', '#94452f', '#b5603f'],
      lift: 0.06,
    });
    const stones = Array.from({ length: 4 }, (_, row) =>
      Array.from({ length: 6 }, (_, i) => {
        const x = -1.42 + i * 0.57 + (row % 2 ? 0 : -0.02);
        return Math.abs(x) < 0.55 && row < 3
          ? []
          : [-1, 1].map((side) =>
              shape(softBox(0.53, 0.38, 0.12, 0.05), (i + row) % 3 ? '#d2c3a8' : '#c0b094', [x, 0.21 + row * 0.42, side * 1.5]),
            );
      }),
    ).flat(2);
    return mergeShapes([
      shape(box(3.4, 1.7, 3), '#b3a488', [0, 0.85, 0]),
      ...stones,
      shape(softBox(3.7, 1.7, 3.3, 0.06), wallColor, [0, 2.55, 0]),
      shape(box(3.86, 0.16, 3.46), trimColor, [0, 1.72, 0]),
      shape(box(3.86, 0.14, 3.46), trimColor, [0, 3.36, 0]),
      ...[-1, 1].flatMap((side) => [
        ...[-1.8, -0.58, 0.58, 1.8].map((x) => shape(box(0.12, 1.6, 0.08), trimColor, [x, 2.55, side * 1.68])),
        // window frames, and a row of little posts under each window
        ...[-1.15, 0, 1.15].flatMap((x) => [
          shape(box(0.94, 0.07, 0.1), trimColor, [x, 3.06, side * 1.7]),
          shape(box(0.94, 0.07, 0.14), trimColor, [x, 2.15, side * 1.71]),
          shape(box(0.05, 0.85, 0.05), trimColor, [x, 2.6, side * 1.71]),
          shape(box(0.8, 0.045, 0.05), trimColor, [x, 2.6, side * 1.71]),
          ...[-0.3, -0.1, 0.1, 0.3].map((dx) => shape(cylinder(0.03, 0.04, 0.32, 6), '#f0e4cc', [x + dx, 1.96, side * 1.7])),
        ]),
        ...[-0.6, 0, 0.6].map((z) => shape(box(0.05, 0.85, 0.05), trimColor, [side * 1.9, 2.6, z])),
      ]),
      shape(box(4.2, 0.1, 3.8), '#6b4630', [0, 3.44, 0]),
      tiles.finish(),
      shape(new THREE.CylinderGeometry(1, 3, 1.3, 4, 1), '#5e2f22', [0, 4.02, 0], [0, Math.PI / 4, 0]),
      shape(cylinder(0.1, 0.1, 1.6, 8), '#7f3c2a', [0, 4.78, 0], [0, 0, Math.PI / 2]),
      shape(box(1, 1.45, 0.1), trimColor, [0, 0.73, 1.52]),
      shape(box(0.8, 1.3, 0.08), '#4b2f1f', [0, 0.68, 1.56]),
      ...[-0.2, 0.2].map((x) => shape(box(0.28, 1, 0.06), '#5f3d29', [x, 0.7, 1.6])),
      shape(softBox(1.3, 0.14, 0.6, 0.05), '#b8aa92', [0, 0.05, 1.8]),
    ]);
  },

  houseWindows: () =>
    mergeShapes(
      [-1.15, 0, 1.15]
        .flatMap((x) => [1.67, -1.67].map((z) => shape(box(0.8, 0.85, 0.06), '#ffdf9a', [x, 2.6, z])))
        .concat([1.87, -1.87].map((x) => shape(box(0.06, 0.85, 1.9), '#ffdf9a', [x, 2.6, 0]))),
    ),

  church: () => {
    const stoneColor = '#dcc49a',
      trimColor = '#b89a70',
      parts = [
        shape(box(8, 7, 13), stoneColor, [0, 3.5, -6.5]),
        shape(new THREE.CylinderGeometry(4.6, 4.6, 13.1, 3, 1), '#9a4f3a', [0, 8, -6.6], [-Math.PI / 2, 0, 0], [1.1, 1, 0.8]),
        shape(box(9, 7.6, 0.8), stoneColor, [0, 3.8, 0.1]),
        shape(cylinder(3.1, 3.1, 0.8, 40), stoneColor, [0, 7.6, 0.1], [Math.PI / 2, 0, 0]),
        shape(box(9.4, 0.35, 1.1), trimColor, [0, 7.5, 0.1]),
        shape(box(9.4, 0.25, 1.1), trimColor, [0, 4.1, 0.1]),
      ];
    for (const x of [-4.3, -2.1, 2.1, 4.3]) parts.push(shape(cylinder(0.28, 0.32, 7.4, 8), trimColor, [x, 3.7, 0.6]));
    for (let i = 0; i < 4; i++)
      parts.push(
        shape(cylinder(2.1 - i * 0.25, 2.2 - i * 0.25, 3, 16), stoneColor, [7.4, 1.5 + i * 3, -0.6]),
        shape(cylinder(2.35 - i * 0.25, 2.35 - i * 0.25, 0.3, 16), trimColor, [7.4, 3 + i * 3, -0.6]),
      );
    // buttresses and windows along the sides, a cornice, and small spires over the columns
    for (let i = 0; i < 4; i++)
      for (const side of [-1, 1])
        parts.push(
          shape(box(0.7, 5.4, 0.8), trimColor, [side * 4.2, 2.7, -2.2 - i * 3.1]),
          shape(box(0.9, 0.25, 1), stoneColor, [side * 4.2, 5.4, -2.2 - i * 3.1]),
          shape(box(0.1, 1.9, 0.9), '#4a3b34', [side * 4.02, 3.9, -3.75 - i * 3.1]),
        );
    for (const x of [-4.3, 4.3])
      parts.push(shape(cone(0.42, 1.2, 8), trimColor, [x, 8.3, 0.2]), shape(sphere(0.16), trimColor, [x, 9, 0.2]));
    for (const y of [4.45, 7.15])
      for (let i = 0; i < 21; i++) parts.push(shape(box(0.2, 0.18, 0.2), trimColor, [-4.5 + i * 0.45, y, 0.62]));
    parts.push(
      shape(new THREE.TorusGeometry(1.05, 0.16, 8, 28), trimColor, [0, 6, 0.55]),
      shape(new THREE.TorusGeometry(1.05, 0.16, 8, 20, Math.PI), trimColor, [0, 3, 0.55]),
      ...[-1.05, 1.05].map((x) => shape(cylinder(0.16, 0.18, 3, 8), trimColor, [x, 1.5, 0.55])),
    );
    parts.push(shape(cone(1.7, 2, 16), '#9a4f3a', [7.4, 13, -0.6]));
    for (const [x, y, z] of [
      [0, 11, 0.1],
      [7.4, 14.4, -0.6],
    ])
      parts.push(
        shape(box(0.14, 1.5, 0.14), '#6b5848', [x, y + 0.3, z]),
        shape(box(0.8, 0.14, 0.14), '#6b5848', [x, y + 0.55, z]),
      );
    return mergeShapes(parts);
  },

  churchWindows: () =>
    mergeShapes([
      shape(box(1.8, 3, 0.1), '#ffcf70', [0, 1.5, 0.55]),
      shape(cylinder(0.9, 0.9, 0.1, 16), '#ffcf70', [0, 3, 0.55], [Math.PI / 2, 0, 0]),
      shape(cylinder(0.9, 0.9, 0.1, 16), '#ffe29a', [0, 6, 0.55], [Math.PI / 2, 0, 0]),
      shape(box(0.9, 2, 0.1), '#ffcf70', [-3.2, 1.3, 0.55]),
      shape(box(0.9, 2, 0.1), '#ffcf70', [3.2, 1.3, 0.55]),
      ...[4.5, 7.5, 10.4].map((y) => shape(box(0.8, 1.4, 0.1), '#ffcf70', [7.4, y, 1.42 - (y - 4.5) * 0.07])),
    ]),

  parol: (color, trimColor) => {
    const positions = [],
      colors = [],
      normals = [],
      addTriangle = (fill, ...corners) => {
        const rgb = toColor(fill);
        corners.forEach((corner) => {
          positions.push(...corner);
          colors.push(rgb.r, rgb.g, rgb.b);
          normals.push(0, 0, 1);
        });
      };
    const pointAt = (radius, angle) => [Math.cos(angle) * radius, Math.sin(angle) * radius, 0],
      lightColor = '#' + toColor(color).lerp(toColor('#ffffff'), 0.3).getHexString();
    for (const depth of [0.2, -0.2])
      for (let i = 0; i < 5; i++) {
        const angle = Math.PI / 2 + i * 1.25664;
        addTriangle(lightColor, [0, 0, depth], pointAt(1, angle), pointAt(0.42, angle - 0.62832));
        addTriangle(color, [0, 0, depth], pointAt(1, angle), pointAt(0.42, angle + 0.62832));
        addTriangle(trimColor, [0, 0, depth * 1.3], pointAt(0.42, angle), pointAt(0.2, angle + 0.62832));
        addTriangle(trimColor, [0, 0, depth * 1.3], pointAt(0.42, angle), pointAt(0.2, angle - 0.62832));
      }
    const star = new THREE.BufferGeometry();
    for (const [attribute, values] of [
      ['position', positions],
      ['normal', normals],
      ['color', colors],
    ])
      star.setAttribute(attribute, new THREE.Float32BufferAttribute(values, 3));
    return mergeShapes([
      star,
      shape(new THREE.TorusGeometry(1.02, 0.035, 4, 28), trimColor),
      ...[-1, 1].flatMap((side) =>
        [0, 1, 2].map((i) =>
          shape(cone(0.05, 0.8, 4), i % 2 ? trimColor : color, [side * (0.5 + i * 0.1), -1.15, 0], [Math.PI, 0, 0]),
        ),
      ),
    ]);
  },

  jeep: (color, wheels = true) =>
    mergeShapes([
      shape(softBox(2, 1.35, 4.2), color, [0, 1.35, -0.5]),
      // rounded mudguards over the front wheels, and two shiny horses on the hood
      ...[-1, 1].flatMap((side) => [
        shape(
          new THREE.TorusGeometry(0.56, 0.1, 10, 16, Math.PI),
          color,
          [side * 0.96, 0.46, 1.9],
          [0, Math.PI / 2, 0],
          [1, 1, 1.7],
        ),
        shape(cylinder(0.16, 0.16, 0.12, 16), '#dfe4ea', [side * 0.62, 1.28, 2.93], [Math.PI / 2, 0, 0]),
        shape(sphere(0.1, 10, 8), '#f2f5f8', [side * 0.4, 1.78, 2.5], [0.3, 0, 0], [0.6, 0.8, 1.7]),
        shape(sphere(0.07, 10, 8), '#f2f5f8', [side * 0.4, 1.93, 2.66], [0.5, 0, 0], [0.6, 1.5, 0.9]),
      ]),
      shape(softBox(2.15, 0.16, 4.7), '#eef1f4', [0, 2.65, -0.3]),
      shape(softBox(2.04, 0.62, 3.9), '#26304a', [0, 2.25, -0.5]),
      ...[-2.2, -1.2, -0.2, 0.8, 1.42].map((z) => shape(softBox(2.08, 0.66, 0.12), '#dfe4ea', [0, 2.25, z])),
      shape(softBox(1.5, 0.85, 1.5), '#dfe4ea', [0, 1.15, 2.2]),
      shape(softBox(0.84, 0.55, 0.08), '#5b626c', [0, 1.15, 2.95]),
      ...[-2, -1, 0, 1, 2].map((i) => shape(softBox(0.07, 0.5, 0.06), '#eef1f4', [i * 0.16, 1.15, 3])),
      ...[-1, 1].flatMap((side) => [
        shape(softBox(0.86, 0.44, 0.05), '#7fa3b8', [side * 0.47, 2.26, 1.5]),
        shape(softBox(0.42, 0.14, 1.2), color, [side * 0.92, 1.02, 2.1]),
      ]),
      shape(softBox(1.52, 0.1, 1.3), color, [0, 1.6, 2.15]),
      shape(softBox(2, 0.16, 0.14), '#c9d0d6', [0, 0.72, 3.02]),
      shape(softBox(2.06, 0.14, 4.24), '#ffd23c', [0, 1.6, -0.5]),
      shape(softBox(2.07, 0.1, 4.25), '#ffffff', [0, 1.35, -0.5]),
      shape(softBox(1.7, 0.42, 0.1), '#fff3d0', [0, 2.92, 1.7]),
      shape(softBox(1.35, 0.2, 0.12), '#d8262a', [0, 2.92, 1.72]),
      ...(wheels
        ? [
            [-0.95, 1.9],
            [0.95, 1.9],
            [-0.95, -1.6],
            [0.95, -1.6],
          ]
        : []
      ).flatMap(([x, z]) => [
        shape(cylinder(0.44, 0.44, 0.3, 24), '#22242c', [x, 0.44, z], [0, 0, Math.PI / 2]),
        shape(cylinder(0.2, 0.2, 0.33, 16), '#c9d0d6', [x, 0.44, z], [0, 0, Math.PI / 2]),
      ]),
      ...[0, 1, 2, 3, 4, 5].flatMap((i) =>
        [-1, 1].map((side) =>
          shape(softBox(0.04, 0.18, 0.4), ['#3fb56a', '#ffd23c', '#f04a8c'][i % 3], [side * 1.02, 1, -2.2 + i * 0.62]),
        ),
      ),
      stick([-0.7, 1.6, 2.6], [-0.8, 2.2, 2.7], 0.03, 0.02, '#dfe4ea'),
      stick([0.7, 1.6, 2.6], [0.8, 2.2, 2.7], 0.03, 0.02, '#dfe4ea'),
    ]),

  carabao: () => {
    const hide = '#5d5762',
      darkHide = '#403c46',
      parts = [
        shape(sphere(1, 20, 14), hide, [0, 1.38, -0.1], [0, 0, 0], [0.7, 0.68, 1.3]),
        shape(sphere(0.62, 16, 12), hide, [0, 1.6, 0.75], [0, 0, 0], [0.9, 0.95, 1.05]), // shoulders
        shape(sphere(0.6, 16, 12), hide, [0, 1.5, -0.95], [0, 0, 0], [1, 0.95, 0.9]), // hips
        shape(cylinder(0.33, 0.48, 0.8, 14), hide, [0, 1.62, 1.35], [1.25, 0, 0]),
        shape(sphere(0.36, 16, 12), hide, [0, 1.68, 1.82], [0.55, 0, 0], [0.85, 0.85, 1.35]),
        shape(sphere(0.24, 14, 10), darkHide, [0, 1.42, 2.2], [0.3, 0, 0], [1.05, 0.85, 1]),
      ];
    for (const [x, z] of [
      [-0.4, 0.75],
      [0.4, 0.75],
      [-0.4, -0.95],
      [0.4, -0.95],
    ])
      parts.push(
        shape(sphere(0.3, 12, 8), hide, [x, 1.05, z], [0, 0, 0], [0.8, 1.3, 1]),
        stick([x, 1, z], [x, 0.5, z + 0.05], 0.19, 0.12, hide),
        stick([x, 0.52, z + 0.05], [x, 0.1, z], 0.12, 0.1, darkHide),
        shape(cylinder(0.12, 0.15, 0.16, 10), '#24212a', [x, 0.06, z + 0.02]),
      );
    for (const side of [-1, 1]) {
      const horn = [
        [0.16, 1.93, 1.7],
        [0.55, 2.02, 1.55],
        [0.88, 2.12, 1.25],
        [1, 2.32, 0.92],
        [0.92, 2.52, 0.66],
      ];
      for (let i = 0; i < 4; i++)
        parts.push(
          stick(
            [side * horn[i][0], ...horn[i].slice(1)],
            [side * horn[i + 1][0], ...horn[i + 1].slice(1)],
            0.1 - i * 0.022,
            0.08 - i * 0.022,
            i > 2 ? '#2f2b30' : '#8d8478',
          ),
        );
      parts.push(
        shape(sphere(0.2, 10, 8), darkHide, [side * 0.42, 1.76, 1.6], [0, side * 0.5, side * -0.35], [1.2, 0.5, 0.35]),
        shape(sphere(0.045, 8, 6), '#0d0b0e', [side * 0.27, 1.78, 1.98]),
        shape(sphere(0.035, 6, 5), '#1a171c', [side * 0.09, 1.46, 2.42]),
      );
    }
    parts.push(
      stick([0, 1.7, -1.45], [0, 0.9, -1.62], 0.05, 0.03, darkHide),
      shape(sphere(0.09, 8, 6), '#1d1a20', [0, 0.8, -1.62], [0, 0, 0], [1, 1.8, 1]),
    );
    return shadeByHeight(mergeShapes(parts), 0.4, 1.7, 0.68);
  },

  bananaPlant: () => {
    const sheet = createSheet();
    for (let i = 0; i < 9; i++) {
      const isYoung = i > 6;
      addBlade(sheet, [0, 1.9, 0], {
        angle: i * 2.4,
        lean: isYoung ? 0.5 : 1.7 + hashNoise(i, 1) * 0.4,
        rise: isYoung ? 1.9 : 1.7 + hashNoise(i, 4) * 0.5,
        droop: isYoung ? 0.2 : 1.7 + hashNoise(i, 7) * 0.7,
        width: isYoung ? 0.35 : 0.62,
        color: i % 2 ? '#6fbf4a' : '#54a63e',
        tipColor: i % 3 ? '#86cc55' : '#a9b852',
        steps: 7,
        widest: 0.45,
        rootShade: 0.6,
      });
    }
    return mergeShapes([
      shape(cylinder(0.12, 0.21, 2.2, 10), '#9aa85c', [0, 1, 0]),
      ...[0, 1, 2].map((i) =>
        shape(cylinder(0.145 + i * 0.022, 0.16 + i * 0.022, 0.5, 10), i % 2 ? '#8a7a48' : '#a9b068', [0, 1.5 - i * 0.6, 0]),
      ),
      sheet.finish(),
    ]);
  },

  riceSeedling: () => {
    const sheet = createSheet();
    for (let i = 0; i < 6; i++)
      addBlade(sheet, [Math.cos(i * 1.05) * 0.06, 0, Math.sin(i * 1.05) * 0.06], {
        angle: i * 1.05,
        lean: 0.14 + hashNoise(i, 1) * 0.16,
        rise: 0.62 + hashNoise(i, 3) * 0.24,
        droop: 0.1,
        width: 0.055,
        color: i % 2 ? '#8ccf4e' : '#5fae3c',
        steps: 2,
      });
    return sheet.finish();
  },

  pennant: (color) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute([-0.2, 0, 0, 0, -0.52, 0.03, 0.2, 0, 0], 3));
    geometry.computeVertexNormals();
    return shape(geometry, color);
  },

  bambooPole: (height = 5.4, color = '#c2a35c') =>
    mergeShapes([
      shape(cylinder(0.05, 0.08, height, 6), color, [0, height / 2, 0]),
      ...[1, 2, 3, 4].map((i) => shape(cylinder(0.085, 0.085, 0.06, 6), '#8f7638', [0, (i * height) / 5, 0])),
    ]),

  flowerArch: (flowerColors) => {
    const sheet = createSheet(),
      random = seededRandom(5),
      BLOSSOMS = 190;
    for (let i = 0; i < BLOSSOMS; i++) {
      const angle = ((i + random() * 0.8) / BLOSSOMS) * Math.PI,
        around = i * 2.39996,
        middle = [Math.cos(angle) * 4, Math.sin(angle) * 5.3 - 0.2, 0],
        out = unit([Math.cos(angle) * Math.cos(around), Math.sin(angle) * Math.cos(around), Math.sin(around)]);
      addBlossom(sheet, plus(middle, out, 0.24), out, 0.2 + random() * 0.13, flowerColors[i % flowerColors.length]);
    }
    addArchLeaves(sheet, random);
    return mergeShapes([
      shape(new THREE.TorusGeometry(1, 0.055, 8, 48, Math.PI), '#4f7a3a', [0, -0.2, 0], [0, 0, 0], [4, 5.3, 4]),
      sheet.finish(),
    ]);
  },
};
