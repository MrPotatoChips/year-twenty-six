/* What you can bump into, stand on and climb. Every solid thing is made of a few simple parts, in the model's own measurements:
     { half: [width, depth], top }     a box; half is measured from its middle
     { radius, top }                   a post or a trunk
     { roof: [[w, d, height], [w, d, height]] }   a slope from its lower edge to its upper edge
     { hill: (fromCenter) => height, radius }     a round slope
   Each may have at: [x, z] and bottom. floorOnly parts can be stood on but do not stop you from the side. */
const STEP_UP = 0.55, // this much is stepped onto without jumping
  BODY_HEIGHT = 1.7,
  BODY_RADIUS = 0.35;

const makeSolid = (geometry, parts) => {
  geometry.solidParts = parts;
  return geometry;
};

const JEEP_PARTS = [
  { half: [1.05, 2.15], at: [0, -0.5], top: 2.75 },
  { half: [0.95, 0.75], at: [0, 2.25], top: 1.65 },
];
/* the models in props.js */
const PROP_PARTS = {
  pine: () => [{ radius: 0.35, top: 6.3 }],
  tree: () => [
    { radius: 0.4, top: 4.9 },
    { radius: 1.8, top: 5.1, floorOnly: true },
  ],
  coconutPalm: () => [
    ...[0, 1, 2, 3].map((i) => ({
      radius: 0.24,
      at: [1.35 * ((i + 0.6) / 4) ** 2, 0],
      bottom: i * 1.7 - 0.3,
      top: (i + 1) * 1.7,
    })),
    { radius: 1.1, at: [1.35, 0], top: 6.95, floorOnly: true },
  ],
  bananaPlant: () => [{ radius: 0.2, top: 2 }],
  rock: () => [{ radius: 1.25, hill: (r) => 1.1 * (1 - r ** 4) }],
  kubo: () => [
    { half: [1.55, 1.3], top: 3.4 },
    {
      roof: [
        [2.2, 1.9, 2.55],
        [0.5, 0.16, 4.95],
      ],
    },
  ],
  house: () => [
    { half: [1.88, 1.68], top: 3.5 },
    {
      roof: [
        [2.3, 2.1, 3.42],
        [0.75, 0.5, 4.75],
      ],
    },
  ],
  church: () => [
    { half: [4.4, 6.5], at: [0, -6.5], top: 6.6 },
    {
      at: [0, -6.5],
      roof: [
        [4.4, 6.6, 6.2],
        [0.05, 6.5, 11.6],
      ],
    },
    { half: [4.6, 0.5], at: [0, 0.1], top: 7.7 },
    { half: [2.2, 0.45], at: [0, 0.1], top: 10 },
    { radius: 2.25, at: [7.4, -0.6], top: 12.1 },
  ],
  jeep: () => JEEP_PARTS,
  carabao: () => [{ half: [0.6, 1.5], top: 2 }],
  bambooPole: (height = 5.4) => [{ radius: 0.1, top: height }],
  flowerArch: () => [
    ...[-3.95, 3.95].map((x) => ({ radius: 0.3, at: [x, 0], top: 2.4 })),
    { half: [4.2, 0.5], archHeight: 5.3, floorOnly: true },
  ],
};
for (const [name, partsFor] of Object.entries(PROP_PARTS)) {
  const build = PROPS[name];
  PROPS[name] = (...options) => makeSolid(build(...options), partsFor(...options));
}

/* all the solid things of the world, sorted into squares so only the ones around you are looked at */
function createSolids() {
  const SQUARE = 12,
    squares = new Map();
  const reachOf = (part) => {
    const [width, depth] = part.half || part.roof?.[0] || [part.radius, part.radius],
      [x, z] = part.at || [0, 0];
    return Math.hypot(Math.abs(x) + width, Math.abs(z) + depth);
  };
  const toSquare = (value) => Math.floor(value / SQUARE);

  return {
    /* solid: { x, y, z, turn, scale, stretchY, parts } */
    add(solid) {
      const reach = Math.max(...solid.parts.map(reachOf)) * (solid.scale || 1) + 1;
      for (let i = toSquare(solid.x - reach); i <= toSquare(solid.x + reach); i++)
        for (let j = toSquare(solid.z - reach); j <= toSquare(solid.z + reach); j++) {
          const key = i + ',' + j;
          if (!squares.has(key)) squares.set(key, []);
          squares.get(key).push(solid);
        }
    },
    around: (x, z) => squares.get(toSquare(x) + ',' + toSquare(z)) || [],
  };
}

