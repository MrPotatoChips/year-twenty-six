/* The main road, the looping side roads and the yellow signs. */
const LOOP_ROAD_SIDE_COLORS = { asphalt: '#7d808c', stone: '#8d7f7c', cobble: '#5d666c', dirt: '#8a6a49', plank: '#7a5b3e' };
const LOOP_ROADS = [
  { side: -1, distance: 12, size: 1 },
  { side: 1, distance: 62, size: 1.15 },
  { side: -1, distance: 88, size: 0.9 },
  { side: 1, distance: 4, size: 0.85 },
];
/* the shape of one loop: [away from the road, along the road, height] */
const LOOP_PATH = [
  [2.4, 0, 0.06],
  [7, 7, 0.4],
  [15, 15, 1.2],
  [27, 20, 4],
  [37, 12, 6.5],
  [36, -1, 8],
  [25, -5, 8.6],
  [17, 5, 9.4],
  [22, 20, 10],
  [38, 30, 9],
  [60, 34, 6],
  [84, 30, 4],
];

const canvasTexture = (canvas) => {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
};

/* one tile of road, painted once per surface */
const roadTextureCache = {};
function roadTexture(surface, withLaneMarks) {
  const key = surface + !!withLaneMarks;
  if (roadTextureCache[key]) return roadTextureCache[key];
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d'),
    random = seededRandom(surface.length * 7 + 3);
  ctx.scale(2, 2); // painted as 256 by 512, at twice the sharpness
  const baseColor = {
    asphalt: '#565a66',
    stone: '#cfc4be',
    cobble: '#8c9398',
    dirt: '#c9a77c',
    plank: '#b18a63',
  }[surface];
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 256, 512);
  const spots = (count, colors, minSize, extraSize) => {
    for (let i = 0; i < count; i++) {
      ctx.fillStyle = colors[i % colors.length];
      ctx.beginPath();
      ctx.ellipse(
        random() * 256,
        random() * 512,
        minSize + random() * extraSize,
        (minSize + random() * extraSize) * 0.6,
        random() * 3,
        0,
        7,
      );
      ctx.fill();
    }
  };
  if (surface === 'asphalt') {
    spots(500, ['#4d515c', '#62666f', '#474b56'], 1, 4);
  }
  if (surface === 'dirt') spots(420, ['#b8946a', '#d8b98f', '#a98660', '#dcc3a0'], 2, 7);
  if (surface === 'stone' || surface === 'cobble') {
    const stoneColors =
        surface === 'stone' ? ['#ded5cf', '#c9beb8', '#e6dfd8', '#d2c2c0'] : ['#a3abb0', '#8d979d', '#b6bcbc', '#7d878e'],
      stoneSize = surface === 'stone' ? 64 : 32;
    ctx.fillStyle = surface === 'stone' ? '#a99a94' : '#59636a';
    ctx.fillRect(0, 0, 256, 512);
    for (let y = 0; y < 512; y += stoneSize)
      for (let x = -stoneSize; x < 256; x += stoneSize) {
        ctx.fillStyle = stoneColors[Math.floor(random() * 4)];
        ctx.beginPath();
        ctx.roundRect(x + (((y / stoneSize) % 2) * stoneSize) / 2 + 2, y + 2, stoneSize - 4, stoneSize - 4, stoneSize / 5);
        ctx.fill();
        // light on the upper edge and shade on the lower one round the stone off
        const roundness = ctx.createLinearGradient(0, y, 0, y + stoneSize);
        roundness.addColorStop(0, 'rgba(255,255,255,.28)');
        roundness.addColorStop(0.3, 'rgba(255,255,255,0)');
        roundness.addColorStop(0.7, 'rgba(40,30,30,0)');
        roundness.addColorStop(1, 'rgba(40,30,30,.34)');
        ctx.fillStyle = roundness;
        ctx.fill();
      }
    if (surface === 'stone') spots(120, ['#ffb7d0', '#ffd6e4', '#ff9dc0'], 3, 4);
  }
  if (surface === 'plank')
    for (let y = 0; y < 512; y += 32) {
      ctx.fillStyle = ['#b98f66', '#a67f59', '#c49c74', '#ad8761'][Math.floor(random() * 4)];
      ctx.fillRect(0, y, 256, 30);
      ctx.fillStyle = '#5a412c';
      ctx.fillRect(0, y + 29, 256, 3);
      ctx.strokeStyle = 'rgba(80,50,25,.25)';
      for (let grain = 0; grain < 3; grain++) {
        ctx.beginPath();
        ctx.moveTo(0, y + 6 + grain * 8);
        ctx.bezierCurveTo(80, y + 2 + grain * 8, 160, y + 12 + grain * 8, 256, y + 6 + grain * 8);
        ctx.stroke();
      }
    }
  for (let i = 0; i < 9000; i++) {
    // fine grit
    ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.1)' : 'rgba(30,20,15,.13)';
    ctx.fillRect(random() * 256, random() * 512, 0.5 + random() * 1.3, 0.5 + random() * 1.3);
  }
  if (withLaneMarks) {
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    ctx.fillRect(12, 0, 9, 512);
    ctx.fillRect(235, 0, 9, 512);
    ctx.fillRect(123, 60, 10, 190);
    ctx.fillRect(123, 316, 10, 190);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  return (roadTextureCache[key] = texture);
}

