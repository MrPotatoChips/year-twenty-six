/* Where the road goes and how the land rises around it.
   The road runs toward -z. Every month takes up MONTH_LENGTH of it, and side is how far you are to the right of the road. */
const MONTH_LENGTH = 130;
const WORLD_MONTHS = []; // each file in this folder's parent, 01-enero.js to 12-disyembre.js, fills in one

/* the four pictures of a month: how far into the month, and which side of the road (1 right, -1 left) */
const PICTURE_SPOTS = [
  { distance: 28, side: 1 },
  { distance: 51, side: -1 },
  { distance: 75, side: 1 },
  { distance: 99, side: -1 },
];
/* true where something tall on this side would hide a picture */
const hidesPicture = (distance, side) =>
  PICTURE_SPOTS.some((spot) => spot.side === side && spot.distance - distance > -3 && spot.distance - distance < 13);

const lerp = (from, to, amount) => from + (to - from) * amount;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const smoothstep = (start, end, value) => {
  const t = clamp((value - start) / (end - start), 0, 1);
  return t * t * (3 - 2 * t);
};

/* neighbouring months melt into each other: which two months surround z, and how far along we are between them */
const monthBlendAt = (z) => {
  const position = clamp(-z / MONTH_LENGTH - 0.5, 0, 10.9999),
    index = Math.floor(position);
  return { from: WORLD_MONTHS[index], to: WORLD_MONTHS[index + 1], amount: smoothstep(0.37, 0.63, position - index) };
};
const blended = ({ from, to, amount }, setting) =>
  Array.isArray(from[setting])
    ? from[setting].map((value, i) => lerp(value, to[setting][i], amount))
    : lerp(from[setting], to[setting], amount);

const hashNoise = (x, z) => {
  const value = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
  return value - Math.floor(value);
};
const noise = (x, z) => {
  const cellX = Math.floor(x),
    cellZ = Math.floor(z),
    acrossX = smoothstep(0, 1, x - cellX),
    acrossZ = smoothstep(0, 1, z - cellZ);
  const nearEdge = lerp(hashNoise(cellX, cellZ), hashNoise(cellX + 1, cellZ), acrossX);
  const farEdge = lerp(hashNoise(cellX, cellZ + 1), hashNoise(cellX + 1, cellZ + 1), acrossX);
  return lerp(nearEdge, farEdge, acrossZ);
};

const roadX = (z) => 6 * Math.sin(z * 0.019) + 3 * Math.sin(z * 0.043);
const roadY = (z) => blended(monthBlendAt(z), 'roadHills') * (0.65 + 0.65 * Math.sin(z * 0.035));

function groundHeight(x, z) {
  const blend = monthBlendAt(z),
    side = x - roadX(z),
    fromRoad = Math.abs(side);
  const bumps = noise(x * 0.035 + 9, z * 0.035) * 0.75 + noise(x * 0.11, z * 0.11 + 5) * 0.25;
  const landHeight = blended(blend, 'landHeight'),
    terraces = blended(blend, 'terraces');
  let rise =
    landHeight * (bumps - 0.22) * smoothstep(5, 45, fromRoad) +
    blended(blend, side < 0 ? 'dipLeft' : 'dipRight') * smoothstep(3.4, 9, fromRoad);
  if (terraces > 0.01) {
    // cut the slope into steps
    const steps = (landHeight * (0.12 + bumps * 0.9) * smoothstep(6, 62, fromRoad)) / 1.5;
    rise = lerp(rise, (Math.floor(steps) + smoothstep(0.76, 1, steps % 1)) * 1.5, terraces);
  }
  return (
    blended(blend, 'roadHills') * (0.65 + 0.65 * Math.sin(z * 0.035)) +
    rise +
    (noise(x * 0.5, z * 0.5) - 0.5) * 0.25 * smoothstep(3, 5, fromRoad)
  );
}

/* the ground is drawn as a net of points, closer together near the road. The net of one month: */
const groundNet = (monthNumber) => {
  const isDetailed = monthNumber === 7, // Banaue's steps need a finer net
    fromZ = monthNumber ? -monthNumber * MONTH_LENGTH : 60,
    toZ = -(monthNumber + 1) * MONTH_LENGTH - (monthNumber === 11 ? 170 : 0),
    length = fromZ - toZ;
  return { isDetailed, fromZ, toZ, length, columns: isDetailed ? 190 : 88, rows: Math.round(length / (isDetailed ? 1.1 : 2.2)) };
};
const netToSide = (across) => Math.sign(across) * (Math.abs(across) * 34 + Math.abs(across) ** 3 * 116); // across: -1 to 1
const sideToNet = (side) => {
  let across = Math.min(1, Math.abs(side) / 60);
  for (let i = 0; i < 8; i++) across -= (across * 34 + across ** 3 * 116 - Math.abs(side)) / (34 + 348 * across ** 2);
  return Math.sign(side) * across;
};
const monthAt = (z) => clamp(Math.floor(-z / MONTH_LENGTH), 0, 11);
const isFloodedAt = (z) => !!WORLD_MONTHS[monthAt(z)].flooded;

/* the height of the ground as it is drawn, for the feet to stand on */
function groundSurface(x, z) {
  const { fromZ, length, columns, rows } = groundNet(monthAt(z)),
    row = clamp(((fromZ - z) / length) * rows, 0, rows - 0.001);
  const heightInRow = (rowNumber) => {
    const rowZ = fromZ - (rowNumber / rows) * length,
      column = clamp(((sideToNet(x - roadX(rowZ)) + 1) / 2) * columns, 0, columns - 0.001),
      heightAt = (columnNumber) => {
        const cornerX = roadX(rowZ) + netToSide((columnNumber / columns) * 2 - 1);
        return groundHeight(cornerX, rowZ);
      };
    return lerp(heightAt(Math.floor(column)), heightAt(Math.floor(column) + 1), column % 1);
  };
  const ground = lerp(heightInRow(Math.floor(row)), heightInRow(Math.floor(row) + 1), row % 1);
  return Math.abs(x - roadX(z)) < 2.7 ? Math.max(ground, roadY(z) + 0.08) : ground;
}
