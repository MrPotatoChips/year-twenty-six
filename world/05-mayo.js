/* Mayo: Santacruzan at Pahiyas. Flower arches over the road, and houses hung with kiping. */
{
  const kiping = () => {
    const sheet = createSheet(),
      colors = ['#f04a8c', '#ffd23c', '#4fc45a', '#ff7a2c', '#ff3f3f', '#b45ae0'];
    for (let i = 0; i < 88; i++) {
      const row = i % 4,
        across = (Math.floor(i / 4) / 21) * 2 - 1,
        height = [1.85, 3.15, 3.5, 1.35][row] - Math.abs(Math.sin(across * 6)) * 0.22;
      addBlossom(sheet, [across * 1.95, height, 1.8 - (row === 3 ? 0.14 : 0)], [0, 0.25, 1], 0.17, colors[(i * 5 + row) % 6], {
        petals: 5,
      });
    }
    return sheet.finish();
  };

  WORLD_MONTHS[4] = {
    name: 'Mayo',
    place: 'Santacruzan at Pahiyas',
    busSign: 'LUCBAN', // on the jeeps, tricycles and buses

    // sky
    skyTop: '#3a8ddb',
    skyMiddle: '#9dd0ee',
    horizon: '#ffe9d2',
    sunColor: '#fff1c8',
    sunHeight: 0.22,
    stars: 0,
    mayon: 0,
    clouds: 0.8,
    ridges: 0.08,

    // light
    lightColor: '#fff0d6',
    lightStrength: 2.4,
    ambientColor: '#e8e0e4',
    ambientStrength: 1.5,
    fogDistance: 150,

    // land and road (dips are the ground beside the road; negative holds water)
    groundColor: '#78b84c',
    patchColor: '#9cc35a',
    road: 'stone',
    roadHills: 0.8,
    landHeight: 3,
    dipLeft: 0,
    dipRight: 0,
    terraces: 0,

    // what floats or falls in the air (stretch: 1 dust, 1.9 petals, 30 rain; blink: 1 fireflies)
    particleColor: '#ff7ab0',
    particleSize: 0.17,
    particleAmount: 0.4,
    particleStretch: 1.9,
    particleBlink: 0,
    wind: [0.8, -0.9, 0.3],

    build(month) {
      const archColors = [
        ['#ff5f9a', '#ffffff', '#ffd23c'],
        ['#ffffff', '#ff9ac4', '#ff4f6a'],
        ['#ffd23c', '#ff7a2c', '#ffffff'],
      ];
      archColors.forEach((colors, i) => {
        const distances = [14, 38, 62, 87, 112].filter((_, j) => j % 3 === i);
        month.addCopies(
          PROPS.flowerArch(colors),
          MATERIALS.solid,
          distances.map((distance) => ({ ...month.groundAt(distance, 0), y: roadY(month.startZ - distance), turn: 0 })),
        );
      });

      const houses = placeAll(month, [
        [10, -12.5],
        [21, 13],
        [33, -13],
        [45, 14],
        [57, -12.5],
        [68, 14],
        [81, -13],
        [93, 13],
        [105, -13],
        [118, 13],
      ]).map((spot) => ({ ...spot, scale: 1.45, turn: (spot.x > roadX(spot.z) ? -1 : 1) * 1.05 }));
      addHomes(
        month,
        houses.filter((_, i) => i % 2),
        'yellowHouse',
      );
      addHomes(
        month,
        houses.filter((_, i) => i % 2 === 0),
        'greenHouse',
      );
      month.addCopies(kiping(), MATERIALS.tree, houses, true, 0);

      addChurch(month, 74, -31, 1.2, 0.9);
      addCoconutPalms(month, 34, { near: 20 });
      addBananaPlants(month, 34, 9, 40);
      addFlowers(month, ['#ff5f9a', '#ffd23c', '#ffffff', '#ff7a2c'], 240, 3.3, 16, 0.7, 1.3);
      addGrass(month, 700);
      plantLoopEdges(month, PROPS.flower('#ff5f9a'));
    },
  };
}
