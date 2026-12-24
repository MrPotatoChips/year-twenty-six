/* Agosto: Hagdan-hagdang Palayan ng Banaue. `terraces: 1` is what cuts the land into steps. */
{
  WORLD_MONTHS[7] = {
    name: 'Agosto',
    place: 'Hagdan-hagdang Palayan ng Banaue',
    busSign: 'BANAUE', // on the jeeps, tricycles and buses

    // sky
    skyTop: '#4a90c8',
    skyMiddle: '#aed3dc',
    horizon: '#f2efd2',
    sunColor: '#fff5d0',
    sunHeight: 0.24,
    stars: 0,
    mayon: 0,
    clouds: 1,
    ridges: 0.16,

    // light
    lightColor: '#fff2d2',
    lightStrength: 2.4,
    ambientColor: '#d4e4da',
    ambientStrength: 1.5,
    fogDistance: 170,

    // land and road (dips are the ground beside the road; negative holds water)
    groundColor: '#7fb046',
    patchColor: '#c9bd4e',
    road: 'stone',
    roadHills: 1.6,
    landHeight: 24,
    dipLeft: 0,
    dipRight: 0,
    terraces: 1,

    // what floats or falls in the air (stretch: 1 dust, 1.9 petals, 30 rain; blink: 1 fireflies)
    particleColor: '#ffffff',
    particleSize: 0.08,
    particleAmount: 0.15,
    particleStretch: 1,
    particleBlink: 0,
    wind: [0.5, 0.1, 0.2],

    build(month) {
      const heightChange = ({ x, z }, dx, dz) => Math.abs(groundHeight(x + dx, z + dz) - groundHeight(x - dx, z - dz));
      const onFlatSteps = (spots) =>
        spots.filter((spot) => heightChange(spot, 0.6, 0) < 0.35 && heightChange(spot, 0, 0.6) < 0.35);

      month.addCopies(
        PROPS.riceSeedling(),
        MATERIALS.grass,
        onFlatSteps(month.scatter(5200, 6, 44, 0.5, 0.85, { curve: 1 })),
        false,
      );
      month.addCopies(PROPS.ripeRice(), MATERIALS.grass, onFlatSteps(month.scatter(1700, 9, 50, 0.35, 0.55)), false);
      addGrass(month, 500);

      addHomes(
        month,
        onFlatSteps(
          placeAll(month, [
            [24, -15],
            [28, 23],
            [48, 17],
            [64, -25],
            [72, 27],
            [90, 16],
            [100, -17],
            [104, -23],
            [118, 24],
          ]),
        ),
      );
      month.addCopies(
        PROPS.tree(['#4f8f3f', '#69a84c', '#3f7a3a'], 4),
        MATERIALS.tree,
        onFlatSteps(month.scatter(90, 24, 100, 0.8, 1.5, { spacing: 5 })),
      );
      addBananaPlants(month, 8, 9, 30);
      month.addCopies(PROPS.rock('#8f948a'), MATERIALS.solid, month.scatter(30, 4, 12, 0.25, 0.7));
      plantLoopEdges(month, PROPS.riceSeedling());
      month.addCopies(PROPS.carabao(), MATERIALS.solid, placeAll(month, [[58, -9, 1.05, 0.9]]));
      addBirds(month, 7, 6, 24, 70);
    },
  };
}
