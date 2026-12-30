/* Hunyo: palayan at Mayon. Flooded rice fields, carabaos and the first rain. The volcano itself is drawn in core/sky.js. */
{
  WORLD_MONTHS[5] = {
    name: 'Hunyo',
    place: 'Unang ulan sa tanaw ng Mayon',
    busSign: 'LEGAZPI', // on the jeeps, tricycles and buses

    // sky
    skyTop: '#557a98',
    skyMiddle: '#a0bcc8',
    horizon: '#dde9e2',
    sunColor: '#fff6dc',
    sunHeight: 0.2,
    stars: 0,
    mayon: 1,
    clouds: 0.9,
    ridges: 0.04,

    // light
    lightColor: '#fff4e0',
    lightStrength: 1.8,
    ambientColor: '#cfe0e4',
    ambientStrength: 1.8,
    fogDistance: 108,

    // land and road (dips are the ground beside the road; negative holds water)
    groundColor: '#6aa348',
    patchColor: '#86b552',
    road: 'dirt',
    roadHills: 0,
    landHeight: 0.7,
    dipLeft: -1.25,
    dipRight: -1.25,
    terraces: 0,
    flooded: true,

    // what floats or falls in the air (stretch: 1 dust, 1.9 petals, 30 rain; blink: 1 fireflies)
    particleColor: '#e8f6fb',
    particleSize: 0.75,
    particleAmount: 0.8,
    particleStretch: 30,
    particleBlink: 0,
    wind: [0.6, -17, 0],

    build(month) {
      const FIELD_LENGTH = 26,
        seedlings = [],
        fieldWalls = [];
      for (const side of [-1, 1])
        for (let row = 0; row < 22; row++) {
          const fromRoad = 6.2 + row * 1.25;
          if (row % 7 === 6) continue; // a gap to walk through
          for (let distance = 0; distance < MONTH_LENGTH; distance += 0.95) {
            if (distance % FIELD_LENGTH < 1.6) continue;
            const z = month.startZ - distance,
              x = roadX(z) + side * (fromRoad + month.between(-0.1, 0.1));
            seedlings.push({ x, z, y: Math.max(groundHeight(x, z) - 0.05, -1), scale: month.between(0.9, 1.25) });
          }
        }
      month.addCopies(PROPS.riceSeedling(), MATERIALS.grass, seedlings, false);

      for (const side of [-1, 1])
        for (let distance = 0.8; distance < MONTH_LENGTH; distance += FIELD_LENGTH) {
          const z = month.startZ - distance;
          fieldWalls.push({ x: roadX(z) + side * 20, y: -0.95, z, turn: 0 });
        }
      month.addCopies(
        makeSolid(shape(box(33, 0.5, 1.1), '#8a9a4c', [0, 0.2, 0]), [{ half: [16.5, 0.55], top: 0.45 }]),
        MATERIALS.solid,
        fieldWalls,
      );
      month.addCopies(PROPS.grassTuft('#7cb84a', '#9ccc5c'), MATERIALS.grass, month.scatter(420, 3, 5, 0.6, 1.2), false);
      plantLoopEdges(month, PROPS.grassTuft('#7cb84a'));

      const aboveWater = (spots) => spots.map((spot) => ({ ...spot, y: Math.max(spot.y, -0.8) }));
      month.addCopies(
        PROPS.carabao(),
        MATERIALS.solid,
        aboveWater(
          placeAll(month, [
            [18, 11, 1.1, -0.7],
            [44, -10.5, 1.15, 1.2],
            [70, 13, 1.1, 2.4],
            [96, -12, 1.15, 0.4],
          ]),
        ),
      );
      addHomes(
        month,
        aboveWater(
          placeAll(month, [
            [34, 21],
            [60, -23],
            [106, 22],
          ]),
        ),
      );
      month.addCopies(
        PROPS.coconutPalm(),
        MATERIALS.tree,
        aboveWater(month.scatter(30, 18, 70, 0.9, 1.45, { lowest: -3, spacing: 4 })),
      );
      addBirds(month, 7, 6, 15, 50, '#ffffff');
    },
  };
}
