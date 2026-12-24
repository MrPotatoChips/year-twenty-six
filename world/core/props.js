/* Models that more than one month uses. A model only one month uses is in that month's file. */
const PROPS = {
  pine: (color = '#2c5d57') => {
    const parts = [shape(cylinder(0.14, 0.22, 1.4), '#5b4234', [0, 0.6, 0])];
    for (let i = 0; i < 5; i++) {
      const radius = 1.75 - i * 0.32,
        y = 1.6 + i * 1.05;
      parts.push(
        shape(
          cone(radius, 1.75, 9),
          i % 2 ? color : '#' + toColor(color).offsetHSL(0, 0, 0.03).getHexString(),
          [0, y, 0],
          [0, i, 0],
        ),
      );
    }
    return mergeShapes(parts);
  },

  tree: (leafColors, seed = 1, trunk = '#5a4030') => {
    const random = seededRandom(seed),
      parts = [
        stick([0, 0, 0], [0.15, 2.2, 0], 0.3, 0.2, trunk),
        stick([0.15, 2.1, 0], [-1.1, 3.7, 0.3], 0.17, 0.09, trunk),
        stick([0.15, 2.1, 0], [1.2, 3.8, -0.3], 0.17, 0.09, trunk),
        stick([0.1, 2, 0], [0.1, 4, 0.9], 0.14, 0.08, trunk),
      ];
    for (let i = 0; i < 13; i++) {
      const angle = i * 2.4,
        spread = i < 9 ? 1.75 : 0.7;
      parts.push(
        shape(lumpyBall(0.85 + random() * 0.55, i + seed), leafColors[i % leafColors.length], [
          Math.cos(angle) * spread * (0.5 + random() * 0.7),
          3.6 + random() * 1.3 + (i > 8 ? 1 : 0),
          Math.sin(angle) * spread * (0.5 + random() * 0.7),
        ]),
      );
    }
    return mergeShapes(parts);
  },

  coconutPalm: () => {
    const parts = [];
    let trunkTop = [0, 0, 0];
    for (let i = 0; i < 8; i++) {
      const next = [0.05 * i * i * 0.55, (i + 1) * 0.85, 0];
      parts.push(stick(trunkTop, next, 0.24 - i * 0.014, 0.19 - i * 0.012, i % 2 ? '#a07a55' : '#8b6847'));
      trunkTop = next;
    }
    for (let i = 0; i < 9; i++) {
      const angle = i * 0.7;
      let from = trunkTop;
      for (let segment = 0; segment < 4; segment++) {
        const distance = 0.8 * (segment + 1),
          y = trunkTop[1] + 0.55 * (segment + 1) * 0.6 - 0.2 * (segment + 1) ** 2,
          to = [trunkTop[0] + Math.cos(angle) * distance, y, Math.sin(angle) * distance];
        const geometry = cone(0.36 - segment * 0.05, 1, 4),
          start = new THREE.Vector3(...from),
          end = new THREE.Vector3(...to),
          direction = end.clone().sub(start),
          rotation = new THREE.Euler().setFromQuaternion(
            new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.clone().normalize()),
          );
        parts.push(
          shape(
            geometry,
            ['#3f9a50', '#5fb456', '#2f8748'][i % 3],
            start.add(end).multiplyScalar(0.5).toArray(),
            [rotation.x, rotation.y, rotation.z],
            [1, direction.length() * 1.25, 0.8],
          ),
        );
        from = to;
      }
    }
    for (let i = 0; i < 3; i++)
      parts.push(
        shape(facetedBall(0.2), '#6b4a2c', [trunkTop[0] + Math.cos(i * 2) * 0.25, trunkTop[1] - 0.2, Math.sin(i * 2) * 0.25]),
      );
    return mergeShapes(parts);
  },

  rock: (color) => mergeShapes([shape(lumpyBall(1, 7), color, [0, 0.3, 0], [0, 0, 0], [1.2, 0.8, 1])]),

  grassTuft: (color, secondColor = color) =>
    mergeShapes(
      [0, 1, 2, 3, 4].map((i) =>
        shape(
          cone(0.045, 0.6 + hashNoise(i, 3) * 0.4, 3),
          i % 2 ? color : secondColor,
          [Math.cos(i * 1.3) * 0.13, 0.32, Math.sin(i * 1.3) * 0.13],
          [Math.sin(i * 1.3) * 0.3, 0, -Math.cos(i * 1.3) * 0.3],
        ),
      ),
    ),

  flower: (petalColor, centerColor = '#f4bc30') =>
    mergeShapes([
      shape(cylinder(0.018, 0.025, 0.55, 3), '#4c9440', [0, 0.27, 0]),
      ...[0, 1, 2, 3, 4].map((i) =>
        shape(
          facetedBall(0.09, 0),
          petalColor,
          [Math.cos(i * 1.257) * 0.12, 0.58, Math.sin(i * 1.257) * 0.12],
          [0, 0, 0],
          [1, 0.45, 1],
        ),
      ),
      shape(facetedBall(0.07, 0), centerColor, [0, 0.61, 0]),
    ]),

  ripeRice: () =>
    mergeShapes(
      [-1, 0, 1, 2].flatMap((i) => {
        const x = i * 0.12,
          z = (i % 2) * 0.14;
        return [
          shape(cylinder(0.014, 0.02, 1, 3), '#cda23c', [x, 0.5, z], [0, 0, -0.06 * i]),
          shape(cone(0.065, 0.42, 4), i % 2 ? '#f3cb62' : '#e2ae42', [x + 0.06 * i * 0.8, 1.12, z], [0, 0, -0.16 * i]),
        ];
      }),
    ),

  kubo: (roofColor = '#a8834a') =>
    mergeShapes([
      ...[-1.35, 0, 1.35].flatMap((x) => [-1.05, 1.05].map((z) => shape(cylinder(0.09, 0.1, 1.5, 6), '#6b4a2c', [x, 0.6, z]))),
      shape(box(3.3, 0.14, 2.7), '#8a6236', [0, 1.3, 0]),
      shape(box(3, 1.5, 2.4), '#d6af6c', [0, 2.1, 0]),
      ...[-1, -0.5, 0, 0.5, 1].map((x) => shape(box(0.05, 1.5, 2.46), '#a87f44', [x * 1.4, 2.1, 0])),
      shape(new THREE.CylinderGeometry(1.15, 3, 1.9, 4, 1), roofColor, [0, 3.6, 0], [0, Math.PI / 4, 0], [1, 1, 0.86]),
      shape(new THREE.CylinderGeometry(0.12, 1.3, 0.7, 4, 1), '#8a6632', [0, 4.8, 0], [0, Math.PI / 4, 0], [1.1, 1, 0.8]),
      shape(box(0.7, 1.2, 0.06), '#5b3c22', [0, 1.95, 1.23]),
      ...[0, 1, 2, 3].map((i) => shape(box(0.9, 0.07, 0.22), '#8a6038', [0, 0.25 + i * 0.3, 2.15 - i * 0.24])),
    ]),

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

  house: (wallColor, trimColor) =>
    mergeShapes([
      shape(box(3.4, 1.7, 3), '#d8cbb4', [0, 0.85, 0]),
      shape(box(3.7, 1.7, 3.3), wallColor, [0, 2.55, 0]),
      shape(box(3.8, 0.16, 3.4), trimColor, [0, 1.72, 0]),
      shape(box(3.8, 0.16, 3.4), trimColor, [0, 3.35, 0]),
      shape(new THREE.CylinderGeometry(1, 3.1, 1.3, 4, 1), '#9a4a34', [0, 4.05, 0], [0, Math.PI / 4, 0]),
      shape(box(0.8, 1.3, 0.08), '#5b3a26', [0, 0.68, 1.52]),
    ]),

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
        shape(cylinder(3.1, 3.1, 0.8, 20), stoneColor, [0, 7.6, 0.1], [Math.PI / 2, 0, 0]),
        shape(box(9.4, 0.35, 1.1), trimColor, [0, 7.5, 0.1]),
        shape(box(9.4, 0.25, 1.1), trimColor, [0, 4.1, 0.1]),
      ];
    for (const x of [-4.3, -2.1, 2.1, 4.3]) parts.push(shape(cylinder(0.28, 0.32, 7.4, 8), trimColor, [x, 3.7, 0.6]));
    for (let i = 0; i < 4; i++)
      parts.push(
        shape(cylinder(2.1 - i * 0.25, 2.2 - i * 0.25, 3, 8), stoneColor, [7.4, 1.5 + i * 3, -0.6]),
        shape(cylinder(2.35 - i * 0.25, 2.35 - i * 0.25, 0.3, 8), trimColor, [7.4, 3 + i * 3, -0.6]),
      );
    parts.push(shape(cone(1.7, 2, 8), '#9a4f3a', [7.4, 13, -0.6]));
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
      shape(box(2, 1.35, 4.2), color, [0, 1.35, -0.5]),
      shape(box(2.15, 0.16, 4.7), '#eef1f4', [0, 2.65, -0.3]),
      shape(box(2.04, 0.62, 3.9), '#26304a', [0, 2.25, -0.5]),
      ...[-2.2, -1.2, -0.2, 0.8, 1.42].map((z) => shape(box(2.08, 0.66, 0.12), '#dfe4ea', [0, 2.25, z])),
      shape(box(1.5, 0.85, 1.5), '#dfe4ea', [0, 1.15, 2.2]),
      shape(box(0.84, 0.55, 0.08), '#5b626c', [0, 1.15, 2.95]),
      ...[-2, -1, 0, 1, 2].map((i) => shape(box(0.07, 0.5, 0.06), '#eef1f4', [i * 0.16, 1.15, 3])),
      ...[-1, 1].flatMap((side) => [
        shape(box(0.86, 0.44, 0.05), '#7fa3b8', [side * 0.47, 2.26, 1.5]),
        shape(box(0.42, 0.14, 1.2), color, [side * 0.92, 1.02, 2.1]),
      ]),
      shape(box(1.52, 0.1, 1.3), color, [0, 1.6, 2.15]),
      shape(box(2, 0.16, 0.14), '#c9d0d6', [0, 0.72, 3.02]),
      shape(box(2.06, 0.14, 4.24), '#ffd23c', [0, 1.6, -0.5]),
      shape(box(2.07, 0.1, 4.25), '#ffffff', [0, 1.35, -0.5]),
      shape(box(1.7, 0.42, 0.1), '#fff3d0', [0, 2.92, 1.7]),
      shape(box(1.35, 0.2, 0.12), '#d8262a', [0, 2.92, 1.72]),
      ...(wheels
        ? [
            [-0.95, 1.9],
            [0.95, 1.9],
            [-0.95, -1.6],
            [0.95, -1.6],
          ]
        : []
      ).flatMap(([x, z]) => [
        shape(cylinder(0.44, 0.44, 0.3, 12), '#22242c', [x, 0.44, z], [0, 0, Math.PI / 2]),
        shape(cylinder(0.2, 0.2, 0.33, 10), '#c9d0d6', [x, 0.44, z], [0, 0, Math.PI / 2]),
      ]),
      ...[0, 1, 2, 3, 4, 5].flatMap((i) =>
        [-1, 1].map((side) =>
          shape(box(0.04, 0.18, 0.4), ['#3fb56a', '#ffd23c', '#f04a8c'][i % 3], [side * 1.02, 1, -2.2 + i * 0.62]),
        ),
      ),
      stick([-0.7, 1.6, 2.6], [-0.8, 2.2, 2.7], 0.03, 0.02, '#dfe4ea'),
      stick([0.7, 1.6, 2.6], [0.8, 2.2, 2.7], 0.03, 0.02, '#dfe4ea'),
    ]),

  carabao: () => {
    const hide = '#625c68',
      darkHide = '#48434e',
      parts = [
        shape(sphere(1, 9, 7), hide, [0, 1.35, 0], [0, 0, 0], [0.72, 0.7, 1.35]),
        shape(sphere(0.45, 8, 6), hide, [0, 1.6, 1.5], [0.4, 0, 0], [0.8, 0.85, 1.2]),
        shape(sphere(0.25, 7, 5), darkHide, [0, 1.35, 2.02]),
      ];
    for (const [x, z] of [
      [-0.4, 0.8],
      [0.4, 0.8],
      [-0.4, -0.8],
      [0.4, -0.8],
    ])
      parts.push(shape(cylinder(0.17, 0.14, 1.05, 6), darkHide, [x, 0.5, z]));
    for (const side of [-1, 1])
      parts.push(
        stick([side * 0.2, 1.95, 1.4], [side * 0.85, 2.05, 1.15], 0.09, 0.07, '#d9ccb4'),
        stick([side * 0.85, 2.05, 1.15], [side * 1, 2.5, 0.85], 0.07, 0.02, '#d9ccb4'),
      );
    parts.push(stick([0, 1.6, -1.3], [0, 0.7, -1.55], 0.04, 0.03, darkHide));
    return mergeShapes(parts);
  },

  bananaPlant: () =>
    mergeShapes([
      shape(cylinder(0.13, 0.2, 2, 7), '#9aa85c', [0, 1, 0]),
      ...[0, 1, 2, 3, 4, 5, 6].flatMap((i) => {
        const angle = i * 0.9,
          x = Math.cos(angle),
          z = Math.sin(angle),
          leafColor = i % 2 ? '#6fbf4a' : '#54a63e';
        return [
          shape(
            sphere(1, 6, 4),
            leafColor,
            [x * 0.6, 2.6, z * 0.6],
            [z * 0.6, 0, -x * 0.6],
            [0.3, 0.85, 0.3].map((size, axis) => (axis === 1 ? size : size * 0.8)),
          ),
          shape(sphere(1, 6, 4), leafColor, [x * 1.35, 2.75, z * 1.35], [z * 1.9, 0, -x * 1.9], [0.26, 0.65, 0.26]),
        ];
      }),
    ]),

  riceSeedling: () =>
    mergeShapes(
      [0, 1, 2, 3, 4].map((i) =>
        shape(
          cone(0.045, 0.75, 3),
          i % 2 ? '#8ccf4e' : '#5fae3c',
          [Math.cos(i * 1.26) * 0.1, 0.36, Math.sin(i * 1.26) * 0.1],
          [Math.sin(i * 1.26) * 0.28, 0, -Math.cos(i * 1.26) * 0.28],
        ),
      ),
    ),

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

  flowerArch: (flowerColors) =>
    mergeShapes([
      ...Array.from(
        {
          length: 34,
        },
        (_, i) => {
          const angle = (i / 33) * Math.PI;
          return shape(lumpyBall(0.36, i, 0), flowerColors[i % flowerColors.length], [
            Math.cos(angle) * 4,
            Math.sin(angle) * 5.3 - 0.2,
            ((i % 2) - 0.5) * 0.3,
          ]);
        },
      ),
      ...Array.from(
        {
          length: 34,
        },
        (_, i) => {
          const angle = ((i + 0.5) / 33) * Math.PI;
          return shape(facetedBall(0.28, 0), i % 2 ? '#4a9a44' : '#66b152', [
            Math.cos(angle) * 4,
            Math.sin(angle) * 5.3 - 0.2,
            ((i % 2) - 0.5) * -0.35,
          ]);
        },
      ),
    ]),
};
