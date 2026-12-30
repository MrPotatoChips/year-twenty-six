/* Nobyembre: Undas. A cemetery full of candles and flowers. */
{
  const tomb = () => {
    const flowers = createSheet();
    for (let i = 0; i < 9; i++)
      addBlossom(
        flowers,
        [Math.cos(i * 2.4) * 0.12 * Math.sqrt(i + 1), 0.76, 0.1 + Math.sin(i * 2.4) * 0.15 * Math.sqrt(i + 1)],
        [Math.cos(i * 2.4) * 0.4, 1, Math.sin(i * 2.4) * 0.4],
        0.17,
        ['#ffd23c', '#ffffff', '#f58ac0'][i % 3],
      );
    return mergeShapes([
      shape(softBox(1.3, 0.6, 2.3, 0.06), '#eef0ee', [0, 0.3, 0]),
      shape(box(1.5, 0.12, 2.5), '#cfd4d4', [0, 0.64, 0]),
      shape(softBox(1.1, 1, 0.25, 0.07), '#f4f5f2', [0, 1.1, -1]),
      shape(box(0.13, 0.9, 0.13), '#e4e8e6', [0, 2, -1]),
      shape(box(0.55, 0.13, 0.13), '#e4e8e6', [0, 2.1, -1]),
      flowers.finish(),
    ]);
  };

  const candle = () => shape(cylinder(0.05, 0.06, 0.3, 6), '#fff6e0', [0, 0.15, 0]);

  const flame = () => shape(cone(0.045, 0.17, 5), '#ffd76a', [0, 0.39, 0]);

  WORLD_MONTHS[10] = {
    name: 'Nobyembre',
    place: 'Undas, sa liwanag ng kandila',
    busSign: 'MANILA', // on the jeeps, tricycles and buses

    // sky
    skyTop: '#0c1030',
    skyMiddle: '#2c2a60',
    horizon: '#6e5a86',
    sunColor: '#ffd0a0',
    sunHeight: 0.06,
    stars: 1,
    mayon: 0,
    clouds: 0,
    ridges: 0.1,

    // light
    lightColor: '#b4baf0',
    lightStrength: 1.7,
    ambientColor: '#7a7cc4',
    ambientStrength: 2.2,
    fogDistance: 125,

    // land and road (dips are the ground beside the road; negative holds water)
    groundColor: '#45694a',
    patchColor: '#3a5a50',
    road: 'stone',
    roadHills: 1,
    landHeight: 4,
    dipLeft: 0,
    dipRight: 0,
    terraces: 0,

    // what floats or falls in the air (stretch: 1 dust, 1.9 petals, 30 rain; blink: 1 fireflies)
    particleColor: '#ffd77a',
    particleSize: 0.19,
    particleAmount: 0.3,
    particleStretch: 1,
    particleBlink: 1,
    wind: [0.12, 0.14, 0.1],

    build(month) {
      const tombs = [],
        candles = [];
      for (const side of [-1, 1])
        for (let row = 0; row < 4; row++)
          for (let distance = 5; distance < MONTH_LENGTH; distance += 5.6) {
            const isEmpty = month.random() < 0.16,
              isBehindPicture = row === 0 && PICTURE_SPOTS.some((spot) => Math.abs(spot.distance - distance) < 4);
            if (isEmpty || isBehindPicture) continue;
            tombs.push({
              ...month.groundAt(distance, side * (8.5 + row * 4.4)),
              turn: -side * 1.45,
              scale: month.between(0.9, 1.15),
            });
          }
      month.addCopies(
        makeSolid(tomb(), [
          { half: [0.75, 1.25], top: 0.7 },
          { half: [0.55, 0.14], at: [0, -1], top: 1.6 },
        ]),
        MATERIALS.solid,
        tombs,
      );

      tombs.forEach(({ x, y, z }, i) => {
        for (let n = 0; n < (i % 3) + 2; n++)
          candles.push({
            x: x + month.between(-1.3, 1.3),
            y: y + (n ? 0 : 0.7),
            z: z + month.between(-0.7, 0.7),
            scale: month.between(0.9, 1.4),
          });
      });
      for (let distance = 1; distance < MONTH_LENGTH; distance += 1.5)
        for (const side of [-1, 1]) {
          const z = month.startZ - distance;
          candles.push({
            x: roadX(z) + side * 3.2 + month.between(-0.1, 0.1),
            y: roadY(z) + 0.02,
            z,
            scale: month.between(1, 1.5),
          });
        }
      month.loopEdges.forEach((spot) => candles.push({ ...spot, scale: 1.5 }));
      month.addCopies(candle(), MATERIALS.glowing, candles, false);
      month.addCopies(flame(), MATERIALS.glowing, candles, false, 0);
      candles.forEach(({ x, y, z, scale }, i) => {
        month.glow(x, y + 0.4 * scale, z, '#ffb04a', 1);
        if (i % 5 === 0) month.glow(x, y + 0.5, z, '#ff8a2c', 3);
      });

      addFlowers(month, ['#ffd23c', '#ffffff', '#f58ac0'], 230, 3.6, 24, 0.7, 1.1);
      addChurch(month, 66, 36, 1, -0.9);
      month.addCopies(
        PROPS.tree(['#3a6a4c', '#4a7d55', '#2f5a48'], 6),
        MATERIALS.tree,
        month.scatter(50, 25, 75, 1.2, 2.3, { spacing: 4 }),
      );
      addCoconutPalms(month, 18, { near: 24 });
      addGrass(month, 500, ['#4a7d50', '#5f925c']);
    },
  };
}