/* its ends fade out, so one month's surface dissolves into the next */
function createMainRoad(monthNumber, settings, startZ, endZ) {
  const isPlank = settings.road === 'plank',
    columns = [-2.9, -2.35, 2.35, 2.9];
  const fromZ = monthNumber ? startZ + 7 : 60,
    toZ = monthNumber === 11 ? endZ : startZ - MONTH_LENGTH - 7,
    rows = Math.round((fromZ - toZ) / 1.2);
  const positions = [],
    uvs = [],
    colors = [],
    triangles = [];
  for (let row = 0; row <= rows; row++) {
    const z = lerp(fromZ, toZ, row / rows),
      x = roadX(z),
      y = roadY(z),
      fadeIn = monthNumber ? 1 - smoothstep(fromZ - 14, fromZ, z) : 1;
    columns.forEach((offset, column) => {
      const isMiddle = column % 3,
        wobble = isPlank ? 0 : (noise(z * 0.8, column * 9) - 0.5) * 0.6;
      positions.push(x + offset + (isMiddle ? 0 : wobble), y + 0.06 + monthNumber * 0.0008 + (isPlank ? 0.05 : 0), z);
      uvs.push((offset + 2.9) / 5.8, -z / 11);
      colors.push(1, 1, 1, (isMiddle || isPlank ? 1 : 0) * fadeIn);
    });
    if (row < rows)
      for (let column = 0; column < 3; column++) {
        const corner = row * 4 + column;
        triangles.push(corner, corner + 1, corner + 4, corner + 1, corner + 5, corner + 4);
      }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 4));
  geometry.setIndex(triangles);
  geometry.computeVertexNormals();
  const road = new THREE.Mesh(
    geometry,
    createRoadMaterial(settings.road, {
      vertexColors: true,
      transparent: true,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
  );
  road.receiveShadow = true;
  road.renderOrder = monthNumber * 0.01;
  road.frustumCulled = false;
  return road;
}

/* where one looping side road runs */
const loopRoadPath = (startZ, { side, distance, size }) =>
  LOOP_PATH.map(([away, along, height]) => {
    const fromRoad = away < 3 ? away : away * size,
      z = startZ - distance - along * size,
      x = roadX(z) + side * fromRoad;
    return new THREE.Vector3(x, Math.max(roadY(z), height > 0.5 ? groundHeight(x, z) * 0.6 : -9) + height + 0.02, z);
  });

/* a slab following a path; returns its centre line, each point with the direction to its right edge */
function addLoopRoad(group, path, width, surfaceTexture, sideColor) {
  const curve = new THREE.CatmullRomCurve3(path, false, 'centripetal'),
    STEPS = 110,
    THICKNESS = 0.55,
    length = curve.getLength(),
    centerLine = [];
  const topPositions = [],
    topUvs = [],
    topTriangles = [],
    slabPositions = [],
    slabTriangles = [];
  for (let i = 0; i <= STEPS; i++) {
    const center = curve.getPointAt(i / STEPS),
      forward = curve.getTangentAt(i / STEPS);
    const toEdge = new THREE.Vector3(-forward.z, 0, forward.x).normalize().multiplyScalar(width / 2),
      left = center.clone().sub(toEdge),
      right = center.clone().add(toEdge);
    centerLine.push({ center, toEdge });
    topPositions.push(left.x, left.y, left.z, right.x, right.y, right.z);
    topUvs.push(0, ((i / STEPS) * length) / 7, 1, ((i / STEPS) * length) / 7);
    slabPositions.push(
      left.x,
      left.y - 0.01,
      left.z,
      left.x,
      left.y - THICKNESS,
      left.z,
      right.x,
      right.y - THICKNESS,
      right.z,
      right.x,
      right.y - 0.01,
      right.z,
    );
    if (i === STEPS) break;
    const top = i * 2,
      slab = i * 4;
    topTriangles.push(top, top + 1, top + 2, top + 1, top + 3, top + 2);
    for (let k = 0; k < 3; k++)
      slabTriangles.push(slab + k, slab + k + 4, slab + k + 1, slab + k + 1, slab + k + 4, slab + k + 5);
  }
  const createMesh = (positions, triangles, uvs, look) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    if (uvs) geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(triangles);
    geometry.computeVertexNormals();
    return new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ ...look, side: THREE.DoubleSide }));
  };
  const surface = createMesh(topPositions, topTriangles, topUvs, { map: surfaceTexture }),
    slab = createMesh(slabPositions, slabTriangles, null, { color: sideColor });
  surface.castShadow = surface.receiveShadow = slab.castShadow = true;
  group.add(surface, slab);
  return centerLine;
}

