/* Marso: Chocolate Hills ng Bohol. */
{
  const chocolateHill = () => {
    const profile = [];
    for (let i = 0; i <= 20; i++) {
      const progress = i / 20;
      profile.push(
        new THREE.Vector2(Math.max(0.01, 1 - progress), (0.92 * (1 - Math.cos(Math.PI * Math.min(1, progress * 1.15)))) / 2),
      );
    }
    const hill = shape(new THREE.LatheGeometry(profile, 40), '#ffffff'),
      positions = hill.attributes.position,
      colors = hill.attributes.color,
      grassColor = toColor('#7f9244'),
      earthColor = toColor('#8f6238'),
      color = new THREE.Color();
    for (let i = 0; i < positions.count; i++) {
      color
        .copy(grassColor)
        .lerp(earthColor, smoothstep(0.06, 0.4, positions.getY(i)))
        .multiplyScalar(0.78 + 0.44 * noise(positions.getX(i) * 7 + 20, positions.getZ(i) * 7 + 20));
      colors.setXYZ(i, color.r, color.g, color.b);
    }
    return hill;
  };

  WORLD_MONTHS[2] = {
    name: 'Marso',
    place: 'Chocolate Hills ng Bohol',
    busSign: 'TAGBILARAN', // on the jeeps, tricycles and buses

    // sky
    skyTop: '#3f8fd6',
    skyMiddle: '#a4d0e8',
    horizon: '#fae5c0',
    sunColor: '#fff2c8',
    sunHeight: 0.2,
    stars: 0,
    mayon: 0,
    clouds: 0.9,
    ridges: 0.05,

    // light
    lightColor: '#ffeccb',
    lightStrength: 2.5,
    ambientColor: '#dfe4da',
    ambientStrength: 1.5,
    fogDistance: 165,

    // land and road (dips are the ground beside the road; negative holds water)
    groundColor: '#8fa548',
    patchColor: '#b0924e',
    road: 'dirt',
    roadHills: 1.6,
    landHeight: 2.4,
    dipLeft: 0,
    dipRight: 0,
    terraces: 0,

    // what floats or falls in the air (stretch: 1 dust, 1.9 petals, 30 rain; blink: 1 fireflies)
    particleColor: '#fff0c8',
    particleSize: 0.08,
    particleAmount: 0.2,
    particleStretch: 1,
    particleBlink: 0,
    wind: [0.7, 0.1, 0.2],

    build(month) {
      const hills = [],
        distanceBetween = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
      for (let tries = 0; hills.length < 52 && tries < 1500; tries++) {
        const scale = month.between(6, 13),
          side = (tries % 2 ? 1 : -1) * (scale + 9 + 75 * month.random() ** 1.5);
        const hill = month.groundAt(month.between(2, MONTH_LENGTH - 2), side);
        if (hills.some((other) => distanceBetween(other, hill) < (other.scale + scale) * 0.72)) continue;
        hills.push({ ...hill, y: hill.y - 0.7, scale, stretchY: month.between(0.85, 1.1) });
      }
      const heightOfHill = (r) => (0.92 * (1 - Math.cos(Math.PI * Math.min(1, (1 - r) * 1.15)))) / 2;
      month.addCopies(makeSolid(chocolateHill(), [{ radius: 1, hill: heightOfHill }]), MATERIALS.solid, hills);

      const awayFromHills = (spots) =>
        spots.filter((spot) => !hills.some((hill) => distanceBetween(hill, spot) < hill.scale * 0.78));
      month.addCopies(PROPS.coconutPalm(), MATERIALS.tree, awayFromHills(month.scatter(22, 12, 60, 0.8, 1.2, { spacing: 3 })));
      month.addCopies(
        PROPS.tree(['#5c9445', '#78ad50', '#4a8040'], 3),
        MATERIALS.tree,
        awayFromHills(month.scatter(60, 15, 70, 0.5, 0.95, { spacing: 3 })),
      );
      addGrass(month, 1000, ['#a8a850', '#c2b45c']);
      addFlowers(month, ['#ffb03c'], 220, 3.3, 18, 0.6, 1.1);
      plantLoopEdges(month, PROPS.grassTuft('#a8a850'));

      addHomes(
        month,
        placeAll(month, [
          [36, -12, 1.15],
          [86, 12, 1.15],
        ]),
      );
      month.addCopies(PROPS.jeep('#d8363a'), MATERIALS.painted, placeAll(month, [[64, -8.5, 0.95, 0.5]]));
      addBirds(month, 7, 8, 22, 70);
    },
  };
}