/* a point seen from a part of a solid, with that part's size in the world's measurements */
function seenFromPart(solid, part, x, z) {
  const scale = solid.scale || 1,
    cos = Math.cos(solid.turn || 0),
    sin = Math.sin(solid.turn || 0),
    [middleX, middleZ] = part.at || [0, 0],
    dx = x - solid.x,
    dz = z - solid.z;
  return { x: dx * cos - dz * sin - middleX * scale, z: dx * sin + dz * cos - middleZ * scale, scale, cos, sin };
}

/* how high you would stand on this part at (x, z), or null beside it */
function floorOfPart(solid, part, x, z) {
  const local = seenFromPart(solid, part, x, z),
    heightScale = local.scale * (solid.stretchY || 1),
    acrossX = Math.abs(local.x) / local.scale,
    acrossZ = Math.abs(local.z) / local.scale,
    margin = 0.2 / local.scale;
  if (part.roof) {
    const [low, high] = part.roof;
    if (acrossX > low[0] || acrossZ > low[1]) return null;
    const climb = Math.min(1, (low[0] - acrossX) / (low[0] - high[0]), (low[1] - acrossZ) / (low[1] - high[1]));
    return solid.y + lerp(low[2], high[2], climb) * heightScale;
  }
  if (part.half) {
    if (acrossX > part.half[0] + margin || acrossZ > part.half[1] + margin) return null;
    if (part.archHeight)
      return solid.y + part.archHeight * Math.sqrt(Math.max(0, 1 - (local.x / local.scale / 4.2) ** 2)) * heightScale;
    if (part.slope) return solid.y + part.top + (part.slope * local.z) / part.half[1];
    return solid.y + part.top * heightScale;
  }
  const fromCenter = Math.hypot(acrossX, acrossZ);
  if (part.hill) return fromCenter < part.radius ? solid.y + part.hill(fromCenter / part.radius) * heightScale : null;
  return fromCenter < part.radius + margin ? solid.y + part.top * heightScale : null;
}

/* if a body standing at (x, y, z) is inside this part: which way out, and how far. margin: also counts nearly touching */
function wayOutOfPart(solid, part, x, y, z, margin = 0) {
  if (part.floorOnly || part.roof || part.hill) return null;
  const local = seenFromPart(solid, part, x, z),
    heightScale = local.scale * (solid.stretchY || 1),
    slopeHeight = part.slope ? (part.slope * clamp(local.z, -part.half[1], part.half[1])) / part.half[1] : 0,
    top = solid.y + part.top * (part.slope === undefined ? heightScale : 1) + slopeHeight,
    bottom = part.thickness ? top - part.thickness : solid.y + (part.bottom ?? -3) * heightScale;
  if (y + STEP_UP >= top || y + BODY_HEIGHT <= bottom) return null;
  let outX, outZ, depth;
  if (part.half) {
    const depthX = part.half[0] * local.scale + BODY_RADIUS + margin - Math.abs(local.x),
      depthZ = part.half[1] * local.scale + (part.thickness ? 0 : BODY_RADIUS + margin) - Math.abs(local.z);
    if (depthX <= 0 || depthZ <= 0) return null;
    if (depthX < depthZ || part.thickness) [outX, outZ, depth] = [Math.sign(local.x) || 1, 0, depthX];
    else [outX, outZ, depth] = [0, Math.sign(local.z) || 1, depthZ];
  } else {
    const fromCenter = Math.hypot(local.x, local.z) || 0.001;
    depth = part.radius * local.scale + BODY_RADIUS + margin - fromCenter;
    if (depth <= 0) return null;
    [outX, outZ] = [local.x / fromCenter, local.z / fromCenter];
  }
  return { x: outX * local.cos + outZ * local.sin, z: -outX * local.sin + outZ * local.cos, depth: depth - margin, top };
}
