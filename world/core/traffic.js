/* Jeeps, tricycles, buses and cars: one after every two pictures.
   Where each one is depends only on how far you have walked, so scrolling drives it. The first of a month comes
   toward you on the left, the second overtakes on the right and drives off ahead.
   While you roam they stand still, so you can walk up to one and drive it yourself. */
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

  const scrolledTo = ({ meetsYouAt, isOvertaking }, walked) => meetsYouAt + (walked - meetsYouAt) * (isOvertaking ? 2.2 : -1.2);
  const asSolid = ({ group, kind }) => ({
    x: group.position.x,
    y: group.position.y,
    z: group.position.z,
    turn: group.rotation.y,
    parts: VEHICLES[kind].solidParts,
  });
  let isParked = false;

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
            kind,
            isOvertaking,
            travelled: 0, // how far along the road it is
            aside: 0, // how far it still is from where the scrolling wants it
            meetsYouAt: month * MONTH_LENGTH + (isOvertaking ? 114 : 63),
          });
        }
      });
    },
    /* everyone stops where they are; the ones out of sight wait where they would have met you */
    park(walked) {
      isParked = true;
      for (const vehicle of vehicles) if (!vehicle.group.visible) vehicle.travelled = vehicle.meetsYouAt;
      this.drive(walked, 0, 0);
    },
    resume(walked) {
      isParked = false;
      for (const vehicle of vehicles) {
        const aside = vehicle.travelled - scrolledTo(vehicle, walked);
        vehicle.aside = vehicle.group.visible && Math.abs(aside) < 60 ? aside : 0;
      }
    },
    /* the vehicle beside you, close enough to get on */
    beside: (x, z, y) =>
      vehicles.find((vehicle) => {
        if (!vehicle.group.visible || Math.abs(vehicle.group.position.y - y) > 3.5) return false;
        const local = seenFromPart(asSolid(vehicle), {}, x, z),
          { ride } = VEHICLES[vehicle.kind];
        return Math.abs(local.x) < 2.9 && Math.abs(local.z) < ride.halfLength + 1.6;
      }),
    solids: (x, z) =>
      vehicles
        .filter(({ group }) => group.visible && Math.abs(group.position.z - z) < 9 && Math.abs(group.position.x - x) < 9)
        .map(asSolid),
    drive(walked, wideView, seconds) {
      for (const vehicle of vehicles) {
        const { group, wheels, isOvertaking } = vehicle;
        if (!isParked) {
          vehicle.aside *= Math.exp(-seconds * 1.5);
          vehicle.travelled = scrolledTo(vehicle, walked) + vehicle.aside;
        }
        const { travelled } = vehicle,
          ahead = travelled - walked;
        group.visible = ahead > (isParked ? -90 : -14) && ahead < 135 + wideView * 60;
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
