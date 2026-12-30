/* Jeeps, tricycles, buses and cars: one after every two pictures.
   Where each one is depends only on how far you have walked, so scrolling drives it. The first of a month comes
   toward you on the left, the second overtakes on the right and drives off ahead. */
function createTraffic(scene, glowTexture) {
  const vehicles = [],
    geometryCache = {},
    cached = (key, create) => (geometryCache[key] ||= create());

  const signMaterial = (text, { width, height }, isPlate) => {
    const canvas = document.createElement('canvas');
    canvas.width = 384;
    canvas.height = Math.round((384 * height) / width);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = isPlate ? '#f7f7f2' : '#fff3d0';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = isPlate ? '#1c2c5a' : '#c4161c';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    let fontSize = canvas.height * 0.9;
    do ctx.font = `800 ${(fontSize -= 2)}px Overpass, "Segoe UI", sans-serif`;
    while (ctx.measureText(text).width > 350);
    ctx.fillText(text, 192, canvas.height * 0.56);
    const texture = canvasTexture(canvas);
    return new THREE.MeshLambertMaterial({ map: texture, emissive: '#ffffff', emissiveMap: texture, emissiveIntensity: 0.25 });
  };

  function createVehicle(kind, colorIndex, signText, isNight) {
    const model = VEHICLES[kind],
      group = new THREE.Group();
    const body = new THREE.Mesh(
      cached(kind + colorIndex, () => model.body(model.colors[colorIndex])),
      MATERIALS.painted,
    );
    body.castShadow = body.receiveShadow = true;
    group.add(body);

    const wheels = model.wheels.map(([x, z, radius]) => {
      const mesh = new THREE.Mesh(
        cached('wheel' + radius, () => wheel(radius)),
        MATERIALS.painted,
      );
      mesh.position.set(x, radius, z);
      mesh.castShadow = true;
      group.add(mesh);
      return { mesh, radius };
    });

    const addLamps = (lamps, color, glowSize) => {
      for (const [x, y, z] of lamps) {
        const lamp = new THREE.Mesh(
          cached('lamp' + color, () => shape(sphere(0.13, 12, 8), color)),
          MATERIALS.glowing,
        );
        lamp.position.set(x, y, z);
        group.add(lamp);
        if (!isNight) continue;
        const glow = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: glowTexture,
            color,
            blending: THREE.AdditiveBlending,
            transparent: true,
            depthWrite: false,
            fog: false,
            opacity: 0.8,
          }),
        );
        glow.position.set(x, y, z + Math.sign(z) * 0.15);
        glow.scale.setScalar(glowSize);
        group.add(glow);
      }
    };
    addLamps(model.headlights, '#fff0b8', 2.2);
    addLamps(model.tailLights, '#ff3a30', 0.9);

    const { width, height, x = 0, y, frontZ, backZ } = model.sign,
      material = signMaterial(signText, model.sign, model.hasPlate);
    for (const isFront of [true, false]) {
      const sign = new THREE.Mesh(
        cached('sign' + width, () => new THREE.PlaneGeometry(width, height)),
        material,
      );
      sign.position.set(x, y, isFront ? frontZ + 0.04 : backZ - 0.04);
      if (!isFront) sign.rotation.y = Math.PI;
      group.add(sign);
    }
    group.rotation.order = 'YXZ';
    group.visible = false;
    scene.add(group);
    return { group, wheels };
  }

  return {
    vehicles,
    build() {
      const kinds = Object.keys(VEHICLES);
      WORLD_MONTHS.forEach((settings, month) => {
        const isNight = Math.max(settings.stars, settings.darkness || 0) > 0.3;
        for (const isOvertaking of [false, true]) {
          const second = isOvertaking ? 1 : 0,
            number = month * 2 + second,
            kind = kinds[(number + Math.floor(month / 2)) % 4];
          const signText = VEHICLES[kind].hasPlate ? `NBC ${2026 + number * 37}` : settings.busSign;
          vehicles.push({
            ...createVehicle(kind, (month + second) % 3, signText, isNight),
            isOvertaking,
            meetsYouAt: month * MONTH_LENGTH + (isOvertaking ? 114 : 63),
          });
        }
      });
    },
    drive(walked, wideView) {
      for (const { group, wheels, isOvertaking, meetsYouAt } of vehicles) {
        const travelled = meetsYouAt + (walked - meetsYouAt) * (isOvertaking ? 2.2 : -1.2),
          ahead = travelled - walked;
        group.visible = ahead > -14 && ahead < 135 + wideView * 60;
        if (!group.visible) continue;
        const z = -travelled,
          facing = isOvertaking ? -1 : 1; // 1 faces you, -1 faces away
        const bend = (roadX(z + 1.5) - roadX(z - 1.5)) / 3,
          slope = (roadY(z + 1.5) - roadY(z - 1.5)) / 3;
        group.position.set(roadX(z) - facing * 1.65, roadY(z) + 0.08 + Math.abs(Math.sin(travelled * 0.9)) * 0.025, z);
        group.rotation.set(
          -Math.atan(slope) * facing,
          Math.atan(bend) + (isOvertaking ? Math.PI : 0),
          Math.sin(travelled * 0.55) * 0.008,
        );
        for (const { mesh, radius } of wheels) mesh.rotation.x = (-facing * travelled) / radius;
      }
    },
  };
}
