/* Pebrero: Panagbenga sa Baguio. Pines, flowers, flower arches and strawberry fields. */
{
  const strawberryPlant = () =>
    mergeShapes([
      ...[0, 1, 2, 3, 4].map((i) =>
        shape(
          facetedBall(0.17, 0),
          i % 2 ? '#4a9a3c' : '#66b04c',
          [Math.cos(i * 1.26) * 0.16, 0.2, Math.sin(i * 1.26) * 0.16],
          [0, i, 0],
          [1, 0.7, 1],
        ),
      ),
      ...[0, 1, 2].map((i) =>
        shape(cone(0.075, 0.15, 5), '#ee2f40', [Math.cos(i * 2.1) * 0.28, 0.12, Math.sin(i * 2.1) * 0.28], [Math.PI, 0, 0]),
      ),
    ]);

  WORLD_MONTHS[1] = {
    name: 'Pebrero',
    place: 'Panagbenga sa malamig na Baguio',
    busSign: 'BAGUIO', // on the jeeps, tricycles and buses

    // sky
    skyTop: '#6a92bd',
    skyMiddle: '#b3cbd8',
    horizon: '#e9eee8',
    sunColor: '#fff4dc',
    sunHeight: 0.14,
    stars: 0,
    mayon: 0,
    clouds: 1,
    ridges: 0.15,

    // light
    lightColor: '#fff0dc',
    lightStrength: 1.9,
    ambientColor: '#cbdde4',
    ambientStrength: 1.7,
    fogDistance: 105,

    // land and road (dips are the ground beside the road; negative holds water)
    groundColor: '#5f9a4c',
    patchColor: '#80ad5a',
    road: 'stone',
    roadHills: 2,
    landHeight: 9,
    dipLeft: 0,
    dipRight: 0,
    terraces: 0,

    // what floats or falls in the air (stretch: 1 dust, 1.9 petals, 30 rain; blink: 1 fireflies)
    particleColor: '#ff9dc0',
    particleSize: 0.15,
    particleAmount: 0.3,
    particleStretch: 1.9,
    particleBlink: 0,
    wind: [0.8, -0.7, 0.3],

    build(month) {
      const flowerColors = ['#f0528a', '#ffd84f', '#ffffff', '#ff7a3c', '#a05ad0'];
      month.addCopies(PROPS.pine('#2f6b52'), MATERIALS.tree, month.scatter(150, 10.5, 75, 0.9, 2.2, { spacing: 3.4 }));
      addFlowers(month, flowerColors, 360, 3.3, 22, 0.8, 1.5, { curve: 1.6 });
      plantLoopEdges(month, PROPS.flower('#f0528a'));
      addGrass(month, 700);

      const strawberries = [];
      for (const side of [-1, 1])
        for (let row = 0; row < 7; row++)
          for (let distance = 78; distance < 128; distance += 0.8) {
            strawberries.push({ ...month.groundAt(distance, side * (9 + row * 1.5)), scale: month.between(0.9, 1.25) });
          }
      month.addCopies(strawberryPlant(), MATERIALS.grass, strawberries, false);

      for (const distance of [18, 63])
        month.addCopies(PROPS.flowerArch(flowerColors), MATERIALS.solid, [{ ...month.groundAt(distance, 0), turn: 0 }]);
      addHomes(
        month,
        placeAll(month, [
          [40, 17, 1.2],
          [70, -18, 1.2],
        ]),
        'yellowHouse',
      );
      addHomes(month, placeAll(month, [[46, -16, 1.2]]), 'greenHouse');
      month.addCopies(PROPS.rock('#9aa39c'), MATERIALS.solid, month.scatter(26, 5, 40, 0.3, 1.1));
    },
  };
}
