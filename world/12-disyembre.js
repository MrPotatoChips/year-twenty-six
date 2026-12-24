/* Disyembre: Simbang Gabi. Parols and strings of lights all the way to the church at the end of the road. */
{
  const BULB_COLORS = ['#ffd257', '#ff5d4a', '#63b6ff', '#7be08a'];
  const LANTERN_COLORS = ['#ff3f4f', '#ffd23c', '#3fd07a', '#3fa0ff', '#ff5ac8', '#ffffff'];

  /* parols on bamboo poles, with a string of lights across the road between each pair */
  function lightTheRoad(month, parols, bulbsByColor) {
    const poles = [],
      wire = [],
      BULBS = 14,
      SPACING = 8;
    for (const side of [-1, 1])
      for (let distance = 4, row = 0; distance < MONTH_LENGTH; distance += SPACING, row++) {
        const z = month.startZ - distance,
          x = roadX(z) + side * 4,
          y = roadY(z);
        poles.push({ x: x + side * 0.25, y: y - 0.4, z, turn: 0 });
        if (!hidesPicture(distance, side)) parols.push({ x, y: y + 3.7, z, scale: 0.85, turn: -side * 0.35 });
        if (side > 0) continue; // the string starts from the left pole
        const pointAlong = (across) => ({ x: x + across * 8, y: y + 5.1 - Math.sin(across * Math.PI) * 0.9, z });
        for (let i = 0; i <= BULBS; i++) {
          const bulb = { ...pointAlong(i / BULBS), scale: 1.1 },
            color = (i + row) % 4;
          bulbsByColor[color].push(bulb);
          month.glow(bulb.x, bulb.y, bulb.z, BULB_COLORS[color], 1);
          if (i) {
            const previous = pointAlong(i / BULBS - 1 / BULBS);
            wire.push(previous.x, previous.y, z, bulb.x, bulb.y, z);
          }
        }
      }
    month.addCopies(PROPS.bambooPole(5.5), MATERIALS.solid, poles);
    addLines(month, wire, '#2a2a3a');
  }

  /* the giant San Fernando lantern: rings of bulbs that spin in opposite directions */
  function addGiantLantern(month, distance, side) {
    const spot = month.groundAt(distance, side),
      lantern = new THREE.Group(),
      rings = [];
    for (let ring = 1; ring < 9; ring++) {
      const bulbCount = 8 + ring * 4;
      const bulbs = Array.from({ length: bulbCount }, (_, i) => {
        const angle = (i / bulbCount) * 6.2832;
        return shape(facetedBall(0.06 + ring * 0.014, 0), LANTERN_COLORS[(ring + Math.floor(i / 3)) % 6], [
          Math.cos(angle) * ring * 0.36,
          Math.sin(angle) * ring * 0.36,
          0,
        ]);
      });
      const mesh = new THREE.Mesh(mergeShapes(bulbs), MATERIALS.glowing);
      lantern.add(mesh);
      rings.push(mesh);
    }
    const star = new THREE.Mesh(PROPS.parol('#ff3f4f', '#ffe27a'), MATERIALS.glowing);
    star.scale.setScalar(1.9);
    star.position.z = 0.12;
    lantern.add(star);
    lantern.position.set(spot.x, spot.y + 4.7, spot.z);
    lantern.rotation.y = side > 0 ? -0.55 : 0.55;
    lantern.scale.setScalar(1.25);
    month.group.add(lantern);
    month.addCopies(
      PROPS.bambooPole(5),
      MATERIALS.solid,
      [-1.6, 1.6].map((offset) => ({ ...spot, x: spot.x + offset, z: spot.z - 0.9, scale: 1 })),
    );
    month.onFrame((time) => rings.forEach((ring, i) => (ring.rotation.z = Math.floor(time * 3) * 0.13 * (i % 2 ? 1 : -1))));
    month.glow(spot.x, spot.y + 4.7, spot.z - 0.5, '#ff7a4a', 3);
  }

  function addChurchAtTheEnd(month) {
    const z = month.startZ - MONTH_LENGTH - 42,
      spots = [{ x: roadX(z), y: roadY(z) - 0.3, z, scale: 1.7, turn: 0 }];
    month.addCopies(PROPS.church(), MATERIALS.solid, spots);
    month.addCopies(PROPS.churchWindows(), MATERIALS.glowing, spots, false, 0);
  }

  WORLD_MONTHS[11] = {
    name: 'Disyembre',
    place: 'Simbang Gabi at mga parol',
    busSign: 'SAN FERNANDO', // on the jeeps, tricycles and buses

    // sky
    skyTop: '#081034',
    skyMiddle: '#1f2f6a',
    horizon: '#665a8e',
    sunColor: '#ffcf96',
    sunHeight: 0.05,
    stars: 1,
    mayon: 0,
    clouds: 0,
    ridges: 0.09,

    // light
    lightColor: '#b8c0f4',
    lightStrength: 1.7,
    ambientColor: '#7c84cc',
    ambientStrength: 2.2,
    fogDistance: 140,

    // land and road (dips are the ground beside the road; negative holds water)
    groundColor: '#4a7050',
    patchColor: '#43604e',
    road: 'cobble',
    roadHills: 0.8,
    landHeight: 3,
    dipLeft: 0,
    dipRight: 0,
    terraces: 0,

    // what floats or falls in the air (stretch: 1 dust, 1.9 petals, 30 rain; blink: 1 fireflies)
    particleColor: '#ffd98a',
    particleSize: 0.1,
    particleAmount: 0.2,
    particleStretch: 1,
    particleBlink: 1,
    wind: [0.2, 0.1, 0.1],

    build(month) {
      const parols = [],
        bulbsByColor = BULB_COLORS.map(() => []);
      lightTheRoad(month, parols, bulbsByColor);

      const homes = placeAll(month, [
        [14, 13],
        [24, -14],
        [44, -14],
        [46, 15],
        [66, -13],
        [70, 15],
        [90, 14],
        [92, -15],
        [114, -14],
        [116, 14],
      ]);
      addHomes(
        month,
        homes.filter((_, i) => i % 3),
      );
      addHomes(
        month,
        homes.filter((_, i) => i % 3 === 0),
        'yellowHouse',
      );
      homes.forEach(({ x, y, z, turn }) =>
        parols.push({ x: x + Math.sin(turn) * 3, y: y + 3.9, z: z + Math.cos(turn) * 3, scale: 0.9, turn }),
      );
      month.loopEdges
        .filter((_, i) => i % 9 === 0)
        .forEach((spot) => parols.push({ ...spot, y: spot.y + 1.2, scale: 0.6, turn: 0 }));
      addParols(month, parols);

      month.loopEdges.forEach((spot, i) => {
        bulbsByColor[i % 4].push({ ...spot, y: spot.y + 0.12 });
        month.glow(spot.x, spot.y + 0.12, spot.z, BULB_COLORS[i % 4], 1);
      });
      bulbsByColor.forEach((bulbs, i) =>
        month.addCopies(shape(facetedBall(0.085, 0), BULB_COLORS[i]), MATERIALS.glowing, bulbs, false, 0),
      );

      addChurch(month, 34, 27, 1.15, -0.6);
      addCoconutPalms(month, 40, { near: 17 });
      addBananaPlants(month, 18, 10, 26);
      addGrass(month, 700, ['#4a7d50', '#5f925c']);
      addChurchAtTheEnd(month);
      addGiantLantern(month, 58, 14);
      addGiantLantern(month, 104, -15);
      addGiantLantern(month, 82, 17);
    },
  };
}
