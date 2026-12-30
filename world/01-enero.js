/* Enero: Sinulog sa Cebu. Banderitas over the road, drums, a church and rows of homes. */
{
  const drum = () =>
    mergeShapes([
      shape(cylinder(0.42, 0.36, 0.8, 12), '#d8303a', [0, 0.5, 0]),
      shape(cylinder(0.44, 0.44, 0.08, 12), '#fff3dc', [0, 0.9, 0]),
      shape(cylinder(0.43, 0.43, 0.08, 12), '#ffd23c', [0, 0.5, 0]),
    ]);

  WORLD_MONTHS[0] = {
    name: 'Enero',
    place: 'Pista ng Sinulog',
    busSign: 'CEBU', // on the jeeps, tricycles and buses

    // sky
    skyTop: '#2f86d8',
    skyMiddle: '#8fcbf0',
    horizon: '#fbe9c6',
    sunColor: '#fff3c4',
    sunHeight: 0.24,
    stars: 0,
    mayon: 0,
    clouds: 0.8,
    ridges: 0.08,

    // light
    lightColor: '#fff2d8',
    lightStrength: 2.5,
    ambientColor: '#d6e8ee',
    ambientStrength: 1.5,
    fogDistance: 155,

    // land and road (dips are the ground beside the road; negative holds water)
    groundColor: '#7fb950',
    patchColor: '#b3b862',
    road: 'cobble',
    roadHills: 0.5,
    landHeight: 2,
    dipLeft: 0,
    dipRight: 0,
    terraces: 0,

    // what floats or falls in the air (stretch: 1 dust, 1.9 petals, 30 rain; blink: 1 fireflies)
    particleColor: '#ffc93a',
    particleSize: 0.17,
    particleAmount: 0.45,
    particleStretch: 1.9,
    particleBlink: 0,
    wind: [0.5, -1.3, 0.2],

    build(month) {
      addBanderitas(month, 8.5);
      addChurch(month, 104, 25, 1.25, -0.75);
      addHomes(
        month,
        placeAll(month, [
          [12, 14],
          [34, -14],
          [58, 15],
          [63, -17],
          [86, -14],
        ]),
      );
      addHomes(
        month,
        placeAll(month, [
          [22, -17, 1.2],
          [44, 18, 1.2],
          [112, -17, 1.2],
        ]),
        'yellowHouse',
      );
      addHomes(
        month,
        placeAll(month, [
          [74, 20, 1.2],
          [96, -20, 1.2],
        ]),
        'greenHouse',
      );

      addCoconutPalms(month, 44);
      addBananaPlants(month, 26);
      addGrass(month);
      addFlowers(month, FIESTA_COLORS, 90, 3.4, 18, 0.7, 1.2);
      const flagsOnLoops = month.loopEdges.map((spot) => ({ ...spot, y: spot.y + 0.5, tiltX: Math.PI, scale: 1 }));
      month.addCopies(PROPS.pennant('#ffcf2e'), MATERIALS.grass, flagsOnLoops, false);

      month.addCopies(
        makeSolid(drum(), [{ radius: 0.42, top: 0.94 }]),
        MATERIALS.solid,
        placeAll(month, [
          [16, 5.2, 1],
          [17, 6.2, 1.2],
          [40, -5.2, 1],
          [41, -6.1, 1.2],
          [64, 5.3, 1.1],
          [90, -5.4, 1.1],
        ]),
      );
    },
  };
}