/* a yellow diamond: the month's name, or one of four arrows */
function drawSign(canvas, text, arrow) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 512, 512);
  ctx.save();
  ctx.translate(256, 256);
  ctx.rotate(Math.PI / 4);
  for (const [halfSize, color, corner] of [
    [172, '#c57f0a', 26],
    [168, '#f8b21f', 24],
    [154, '#14130f', 18],
    [146, '#f8b21f', 14],
  ]) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(-halfSize, -halfSize, halfSize * 2, halfSize * 2, corner);
    ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = ctx.strokeStyle = '#14130f';

  if (text) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    let fontSize = 100;
    do ctx.font = `800 ${(fontSize -= 2)}px Overpass, "Segoe UI", sans-serif`;
    while (ctx.measureText(text).width > 300);
    ctx.fillText(text, 256, 236);
    ctx.font = '700 46px Overpass, "Segoe UI", sans-serif';
    ctx.fillText(YEAR, 256, 312);
    return;
  }

  ctx.lineWidth = 36;
  ctx.lineCap = 'butt';
  ctx.lineJoin = 'round';
  const arrowHead = (x, y, angle) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, -52);
    ctx.lineTo(52, 26);
    ctx.lineTo(-52, 26);
    ctx.fill();
    ctx.restore();
  };
  ctx.beginPath();
  if (arrow === 'straight') {
    ctx.moveTo(256, 390);
    ctx.lineTo(256, 190);
    ctx.stroke();
    arrowHead(256, 165, 0);
  }
  if (arrow === 'right') {
    ctx.moveTo(215, 385);
    ctx.lineTo(215, 260);
    ctx.quadraticCurveTo(215, 215, 262, 215);
    ctx.lineTo(300, 215);
    ctx.stroke();
    arrowHead(322, 215, Math.PI / 2);
  }
  if (arrow === 'uTurn') {
    ctx.moveTo(205, 385);
    ctx.lineTo(205, 235);
    ctx.arc(257, 235, 52, Math.PI, 0);
    ctx.lineTo(309, 270);
    ctx.stroke();
    arrowHead(309, 290, Math.PI);
  }
  if (arrow === 'fork') {
    ctx.moveTo(256, 390);
    ctx.lineTo(256, 310);
    ctx.lineTo(196, 215);
    ctx.moveTo(256, 310);
    ctx.lineTo(316, 215);
    ctx.stroke();
    arrowHead(184, 196, -0.56);
    arrowHead(328, 196, 0.56);
  }
}
const SIGN_ARROWS = ['straight', 'right', 'uTurn', 'fork'];
