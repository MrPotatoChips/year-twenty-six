/* Setyembre: anihan, at ang unang parol ng Ber months. */
{
  const fence = () =>
    mergeShapes([
      shape(box(0.12, 1.1, 0.12), '#a98a68', [0, 0.55, 0]),
      shape(box(0.07, 0.1, 3), '#b89a76', [0, 0.85, 1.5]),
      shape(box(0.07, 0.1, 3), '#b89a76', [0, 0.45, 1.5]),
    ]);

  const haystack = () => {
    const straw = createSheet();
    addRoofRows(straw, [1.0, 1.0, 0.1], [0.12, 0.12, 2.75], {
      rows: 8,
      pieceWidth: 0.1,
      colors: ['#d9b04e', '#e8c468', '#c79a3c'],
      raggedness: 0.22,
      lift: 0.14,
    });
    return mergeShapes([
      straw.finish(),
      shape(cylinder(0.9, 1.15, 1.3, 20), '#d9b04e', [0, 0.6, 0]),
      shape(cone(1.3, 1.5, 20), '#e8c468', [0, 1.9, 0]),
    ]);
  };

  WORLD_MONTHS[8] = {
    name: 'Setyembre',
    place: 'Anihan at unang parol ng Ber months',
    busSign: 'CABANATUAN', // on the jeeps, tricycles and buses

    // sky
    skyTop: '#5f86b8',
    skyMiddle: '#e8c08e',
    horizon: '#ffc983',
    sunColor: '#ffedaa',
    sunHeight: 0.09,
    stars: 0,
    mayon: 0,
    clouds: 0.7,
    ridges: 0.06,

    // light
    lightColor: '#ffd698',
    lightStrength: 2.4,
    ambientColor: '#e8ccb0',
    ambientStrength: 1.4,
    fogDistance: 150,

    // land and road (dips are the ground beside the road; negative holds water)
    groundColor: '#d9ab48',
    patchColor: '#b9a044',
    road: 'dirt',
    roadHills: 1.2,
    landHeight: 3,
    dipLeft: 0,
    dipRight: 0,
    terraces: 0,

    // what floats or falls in the air (stretch: 1 dust, 1.9 petals, 30 rain; blink: 1 fireflies)
    particleColor: '#fff0b4',
    particleSize: 0.1,
    particleAmount: 0.35,
    particleStretch: 1,
    particleBlink: 0,
    wind: [0.8, 0.1, 0.2],

    build(month) {
      month.addCopies(PROPS.ripeRice(), MATERIALS.grass, month.scatter(4000, 4, 34, 0.7, 1.1, { curve: 1.15 }), false);
      month.addCopies(
        PROPS.ripeRice(),
        MATERIALS.grass,
        month.loopEdges.map((spot) => ({ ...spot, scale: spot.scale * 0.7 })),
        false,
      );
      const homes = placeAll(month, [
        [16, 13],
        [40, -13],
        [66, 14],
        [88, -14],
        [112, 13],
      ]);
      addHomes(month, homes);

      month.addCopies(
        makeSolid(haystack(), [{ radius: 1.35, hill: (r) => 2.7 * (1 - r) }]),
        MATERIALS.solid,
        month.scatter(26, 9, 45, 0.8, 1.3, { spacing: 3 }),
      );
      month.addCopies(
        PROPS.carabao(),
        MATERIALS.solid,
        placeAll(month, [
          [30, 9, 1.1, -1.1],
          [77, -9.5, 1.1, 0.7],
        ]),
      );
      addCoconutPalms(month, 36, { near: 15 });
      addBananaPlants(month, 14, 10, 30);

      const FENCE_LENGTH = 3,
        fences = [];
      for (const side of [-1, 1])
        for (let distance = 0; distance < MONTH_LENGTH; distance += FENCE_LENGTH) {
          const z = month.startZ - distance,
            isGap = (distance / FENCE_LENGTH) % 14 >= 9;
          if (!isGap)
            fences.push({
              x: roadX(z) + side * 3.3,
              z,
              y: roadY(z) - 0.1,
              turn: Math.atan2(roadX(z - FENCE_LENGTH) - roadX(z), -FENCE_LENGTH),
            });
        }
      month.addCopies(makeSolid(fence(), [{ half: [0.08, 1.5], at: [0, 1.5], top: 1.1 }]), MATERIALS.solid, fences);

      const parols = [],
        poles = [];
      for (let distance = 10, i = 0; distance < MONTH_LENGTH; distance += 13, i++) {
        const side = i % 2 ? 1 : -1,
          z = month.startZ - distance,
          x = roadX(z) + side * 4;
        poles.push({ x: x + side * 0.3, y: roadY(z) - 0.3, z, turn: 0 });
        if (!hidesPicture(distance, side)) parols.push({ x, y: roadY(z) + 3.7, z, scale: 0.72, turn: -side * 0.3 });
      }
      homes.forEach(({ x, y, z, turn }) =>
        parols.push({ x: x + Math.sin(turn) * 2.6, y: y + 3.4, z: z + Math.cos(turn) * 2.6, scale: 0.65, turn }),
      );
      month.addCopies(PROPS.bambooPole(5), MATERIALS.solid, poles);
      addParols(month, parols);
      addBirds(month, 13, -6, 20, 60);
    },
  };
}
