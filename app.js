/* Walking, opening pictures, and the visitor's own photos. */
{
  const element = (id) => document.getElementById(id),
    reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches,
    wait = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));
  const ROAD_END = MONTH_LENGTH * 12 - 6,
    canvas = element('view');
  let world;
  try {
    world = createWorld(canvas);
  } catch {
    element('start').textContent = 'Open the pictures';
    document.body.style.background = '#2b4a7c';
  }
  const { camera, frames } = world || {
    frames: [],
  };

  /* ---------- pictures: own photos first, samples otherwise ---------- */
  const ownPhotos = {};
  const slotKey = (month, index) => month + '-' + index;
  let database = null;
  let customTitles = {};
  try {
    customTitles = JSON.parse(localStorage.getItem('walk-names') || '{}');
  } catch {}
  const titleOf = (month, index) => customTitles[slotKey(month, index)] || MEMORIES[month][index].title;
  const openDatabase = () =>
    new Promise((resolve) => {
      try {
        const request = indexedDB.open('year-walk', 1);
        request.onupgradeneeded = () =>
          request.result.createObjectStore('photos', {
            keyPath: 'id',
          });
        request.onsuccess = () => resolve(request.result);
        request.onerror = request.onblocked = () => resolve(null);
        setTimeout(() => resolve(null), 2500);
      } catch {
        resolve(null);
      }
    });
  const changeStoredPhotos = (change) =>
    new Promise((resolve) => {
      if (!database) return resolve(false);
      try {
        const transaction = database.transaction('photos', 'readwrite');
        change(transaction.objectStore('photos'));
        transaction.oncomplete = () => resolve(true);
        transaction.onerror = transaction.onabort = () => resolve(false);
      } catch {
        resolve(false);
      }
    });
  // a photo keeps its month, index and time as m, i and t: photos already saved in visitors' browsers use those names
  const rememberPhoto = (photo) => {
    photo.url = URL.createObjectURL(photo.blob);
    (ownPhotos[slotKey(photo.m, photo.i)] ||= []).push(photo);
    ownPhotos[slotKey(photo.m, photo.i)].sort((a, b) => a.t - b.t);
  };
  const loadImage = (source) =>
    new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = source;
    });
  const samplePictures = (month, index) =>
    MEMORIES[month][index].art.map((art, number) => ({
      art,
      seed: month * 100 + index * 10 + number + 1,
    }));
  const picturesFor = (month, index) => {
    const photos = ownPhotos[slotKey(month, index)];
    if (photos?.length)
      return photos.map((photo) => ({
        src: photo.url,
        photo,
      }));
    const images = [].concat(MEMORIES[month][index].images || []).filter(Boolean);
    return images.length
      ? images.map((src) => ({
          src,
        }))
      : samplePictures(month, index);
  };
  async function drawPicture(source, month, width = 1200) {
    const surface = document.createElement('canvas');
    surface.width = width;
    surface.height = width / 1.5;
    if (source.art) return paintPicture(surface, source.art, month, source.seed);
    const image = await loadImage(source.src),
      scale = Math.max(surface.width / image.width, surface.height / image.height),
      ctx = surface.getContext('2d');
    ctx.drawImage(
      image,
      (surface.width - image.width * scale) / 2,
      (surface.height - image.height * scale) / 2,
      image.width * scale,
      image.height * scale,
    );
    return surface;
  }

  /* the prints on the frames: white border, handwriting-sized title */
  async function printOnFrame(pictureFrame) {
    pictureFrame.texture = 'busy';
    const pictures = picturesFor(pictureFrame.month, pictureFrame.index),
      surface = document.createElement('canvas');
    surface.width = 860;
    surface.height = 720;
    const ctx = surface.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, 860, 720);
    let image;
    try {
      image = await drawPicture(pictures[0], pictureFrame.month, 804);
      image.getContext('2d').getImageData(0, 0, 1, 1);
    } catch {
      image = await drawPicture(samplePictures(pictureFrame.month, pictureFrame.index)[0], pictureFrame.month, 804);
    }
    ctx.drawImage(image, 28, 28, 804, 562);
    ctx.fillStyle = '#14130f';
    let fontSize = 46;
    do ctx.font = `800 ${(fontSize -= 1)}px Overpass, "Segoe UI", sans-serif`;
    while (ctx.measureText(titleOf(pictureFrame.month, pictureFrame.index)).width > 640);
    ctx.fillText(titleOf(pictureFrame.month, pictureFrame.index), 30, 664);
    ctx.font = '600 26px Overpass, "Segoe UI", sans-serif';
    ctx.textAlign = 'right';
    ctx.globalAlpha = 0.65;
    ctx.fillText(pictures.length + (pictures.length === 1 ? ' picture' : ' pictures'), 830, 662);
    const texture = new THREE.CanvasTexture(surface);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    const material = pictureFrame.prints[0].material;
    material.map?.dispose();
    material.map = texture;
    material.needsUpdate = true;
    pictureFrame.texture = texture;
  }
  /* pictures far behind or far ahead are dropped, and printed again when you come near */
  function clearFrame(pictureFrame) {
    const { material } = pictureFrame.prints[0];
    pictureFrame.texture.dispose();
    pictureFrame.texture = material.map = null;
    material.needsUpdate = true;
  }
  const refreshFrame = (month, index) => {
    const pictureFrame = frames.find((pictureFrame) => pictureFrame.month === month && pictureFrame.index === index);
    if (pictureFrame?.texture) printOnFrame(pictureFrame);
  };

  /* ---------- walking ---------- */
  let walked = 0,
    speed = 0,
    scrollSpeed = 0,
    yaw = 0,
    pitch = 0,
    targetYaw = 0,
    targetPitch = 0,
    mouseX = 0,
    mouseY = 0,
    glanceX = 0, // the same, but smooth
    glanceY = 0,
    wideView = 1,
    state = 'intro',
    flyAmount = 0,
    flyTarget = null,
    walkButtonHeld = false,
    currentMonth = -1,
    stepPhase = 0,
    nearFrame = null,
    hoveredFrame = null,
    reachedEnd = false;
  const pressedKeys = new Set(); // in lower case, because Shift turns w into W
  const isPressed = (...keys) => keys.some((key) => pressedKeys.has(key));

  /* ---------- roaming off the road ---------- */
  const EYE_HEIGHT = 1.75;
  const roamer = world && createRoamer(world);
  let isRoaming = false,
    ridden = null, // the vehicle you are on
    nearVehicle = null,
    rideSpeed = 0,
    eyeHeight = EYE_HEIGHT,
    jumpButtonHeld = false,
    bank = 0, // how far the kite leans over
    returnProgress = 1; // from 0 to 1 while you glide back to the road
  const stick = { x: 0, y: 0 }; // the thumb stick on touch screens
  const roamEye = world && new THREE.Vector3(); // where you look from while roaming
  const returnFrom = world && { position: new THREE.Vector3(), rotation: new THREE.Quaternion() };
  const vehicleName = (vehicle) => VEHICLES[vehicle.kind].ride.name;

  /* ---------- looking with the mouse, as in a shooting game ---------- */
  const isTouch = () => matchMedia('(hover: none)').matches;
  let isMouseLocked = false,
    canLock = null; // unknown until the browser has answered once; some pages may not lock the mouse
  function lockMouse() {
    if (isTouch() || isMouseLocked || !isRoaming || canLock === false) return;
    try {
      canvas.requestPointerLock()?.catch?.(() => {}); // the answer comes as an event, below
    } catch {
      canLock = false;
    }
  }
  const freeMouse = () => isMouseLocked && document.exitPointerLock();
  document.addEventListener('pointerlockchange', () => {
    isMouseLocked = document.pointerLockElement === canvas;
    if (isMouseLocked) canLock = true;
    else if (world) world.items.release();
    showAim();
  });
  document.addEventListener('pointerlockerror', () => {
    canLock ??= false;
    showAim();
  });
  const looksWithoutLock = () => isRoaming && canLock === false; // then the plain cursor steers, and keeps turning at the edges
  function showAim() {
    document.body.classList.toggle('armed', isRoaming && (isMouseLocked || isTouch() || canLock === false));
    canvas.classList.toggle('aim', looksWithoutLock());
  }
  const lookBy = (moveX, moveY, amount) => {
    targetYaw -= clamp(moveX, -250, 250) * amount;
    targetPitch = clamp(targetPitch - clamp(moveY, -250, 250) * amount, -1.45, 1.45);
  };

  /* ---------- things in your hands ---------- */
  const withKey = (text, key) => (isTouch() ? text : `${text} (${key})`);
  function showItems() {
    const { owned, selected } = world.items;
    element('items').innerHTML = Object.entries(ITEMS)
      .map(([kind, { name }], i) =>
        owned[kind]
          ? `<button data-kind="${kind}" aria-pressed="${kind === selected}"><kbd>${i + 1}</kbd>${name}${kind === 'stones' ? ' ' + owned.stones : ''}</button>`
          : '',
      )
      .join('');
    element('use').hidden = !selected;
    if (selected) element('use').textContent = ITEMS[selected].action;
  }
  const explained = new Set();
  if (world)
    world.items.onEvent = (event, kind) => {
      if (event === 'picked' && !explained.has(kind)) {
        explained.add(kind);
        const help = isTouch() ? `use the ${ITEMS[kind].action} button` : ITEMS[kind].help;
        toast(`${ITEMS[kind].name} picked up: ${help}.${explained.size === 1 ? ' Try it on the clay pots.' : ''}`);
      }
      if (event === 'pot') {
        const { potsBroken, potCount } = world.items;
        toast(
          potsBroken === potCount ? 'You broke every clay pot of the year!' : `Clay pots broken: ${potsBroken} of ${potCount}`,
        );
      }
      showItems();
    };

  function startRoaming() {
    if (!world || state !== 'walk' || travelling || isRoaming || returnProgress < 1) return;
    const angles = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ');
    isRoaming = true;
    yaw = targetYaw = angles.y;
    pitch = targetPitch = angles.x;
    speed = scrollSpeed = 0;
    world.traffic.park(walked);
    roamer.place(roadX(-walked), -walked);
    roamEye.copy(camera.position);
    eyeHeight = camera.position.y - roamer.body.y; // sinks to its own height in a moment
    showMode();
    lockMouse();
    toast(
      isTouch()
        ? 'Move with the stick and drag to look. Hold Jump at a wall to climb, tap it again in the air to glide.'
        : 'WASD to move, Shift to run, mouse to look. Space jumps, and again in the air glides. Hold it at a wall to climb.',
    );
  }
  /* back to the main road, which steers for you */
  function returnToRoad() {
    if (!isRoaming || state !== 'walk' || travelling) return;
    leaveRoaming();
    returnFrom.position.copy(camera.position);
    returnFrom.rotation.copy(camera.quaternion);
    returnProgress = 0;
    animate(1500, (progress) => (returnProgress = progress));
  }
  function leaveRoaming() {
    isRoaming = false;
    freeMouse();
    world.items.leave();
    ridden = nearVehicle = null;
    yaw = pitch = targetYaw = targetPitch = speed = scrollSpeed = 0;
    walked = clamp(walked, 0, ROAD_END - 8); // not straight into the light at the end
    world.traffic.resume(walked);
    showMode();
  }
  function showMode() {
    document.body.classList.toggle('roam', isRoaming);
    element('mode').textContent = withKey(isRoaming ? 'Back to the main road' : 'Roam freely', 'R');
    showAim();
    stick.x = stick.y = 0;
    jumpButtonHeld = false;
    if (!isRoaming) element('ride').classList.add('off');
    element('mode').blur(); // so that Space jumps instead of pressing the button again
  }
  function getOn(vehicle) {
    ridden = vehicle;
    rideSpeed = 0;
    roamer.body.isGliding = false;
    yaw = targetYaw = vehicle.group.rotation.y + Math.PI;
    pitch = targetPitch = -0.08;
  }
  function getOff() {
    const { group } = ridden,
      right = new THREE.Vector3(-2.3, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), group.rotation.y);
    ridden = null;
    roamer.place(group.position.x + right.x, group.position.z + right.z);
    eyeHeight = camera.position.y - roamer.body.y;
  }
  const useVehicle = () => {
    if (state !== 'walk' || !isRoaming) return;
    if (ridden) getOff();
    else if (nearVehicle) getOn(nearVehicle);
    element('ride').blur();
  };

  function roam(seconds) {
    if (isPressed('arrowleft')) targetYaw += seconds * 2;
    if (isPressed('arrowright')) targetYaw -= seconds * 2;
    const forward =
        (isPressed('w', 'arrowup') || walkButtonHeld ? 1 : 0) - (isPressed('s', 'arrowdown') ? 1 : 0) - stick.y + scrollSpeed / 9,
      sideways = (isPressed('d') ? 1 : 0) - (isPressed('a') ? 1 : 0) + stick.x,
      isRunning = isPressed('shift') || Math.hypot(stick.x, stick.y) > 0.95;
    scrollSpeed *= Math.exp(-seconds * 2.6);

    if (ridden) {
      const { group, isOvertaking } = ridden,
        turnBefore = group.rotation.y;
      rideSpeed += (clamp(forward, -0.4, 1) * (isRunning ? 24 : 14) - rideSpeed) * (1 - Math.exp(-seconds * 1.4));
      ridden.travelled = clamp(ridden.travelled + rideSpeed * seconds * (isOvertaking ? 1 : -1), 4, ROAD_END);
      walked = ridden.travelled;
      world.traffic.drive(walked, 0, seconds);
      const turned = group.rotation.y - turnBefore;
      yaw += turned;
      targetYaw += turned;
      const [x, y, z] = VEHICLES[ridden.kind].ride.seat;
      roamEye
        .set(x, y + 1.05, z)
        .applyEuler(group.rotation)
        .add(group.position);
      roamer.body.x = group.position.x;
      roamer.body.z = group.position.z;
      return;
    }
    roamer.move(seconds, {
      facing: yaw,
      pitch,
      forward: clamp(forward, -1, 1),
      sideways: clamp(sideways, -1, 1),
      isRunning,
      wantsJump: isPressed(' ') || jumpButtonHeld,
    });
    const { body } = roamer;
    walked = clamp(-body.z, 0, ROAD_END);
    stepPhase += body.isGrounded ? body.pace * seconds : 0;
    const turning = clamp((targetYaw - yaw) * 2, -0.35, 0.35);
    bank += ((body.isGliding ? turning - sideways * 0.12 : 0) - bank) * (1 - Math.exp(-seconds * 4));
    eyeHeight += (EYE_HEIGHT - eyeHeight) * (1 - Math.exp(-seconds * 6));
    const bob = reducedMotion
      ? 0
      : body.isSwimming
        ? Math.sin(performance.now() * 0.002) * 0.05
        : Math.sin(stepPhase * 2.4) * 0.05 * clamp(body.pace / 6, 0, 1);
    roamEye.set(body.x, body.y + eyeHeight + bob, body.z);
  }
  function updateRoamButtons() {
    const { body } = roamer;
    nearVehicle = isRoaming && !ridden ? world.traffic.beside(body.x, body.z, body.y) : null;
    const rideLabel = ridden
      ? withKey(`Get off the ${vehicleName(ridden)}`, 'E')
      : nearVehicle
        ? withKey(`Ride the ${vehicleName(nearVehicle)}`, 'E')
        : '';
    element('ride').classList.toggle('off', !rideLabel);
    if (rideLabel) setText('ride', rideLabel);
    element('jump').hidden = !!ridden;
    setText('walk', ridden ? 'Hold to drive' : 'Hold to walk');
    setText(
      'jump',
      body.canClimb ? 'Hold to climb' : body.isGliding ? 'Let go' : body.isGrounded || body.isSwimming ? 'Jump' : 'Glide',
    );
  }
  const setText = (id, text) => {
    if (element(id).textContent !== text) element(id).textContent = text;
  };
  const animate = (duration, update, ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)) =>
    new Promise((resolve) => {
      if (reducedMotion) {
        update(1);
        return resolve();
      }
      const startTime = performance.now(),
        tick = (now) => {
          const progress = Math.min(1, Math.max(0, (now - startTime) / duration));
          update(ease(progress));
          progress < 1 ? requestAnimationFrame(tick) : resolve();
        };
      requestAnimationFrame(tick);
    });
  const walkTo = (distance) => {
    walked = clamp(distance, 0, ROAD_END);
    speed = scrollSpeed = 0;
    yaw = pitch = targetYaw = targetPitch = 0;
    if (!isRoaming) return;
    ridden = null;
    world.traffic.resume(walked); // so that the vehicles around the new place are there
    world.traffic.drive(walked, 0, 0);
    world.traffic.park(walked);
    roamer.place(roadX(-walked), -walked);
    yaw = targetYaw = Math.atan2(roadX(-walked) - roadX(-walked - 16), 16);
  };
  element('road').innerHTML =
    MONTH_NAMES.map(
      (monthName, index) =>
        `<button data-m="${index}" aria-label="${monthName}">${monthName.slice(0, 3)}<b>${monthName[0]}</b></button>`,
    ).join('') + '<i id="me"></i>';
  let travelling = false;
  async function travel(distance) {
    // through the light at the end of the road
    if (travelling) return;
    travelling = true;
    const light = element('light');
    await light.animate(
      [
        {
          opacity: 0,
          clipPath: 'circle(0% at 50% 44%)',
        },
        {
          opacity: 1,
          clipPath: 'circle(120% at 50% 44%)',
        },
      ],
      {
        duration: reducedMotion ? 1 : 620,
        easing: 'cubic-bezier(.6,0,.8,.4)',
        fill: 'forwards',
      },
    ).finished;
    walkTo(distance);
    reachedEnd = false;
    await wait(180);
    light.animate(
      [
        {
          opacity: 1,
          clipPath: 'circle(120% at 50% 44%)',
        },
        {
          opacity: 0,
          clipPath: 'circle(120% at 50% 44%)',
        },
      ],
      {
        duration: reducedMotion ? 1 : 1100,
        easing: 'ease-out',
        fill: 'forwards',
      },
    );
    travelling = false;
  }
  element('road').onclick = (event) => {
    const button = event.target.closest('button');
    if (button) travel(button.dataset.m * MONTH_LENGTH + 1);
  };
  addEventListener('keydown', (event) => {
    if (state === 'album') {
      if (event.key === 'Escape') closeAlbum();
      else if (event.target !== element('title') && /Arrow(Left|Right)/.test(event.key)) {
        event.preventDefault();
        stepCards(event.key === 'ArrowLeft' ? -1 : 1);
      } else keepFocusInside(event, element('album'));
      return;
    }
    if (element('year').classList.contains('open')) {
      if (event.key === 'Escape') hideYear();
      else keepFocusInside(event, element('year'));
      return;
    }
    if (state !== 'walk' || event.ctrlKey || event.metaKey || event.altKey) return;
    const key = event.key.toLowerCase();
    pressedKeys.add(key);
    if (/^(arrow|w$|s$)/.test(key) || (key === ' ' && isRoaming)) event.preventDefault();
    if (event.repeat) return;
    if (isRoaming && !ridden && Object.keys(ITEMS)[key - 1]) world.items.select(Object.keys(ITEMS)[key - 1]);
    if (key === 'q' && isRoaming) world.items.selectNext(1);
    if (key === 'e' && (ridden || nearVehicle)) useVehicle();
    else if (key === 'e' && nearFrame) openAlbum(nearFrame);
    if (key === 'r') isRoaming ? returnToRoad() : startRoaming();
  });
  addEventListener('keyup', (event) => {
    pressedKeys.delete(event.key.toLowerCase());
    if (event.key === ' ' && isRoaming && state === 'walk') event.preventDefault(); // Space jumps, it does not press buttons
  });
  addEventListener('blur', () => {
    pressedKeys.clear();
    walkButtonHeld = jumpButtonHeld = false;
    if (world) world.items.release();
  });
  const keepFocusInside = (event, container) => {
    if (event.key !== 'Tab') return;
    const focusable = [...container.querySelectorAll('button,input,[tabindex="0"]')].filter((item) => item.offsetParent);
    const first = focusable[0],
      last = focusable.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };
  let lastItemScroll = 0;
  canvas.addEventListener(
    'wheel',
    (event) => {
      event.preventDefault();
      if (isRoaming && !ridden) {
        if (state === 'walk' && event.timeStamp - lastItemScroll > 160) world.items.selectNext(Math.sign(event.deltaY));
        lastItemScroll = event.timeStamp;
      } else if (state === 'walk') scrollSpeed = clamp(scrollSpeed - event.deltaY * (event.deltaMode ? 30 : 1) * -0.035, -26, 26);
    },
    {
      passive: false,
    },
  );
  const walkButton = element('walk');
  walkButton.onpointerdown = (event) => {
    walkButton.setPointerCapture(event.pointerId);
    walkButtonHeld = true;
  };
  walkButton.onpointerup = walkButton.onpointercancel = walkButton.onlostpointercapture = () => (walkButtonHeld = false);
  walkButton.onkeydown = (event) => {
    if (event.key === ' ' || event.key === 'Enter') walkButtonHeld = true;
  };
  walkButton.onkeyup = () => (walkButtonHeld = false);
  walkButton.oncontextmenu = (event) => event.preventDefault();
  element('mode').onclick = () => (isRoaming ? returnToRoad() : startRoaming());
  element('ride').onclick = useVehicle;
  const jumpButton = element('jump');
  jumpButton.onpointerdown = (event) => {
    jumpButton.setPointerCapture(event.pointerId);
    jumpButtonHeld = true;
  };
  jumpButton.onpointerup = jumpButton.onpointercancel = jumpButton.onlostpointercapture = () => (jumpButtonHeld = false);
  jumpButton.oncontextmenu = (event) => event.preventDefault();
  const useButton = element('use');
  useButton.onpointerdown = (event) => {
    useButton.setPointerCapture(event.pointerId);
    world.items.press();
  };
  useButton.onpointerup = useButton.onpointercancel = () => world.items.release();
  useButton.oncontextmenu = (event) => event.preventDefault();
  element('items').onclick = (event) => {
    const button = event.target.closest('button');
    if (button) world.items.select(button.dataset.kind);
  };
  const stickBase = element('stick');
  const moveStick = (event) => {
    const box = stickBase.getBoundingClientRect(),
      reach = box.width / 2 - 14,
      x = (event.clientX - box.x - box.width / 2) / reach,
      y = (event.clientY - box.y - box.height / 2) / reach,
      tooFar = Math.max(1, Math.hypot(x, y));
    stick.x = x / tooFar;
    stick.y = y / tooFar;
    stickBase.firstChild.style.translate = `${stick.x * reach}px ${stick.y * reach}px`;
  };
  stickBase.onpointerdown = (event) => {
    stickBase.setPointerCapture(event.pointerId);
    moveStick(event);
  };
  stickBase.onpointermove = (event) => stickBase.hasPointerCapture(event.pointerId) && moveStick(event);
  stickBase.onpointerup = stickBase.onpointercancel = () => {
    stick.x = stick.y = 0;
    stickBase.firstChild.style.translate = '0px 0px';
  };
  let drag = null;
  const raycaster = world && new THREE.Raycaster(),
    pointer = world && new THREE.Vector2();
  const frameUnder = (event) => {
    pointer.set((event.clientX / innerWidth) * 2 - 1, 1 - (event.clientY / innerHeight) * 2);
    raycaster.setFromCamera(pointer, camera);
    raycaster.far = 48;
    const hit = raycaster.intersectObjects(
      frames
        .filter((pictureFrame) => Math.abs(pictureFrame.z + walked) < 60 && pictureFrame.shown > 0.4)
        .map((pictureFrame) => pictureFrame.prints[0]),
    )[0];
    return hit ? hit.object.userData.pictureFrame : null;
  };
  canvas.onpointerdown = (event) => {
    if (state !== 'walk') return;
    if (isRoaming && event.pointerType === 'mouse') {
      if (isMouseLocked || looksWithoutLock()) {
        if (event.button === 0 && !ridden) world.items.press();
      } else lockMouse();
      return;
    }
    canvas.setPointerCapture(event.pointerId);
    drag = {
      x: event.clientX,
      y: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
      distance: 0,
    };
    canvas.classList.add('grab');
  };
  canvas.onpointermove = (event) => {
    if (isMouseLocked) {
      if (state === 'walk') lookBy(event.movementX, event.movementY, 0.0023);
      return;
    }
    if (event.pointerType === 'mouse') {
      mouseX = (event.clientX / innerWidth) * 2 - 1;
      mouseY = (event.clientY / innerHeight) * 2 - 1;
      if (looksWithoutLock() && state === 'walk') return lookBy(event.movementX, event.movementY, 0.0036);
    }
    if (!drag) {
      hoveredFrame = state === 'walk' ? frameUnder(event) : null;
      canvas.classList.toggle('hit', !!hoveredFrame);
      return;
    }
    const moveX = event.clientX - drag.lastX,
      moveY = event.clientY - drag.lastY;
    drag.lastX = event.clientX;
    drag.lastY = event.clientY;
    drag.distance += Math.abs(moveX) + Math.abs(moveY);
    if (isRoaming) {
      lookBy(moveX, moveY, 0.0048);
      return;
    }
    targetYaw = clamp(targetYaw - moveX * 0.0034, -2.4, 2.4);
    if (event.pointerType === 'touch') scrollSpeed = clamp(scrollSpeed - moveY * 0.09, -20, 20);
    else targetPitch = clamp(targetPitch - moveY * 0.0026, -0.7, 0.5);
  };
  canvas.onpointerup = canvas.onpointercancel = (event) => {
    canvas.classList.remove('grab');
    if (isRoaming) world.items.release();
    if (drag && drag.distance < 7 && event.type === 'pointerup') {
      const pictureFrame = frameUnder(event);
      if (pictureFrame) openAlbum(pictureFrame);
    }
    drag = null;
  };
  canvas.onpointerleave = () => {
    hoveredFrame = null;
    if (isRoaming) mouseX = mouseY = 0; // stop turning when the cursor goes to a button
  };
  canvas.oncontextmenu = (event) => isRoaming && event.preventDefault();
  const showMonthName = (month) => {
    currentMonth = month;
    const heading = element('where').firstChild;
    heading.setAttribute('aria-label', MONTH_NAMES[month]);
    heading.innerHTML = [...MONTH_NAMES[month]].map((letter) => `<span aria-hidden="true">${letter}</span>`).join('');
    element('where').lastChild.textContent = WORLD_MONTHS[month].place;
    if (!reducedMotion) {
      [...heading.children].forEach((letterElement, i) =>
        letterElement.animate(
          [
            {
              transform: 'translateY(105%)',
            },
            {
              transform: 'none',
            },
          ],
          {
            duration: 800,
            delay: i * 38,
            easing: 'cubic-bezier(.16,.9,.24,1)',
            fill: 'backwards',
          },
        ),
      );
      element('where').lastChild.animate(
        [
          {
            opacity: 0,
          },
          {
            opacity: 1,
          },
        ],
        {
          duration: 700,
          delay: 450,
          fill: 'backwards',
        },
      );
    }
    document
      .querySelectorAll('#road button')
      .forEach((button, i) =>
        i === month ? button.setAttribute('aria-current', 'true') : button.removeAttribute('aria-current'),
      );
    const tint = WORLD_MONTHS[month].skyTop.map((channel, i) =>
      Math.round((channel * 0.55 + WORLD_MONTHS[month].skyMiddle[i] * 0.1) * 190),
    );
    document.documentElement.style.setProperty('--deep', tint.join());
  };
  const aim = world && {
    position: new THREE.Vector3(),
    rotation: new THREE.Quaternion(),
    matrix: new THREE.Matrix4(),
    angles: new THREE.Euler(0, 0, 0, 'YXZ'),
    target: new THREE.Vector3(),
    up: new THREE.Vector3(0, 1, 0),
    highPosition: new THREE.Vector3(),
    highRotation: new THREE.Quaternion(),
    closePosition: new THREE.Vector3(),
    closeRotation: new THREE.Quaternion(),
  };
  let lastTime = performance.now();
  function drawFrame(now) {
    requestAnimationFrame(drawFrame);
    const seconds = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    if (element('year').classList.contains('full')) return;
    const isFree = state === 'walk' && !travelling;
    if (isFree && !isRoaming) {
      const runFactor = isPressed('shift') ? 1.8 : 1,
        wantedSpeed =
          (walkButtonHeld || isPressed('w', 'arrowup') ? 8.5 * runFactor : 0) -
          (isPressed('s', 'arrowdown') ? 6 : 0) +
          scrollSpeed;
      if (isPressed('arrowleft', 'a')) targetYaw += seconds * 1.5;
      if (isPressed('arrowright', 'd')) targetYaw -= seconds * 1.5;
      targetYaw = clamp(targetYaw, -2.4, 2.4);
      speed += (wantedSpeed - speed) * (1 - Math.exp(-seconds * 5));
      scrollSpeed *= Math.exp(-seconds * 2.6);
      walked = clamp(walked + speed * seconds, 0, ROAD_END);
      if (Math.abs(speed) > 3 && !drag) {
        targetYaw *= Math.exp(-seconds * 0.9);
        targetPitch *= Math.exp(-seconds * 0.9);
      }
    } else speed *= Math.exp(-seconds * 6);
    if (looksWithoutLock() && isFree) targetYaw -= Math.sign(mouseX) * smoothstep(0.75, 1, Math.abs(mouseX)) * seconds * 2.4;
    const lookSpeed = 1 - Math.exp(-seconds * (isRoaming ? 32 : 9)); // the mouse is followed at once while roaming
    yaw += (targetYaw - yaw) * lookSpeed;
    pitch += (targetPitch - pitch) * lookSpeed;
    glanceX += (mouseX - glanceX) * (1 - Math.exp(-seconds * 6));
    glanceY += (mouseY - glanceY) * (1 - Math.exp(-seconds * 6));
    if (isRoaming) {
      if (isFree) roam(seconds);
      aim.position.copy(roamEye);
      aim.rotation.setFromEuler(aim.angles.set(clamp(pitch, -1.45, 1.45), yaw, reducedMotion ? 0 : bank));
    } else {
      stepPhase += speed * seconds;
      const z = -walked,
        bobHeight = reducedMotion ? 0 : Math.sin(stepPhase * 1.9) * 0.045 * clamp(Math.abs(speed) / 6, 0, 1);
      aim.position.set(roadX(z) + (reducedMotion ? 0 : Math.sin(stepPhase * 0.95) * 0.03), roadY(z) + 2.35 + bobHeight, z);
      aim.target.set(roadX(z - 16), roadY(z - 16) + 2.55, z - 16);
      aim.matrix.lookAt(aim.position, aim.target, aim.up);
      aim.rotation.setFromRotationMatrix(aim.matrix);
      aim.angles.setFromQuaternion(aim.rotation);
      aim.angles.y += yaw - glanceX * 0.7;
      aim.angles.x = clamp(aim.angles.x + pitch - glanceY * 0.3, -1.2, 1.2);
      aim.angles.z = 0;
      aim.rotation.setFromEuler(aim.angles);
      if (returnProgress < 1) {
        aim.position.lerpVectors(returnFrom.position, aim.position, returnProgress);
        aim.position.y += Math.sin(returnProgress * Math.PI) * 1.5; // over whatever is in between
        aim.rotation.slerpQuaternions(returnFrom.rotation, aim.rotation.clone(), returnProgress);
      }
    }
    const z = isRoaming ? roamer.body.z : -walked;
    if (wideView > 0.001) {
      aim.highPosition.set(roadX(z - 20) * 0.4, 19 + Math.sin(now * 0.0004) * 0.5, z + 34);
      aim.target.set(roadX(z - 60) * 0.5, 6.5, z - 60);
      aim.matrix.lookAt(aim.highPosition, aim.target, aim.up);
      aim.highRotation.setFromRotationMatrix(aim.matrix);
      aim.position.lerp(aim.highPosition, wideView);
      aim.rotation.slerp(aim.highRotation, wideView);
    }
    if (flyTarget) {
      const frameGroup = flyTarget.group,
        distance = Math.max(5.1, (4.9 / camera.aspect / Math.tan((camera.fov * Math.PI) / 360)) * 0.56);
      aim.closePosition.set(0, 0, distance).applyAxisAngle(aim.up, frameGroup.rotation.y).add(frameGroup.position);
      aim.target.copy(frameGroup.position);
      aim.matrix.lookAt(aim.closePosition, aim.target, aim.up);
      aim.closeRotation.setFromRotationMatrix(aim.matrix);
      aim.position.lerp(aim.closePosition, flyAmount);
      aim.rotation.slerp(aim.closeRotation, flyAmount);
    }
    camera.position.copy(aim.position);
    camera.quaternion.copy(aim.rotation);
    nearFrame = null;
    let nearestAhead = 99;
    for (const pictureFrame of frames) {
      const ahead = -pictureFrame.z - walked;
      if (ahead < 95 && ahead > (isRoaming ? -95 : -40) && !pictureFrame.texture) printOnFrame(pictureFrame);
      else if (Math.abs(ahead) > 190 && pictureFrame.texture?.isTexture && pictureFrame !== flyTarget) clearFrame(pictureFrame);
      if (isRoaming) {
        const { x: frameX, z: frameZ } = pictureFrame.group.position,
          distance = Math.hypot(frameX - roamer.body.x, frameZ - roamer.body.z);
        if (distance < 11 && distance < nearestAhead) {
          nearestAhead = distance;
          nearFrame = pictureFrame;
        }
      } else if (ahead > 3 && ahead < 21 && ahead < nearestAhead) {
        nearestAhead = ahead;
        nearFrame = pictureFrame;
      }
      const inView = ahead < 62 || wideView > 0.01;
      pictureFrame.shown += ((inView ? 1 : 0) - pictureFrame.shown) * (1 - Math.exp(-seconds * 2.6));
      const wantedHover = pictureFrame === hoveredFrame || pictureFrame === flyTarget ? 1 : pictureFrame === nearFrame ? 0.4 : 0;
      pictureFrame.hover += (wantedHover - pictureFrame.hover) * (1 - Math.exp(-seconds * 8));
      const hover = pictureFrame.hover,
        sway = reducedMotion ? 0 : Math.sin(now * 0.0011 + pictureFrame.z) * 0.018;
      pictureFrame.hub.scale.setScalar(Math.max(0.001, pictureFrame.shown) * (1 + hover * 0.05));
      pictureFrame.hub.position.y = (1 - pictureFrame.shown) * 3 - 0.12;
      pictureFrame.hub.rotation.z = sway * (1 - flyAmount) + (1 - pictureFrame.shown) * 0.5;
      pictureFrame.hub.position.z = hover * 0.12;
      pictureFrame.prints[1].rotation.z = -0.05 - hover * 0.11;
      pictureFrame.prints[2].rotation.z = 0.06 + hover * 0.13;
      pictureFrame.prints[1].position.x = hover * 0.26;
      pictureFrame.prints[2].position.x = -hover * 0.28;
    }
    const openButton = element('near');
    if (state === 'walk') {
      updateRoamButtons();
      openButton.classList.toggle('off', !nearFrame);
      if (nearFrame && openButton.pictureFrame !== nearFrame) {
        openButton.pictureFrame = nearFrame;
        openButton.textContent = withKey('Open “' + titleOf(nearFrame.month, nearFrame.index) + '”', 'E');
      }
    }
    const month = Math.min(11, Math.floor(walked / MONTH_LENGTH));
    if (month !== currentMonth) showMonthName(month);
    element('me').style.left = (walked / (MONTH_LENGTH * 12)) * 100 + '%';
    if (isFree && !isRoaming) {
      element('light').style.opacity = smoothstep(ROAD_END - 26, ROAD_END, walked);
      if (walked > ROAD_END - 1.5 && !reachedEnd) {
        reachedEnd = true;
        showYear(true);
      }
    }
    const isHandsFree = isRoaming && !ridden && state === 'walk',
      { glider, items } = world;
    items.hold(isHandsFree && !roamer.body.isGliding);
    items.update(seconds, now / 1000, isHandsFree ? roamer.body : null);
    glider.visible = isRoaming && roamer.body.isGliding;
    if (glider.visible) {
      glider.position.set(0, 0.62, -1.5).applyAxisAngle(aim.up, yaw).add(camera.position);
      glider.rotation.set(clamp(pitch, -0.5, 0.3) * 0.5, yaw, bank * 0.6, 'YXZ');
    }
    world.render(z, wideView, seconds, isRoaming ? roamer.body.x : undefined);
  }
  element('near').onclick = () => nearFrame && openAlbum(nearFrame);

  /* ---------- album ---------- */
  const track = element('track');
  let openFrame = null,
    cardIndex = 0,
    returnFocusTo = null;
  const cards = () => [...track.children];
  const screenRect = (pictureFrame) => {
    const corners = [
      [-2.15, 1.8],
      [2.15, -1.8],
    ].map(([x, y]) => new THREE.Vector3(x, y, 0).applyMatrix4(pictureFrame.hub.matrixWorld).project(camera));
    const [topLeft, bottomRight] = corners.map((point) => [((point.x + 1) / 2) * innerWidth, ((1 - point.y) / 2) * innerHeight]);
    return {
      x: (topLeft[0] + bottomRight[0]) / 2,
      y: (topLeft[1] + bottomRight[1]) / 2,
      w: bottomRight[0] - topLeft[0],
    };
  };
  const dealCards = (from, opening) =>
    Promise.all(
      cards().map((card, index) => {
        const box = card.getBoundingClientRect(),
          startPose = `translate(${from.x - box.x - box.width / 2}px,${from.y - box.y - box.height / 2}px) scale(${from.w / box.width}) rotate(${[0, -4, 5, -7][index % 4]}deg)`,
          farAway = Math.abs(index - cardIndex) > 3;
        if (reducedMotion || farAway) return;
        const keyframes = [
          {
            transform: startPose,
            opacity: 1,
            zIndex: 9 - index,
          },
          {
            transform: 'none',
            zIndex: 9 - index,
          },
        ];
        card.style.zIndex = 20 - Math.abs(index - cardIndex);
        return card
          .animate(opening ? keyframes : keyframes.reverse(), {
            duration: opening ? 850 : 520,
            delay: opening ? 90 * index : 30 * index,
            easing: opening ? 'cubic-bezier(.2,.9,.22,1)' : 'cubic-bezier(.6,0,.4,1)',
            fill: 'both',
          })
          .finished.then((animation) => {
            if (opening) animation.cancel();
          });
      }),
    );
  async function fillAlbum(pictureFrame) {
    let pictures = picturesFor(pictureFrame.month, pictureFrame.index);
    const missing = [];
    track.textContent = '';
    cardIndex = 0;
    for (const [index, picture] of pictures.entries()) {
      const card = document.createElement('figure');
      card.className = 'card';
      let image;
      if (picture.art) image = await drawPicture(picture, pictureFrame.month);
      else {
        try {
          image = await loadImage(picture.src);
        } catch {
          missing.push(picture.src);
          continue;
        }
        image.alt = `${titleOf(pictureFrame.month, pictureFrame.index)}, picture ${index + 1}`;
      }
      if (picture.art) {
        image.setAttribute('role', 'img');
        image.setAttribute('aria-label', `Sample painting: ${picture.art.replace(/:\S+/g, '')}`);
      }
      card.append(image);
      if (picture.photo) {
        const removeButton = document.createElement('button');
        removeButton.className = 'pill x';
        removeButton.textContent = 'Remove';
        removeButton.onclick = () => removePhoto(picture.photo);
        card.append(removeButton);
      }
      track.append(card);
      if (picture.art) await wait(0);
    }
    if (!track.children.length) {
      pictures = samplePictures(pictureFrame.month, pictureFrame.index);
      for (const picture of pictures) {
        const card = document.createElement('figure');
        card.className = 'card';
        card.append(await drawPicture(picture, pictureFrame.month));
        track.append(card);
      }
    }
    element('albumWhen').textContent = `${MONTH_NAMES[pictureFrame.month]} ${YEAR}`;
    element('title').value = titleOf(pictureFrame.month, pictureFrame.index);
    element('note').textContent = pictures[0].photo ? '' : MEMORIES[pictureFrame.month][pictureFrame.index].note;
    element('sample').textContent = missing.length
      ? `Could not find ${missing.join(', ')}. Check the file name in memories.js.`
      : pictures[0].art
        ? 'These are sample pictures. Your photos will replace them.'
        : '';
    markCurrentCard();
  }
  const markCurrentCard = () => {
    const all = cards();
    all.forEach((card, index) => card.classList.toggle('mid', index === cardIndex));
    element('count').textContent = `${cardIndex + 1} of ${all.length}`;
    element('prev').disabled = cardIndex === 0;
    element('next').disabled = cardIndex >= all.length - 1;
    element('prev').style.opacity = cardIndex ? 1 : 0.4;
    element('next').style.opacity = cardIndex < all.length - 1 ? 1 : 0.4;
  };
  const stepCards = (direction) =>
    cards()[clamp(cardIndex + direction, 0, cards().length - 1)]?.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      inline: 'center',
      block: 'nearest',
    });
  element('prev').onclick = () => stepCards(-1);
  element('next').onclick = () => stepCards(1);
  track.onscroll = () => {
    const center = innerWidth / 2;
    let nearest = 1e9,
      nearestIndex = 0;
    cards().forEach((card, index) => {
      const box = card.getBoundingClientRect(),
        distance = Math.abs(box.x + box.width / 2 - center);
      if (distance < nearest) {
        nearest = distance;
        nearestIndex = index;
      }
    });
    if (nearestIndex !== cardIndex) {
      cardIndex = nearestIndex;
      markCurrentCard();
    }
  };
  track.addEventListener(
    'wheel',
    (event) => {
      if (Math.abs(event.deltaY) > Math.abs(event.deltaX) && !track.busy) {
        track.busy = true;
        stepCards(Math.sign(event.deltaY));
        setTimeout(() => (track.busy = false), 420);
      }
    },
    {
      passive: true,
    },
  );
  track.onclick = (event) => {
    const card = event.target.closest('.card');
    if (!card) closeAlbum();
    else if (!event.target.closest('button')) stepCards(cards().indexOf(card) - cardIndex);
  };
  async function openAlbum(pictureFrame) {
    if (state !== 'walk' || travelling) return;
    state = 'opening';
    openFrame = pictureFrame;
    freeMouse();
    if (world) world.items.release();
    returnFocusTo = document.activeElement;
    hoveredFrame = null;
    walkButtonHeld = jumpButtonHeld = false;
    pressedKeys.clear();
    scrollSpeed = 0;
    document.body.classList.add('away');
    flyTarget = pictureFrame;
    canvas.classList.remove('hit');
    const filled = fillAlbum(pictureFrame);
    await animate(1050, (progress) => (flyAmount = progress));
    await filled;
    if (!pictureFrame.texture?.isTexture) await wait(60);
    const from = screenRect(pictureFrame);
    track.scrollLeft = 0;
    element('album').classList.add('open');
    pictureFrame.hub.visible = false;
    state = 'album';
    element('close').focus({
      preventScroll: true,
    });
    await dealCards(from, true);
    cards().forEach((card) => (card.style.zIndex = ''));
  }
  async function closeAlbum() {
    if (state !== 'album') return;
    state = 'closing';
    const pictureFrame = openFrame;
    saveName();
    element('album').classList.remove('open');
    await dealCards(screenRect(pictureFrame), false);
    pictureFrame.hub.visible = true;
    track.textContent = '';
    document.body.classList.remove('away');
    await animate(900, (progress) => (flyAmount = 1 - progress));
    flyTarget = null;
    flyAmount = 0;
    state = 'walk';
    lockMouse();
    if (returnFocusTo?.isConnected && returnFocusTo !== document.body)
      returnFocusTo.focus({
        preventScroll: true,
      });
  }
  element('close').onclick = closeAlbum;
  const saveName = () => {
    if (!openFrame) return;
    const key = slotKey(openFrame.month, openFrame.index),
      title = element('title').value.trim();
    if (title === titleOf(openFrame.month, openFrame.index)) return;
    if (title && title !== MEMORIES[openFrame.month][openFrame.index].title) customTitles[key] = title;
    else delete customTitles[key];
    try {
      localStorage.setItem('walk-names', JSON.stringify(customTitles));
    } catch {}
    element('title').value = titleOf(openFrame.month, openFrame.index);
    element('near').pictureFrame = null;
    refreshFrame(openFrame.month, openFrame.index);
  };
  element('title').onchange = saveName;
  element('title').onkeydown = (event) => {
    if (event.key === 'Enter') event.target.blur();
  };

  /* ---------- whole year ---------- */
  let thumbnailRun = 0;
  async function showYear(atEnd) {
    const yearPage = element('year'),
      thisRun = ++thumbnailRun;
    if (state === 'intro' || yearPage.classList.contains('open')) return;
    returnFocusTo = document.activeElement;
    element('yearTitle').textContent = atEnd ? `That was ${YEAR}` : 'The whole year';
    element('again').hidden = !atEnd;
    yearPage.scrollTop = 0;
    document.body.classList.add('away');
    state = 'year';
    freeMouse();
    walkButtonHeld = jumpButtonHeld = false;
    pressedKeys.clear();
    scrollSpeed = 0;
    element('months').innerHTML = MONTH_NAMES.map(
      (monthName, month) =>
        `<section><div><h3>${monthName}</h3><p>${WORLD_MONTHS[month].place}</p></div><div class="four">${MEMORIES[month].map((_, index) => `<button data-m="${month}" data-i="${index}"><canvas width="420" height="280"></canvas><span></span></button>`).join('')}</div></section>`,
    ).join('');
    const buttons = [...element('months').querySelectorAll('button')];
    buttons.forEach((button) => (button.lastChild.textContent = titleOf(+button.dataset.m, +button.dataset.i)));
    yearPage.classList.add('open');
    element('yearClose').focus({
      preventScroll: true,
    });
    if (!reducedMotion)
      buttons.slice(0, 12).forEach((button, index) =>
        button.animate(
          [
            {
              transform: 'translateY(60px) rotate(4deg)',
              opacity: 0,
            },
            {
              transform: 'none',
              opacity: 1,
            },
          ],
          {
            duration: 700,
            delay: 120 + index * 45,
            easing: 'cubic-bezier(.16,.9,.24,1)',
            fill: 'backwards',
          },
        ),
      );
    for (const button of buttons) {
      if (thisRun !== thumbnailRun) return;
      const month = +button.dataset.m;
      try {
        button.firstChild
          .getContext('2d')
          .drawImage(await drawPicture(picturesFor(month, +button.dataset.i)[0], month, 420), 0, 0, 420, 280);
      } catch {}
      await wait(0);
    }
  }
  function hideYear() {
    thumbnailRun++;
    element('year').classList.remove('open');
    document.body.classList.remove('away');
    state = world ? 'walk' : 'year';
    if (reachedEnd) {
      walked = ROAD_END - 30;
      element('light').style.opacity = 0;
      reachedEnd = false;
    }
    returnFocusTo?.focus?.({
      preventScroll: true,
    });
  }
  element('allBtn').onclick = () => showYear(false);
  element('yearClose').onclick = hideYear;
  element('again').onclick = async () => {
    reachedEnd = false;
    element('light').style.opacity = 0;
    const trip = travel(0);
    await wait(640);
    hideYear();
    await trip;
  };
  element('months').onclick = async (event) => {
    const button = event.target.closest('button');
    if (!button || !world) return;
    const pictureFrame = frames.find(
      (pictureFrame) => pictureFrame.month === +button.dataset.m && pictureFrame.index === +button.dataset.i,
    );
    reachedEnd = false;
    element('light').style.opacity = 0;
    const trip = travel(-pictureFrame.z - 9);
    await wait(640);
    hideYear();
    await trip;
    await wait(700);
    openAlbum(pictureFrame);
  };

  /* ---------- adding photos ---------- */
  let toastTimer;
  const toast = (message) => {
    element('toast').textContent = message;
    element('toast').classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => element('toast').classList.remove('on'), 5200);
  };
  async function takenAt(file) {
    // the camera's own date if the JPEG carries one, else the file date
    try {
      const data = new DataView(await file.slice(0, 131072).arrayBuffer());
      if (data.getUint16(0) === 0xffd8)
        for (let offset = 2; offset < data.byteLength - 10;) {
          const marker = data.getUint16(offset),
            length = data.getUint16(offset + 2);
          if (marker === 0xffe1 && data.getUint32(offset + 4) === 0x45786966) {
            const tiffStart = offset + 10,
              littleEndian = data.getUint16(tiffStart) === 0x4949,
              readUint16 = (position) => data.getUint16(tiffStart + position, littleEndian),
              readUint32 = (position) => data.getUint32(tiffStart + position, littleEndian);
            const findTag = (start, tag) => {
              for (let entry = 0, count = readUint16(start); entry < count; entry++)
                if (readUint16(start + 2 + entry * 12) === tag) return readUint32(start + 10 + entry * 12);
            };
            const exifOffset = findTag(readUint32(4), 0x8769),
              dateOffset = (exifOffset && findTag(exifOffset, 0x9003)) || findTag(readUint32(4), 0x0132);
            if (dateOffset) {
              let text = '';
              for (let i = 0; i < 19; i++) text += String.fromCharCode(data.getUint8(tiffStart + dateOffset + i));
              const parts = text.match(/\d+/g).map(Number);
              if (parts[0] > 1970) return new Date(parts[0], parts[1] - 1, parts[2], parts[3], parts[4], parts[5]);
            }
            break;
          }
          if ((marker & 0xff00) !== 0xff00) break;
          offset += 2 + length;
        }
    } catch {}
    return new Date(file.lastModified);
  }
  async function shrinkPhoto(file) {
    const url = URL.createObjectURL(file);
    try {
      const image = await loadImage(url),
        scale = Math.min(1, 1800 / Math.max(image.width, image.height)),
        surface = document.createElement('canvas');
      surface.width = Math.round(image.width * scale);
      surface.height = Math.round(image.height * scale);
      surface.getContext('2d').drawImage(image, 0, 0, surface.width, surface.height);
      return await new Promise((resolve, reject) =>
        surface.toBlob((blob) => (blob ? resolve(blob) : reject()), 'image/jpeg', 0.88),
      );
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  async function addPhotos(files, targetFrame) {
    files = [...files].filter((file) => file.type.startsWith('image/') || /\.(heic|heif)$/i.test(file.name));
    if (!files.length) return;
    toast(`Adding ${files.length} photo${files.length > 1 ? 's' : ''}…`);
    const added = [];
    let unreadable = 0;
    for (const file of files)
      try {
        const date = await takenAt(file);
        added.push({
          id: crypto.randomUUID(),
          t: +date,
          m: targetFrame ? targetFrame.month : date.getMonth(),
          i: targetFrame ? targetFrame.index : 0,
          blob: await shrinkPhoto(file),
        });
      } catch {
        unreadable++;
      }
    if (!targetFrame)
      for (let month = 0; month < 12; month++) {
        const photos = added.filter((photo) => photo.m === month).sort((a, b) => a.t - b.t);
        photos.forEach((photo, index) => (photo.i = photos.length < 4 ? index : Math.floor((index * 4) / photos.length)));
      }
    added.forEach(rememberPhoto);
    const saved = await changeStoredPhotos((photoStore) => added.forEach(({ url, ...photo }) => photoStore.put(photo)));
    new Set(added.map((photo) => slotKey(photo.m, photo.i))).forEach((key) => refreshFrame(...key.split('-').map(Number)));
    if (targetFrame && state === 'album') {
      await fillAlbum(targetFrame);
      track.scrollLeft = 0;
    }
    const months = [...new Set(added.map((photo) => photo.m))].sort((a, b) => a - b);
    toast(
      [
        added.length
          ? `Added ${added.length} photo${added.length > 1 ? 's' : ''} to ${months.length > 3 ? months.length + ' months' : months.map((month) => MONTH_NAMES[month]).join(', ')}.`
          : '',
        unreadable ? `${unreadable} could not be read. Save ${unreadable > 1 ? 'them' : 'it'} as JPEG or PNG and try again.` : '',
        added.length && !saved ? 'This browser will not keep them after you close the page.' : '',
      ]
        .filter(Boolean)
        .join(' '),
    );
    if (added.length && !targetFrame && state === 'walk')
      travel(-frames.find((pictureFrame) => pictureFrame.month === months[0]).z - 20);
  }
  async function removePhoto(photo) {
    const key = slotKey(photo.m, photo.i);
    ownPhotos[key] = ownPhotos[key].filter((other) => other !== photo);
    URL.revokeObjectURL(photo.url);
    await changeStoredPhotos((photoStore) => photoStore.delete(photo.id));
    await fillAlbum(openFrame);
    refreshFrame(photo.m, photo.i);
  }
  let photoTarget = null;
  const askForPhotos = (pictureFrame) => {
    photoTarget = pictureFrame;
    element('files').value = '';
    element('files').click();
  };
  document.querySelectorAll('.addAny').forEach((button) => (button.onclick = () => askForPhotos(null)));
  element('addHere').onclick = () => askForPhotos(openFrame);
  element('files').onchange = (event) => addPhotos(event.target.files, photoTarget);
  let dragDepth = 0;
  addEventListener('dragenter', (event) => {
    if (event.dataTransfer?.types.includes('Files')) {
      dragDepth++;
      element('drop').hidden = false;
      element('drop').textContent =
        state === 'album' ? 'Drop your photos into this memory' : 'Drop your photos and each one goes to its month';
    }
  });
  addEventListener('dragleave', () => {
    if (dragDepth && !--dragDepth) element('drop').hidden = true;
  });
  addEventListener('dragover', (event) => event.preventDefault());
  addEventListener('drop', (event) => {
    event.preventDefault();
    dragDepth = 0;
    element('drop').hidden = true;
    addPhotos(event.dataTransfer.files, state === 'album' ? openFrame : null);
  });

  /* ---------- start ---------- */
  element('start').onclick = async () => {
    if (!world) {
      state = 'none';
      element('intro').classList.add('gone');
      return showYear(false);
    }
    if (state !== 'intro') return;
    state = 'landing';
    element('intro').classList.add('gone');
    await animate(3000, (progress) => (wideView = 1 - progress));
    wideView = 0;
    state = 'walk';
    document.body.classList.remove('away');
    showMode();
    showMonthName(Math.min(11, Math.floor(walked / MONTH_LENGTH)));
  };
  (async () => {
    try {
      await Promise.race([
        Promise.all(['800 40px Overpass', '600 20px Overpass'].map((font) => document.fonts.load(font))),
        wait(2500),
      ]);
    } catch {}
    database = await openDatabase();
    if (database)
      await new Promise((resolve) => {
        const request = database.transaction('photos').objectStore('photos').getAll();
        request.onsuccess = () => {
          request.result.forEach(rememberPhoto);
          resolve();
        };
        request.onerror = resolve;
      });
    if (!world) {
      element('start').disabled = false;
      return;
    }
    for (let month = 0; month < 12; month++) {
      world.buildMonth(month);
      if (month === 2) requestAnimationFrame(drawFrame);
      element('start').textContent = `Laying the road… ${MONTH_NAMES[month]}`;
      await wait(0);
    }
    element('start').disabled = false;
    element('start').textContent = 'Start walking';
    window.walkReady = true;
  })();
  window.walkTo = walkTo;
  window.roamer = roamer;
  window.walkWorld = world;
}
