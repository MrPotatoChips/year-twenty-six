/* The body you roam with: it walks, runs, jumps, climbs, swims, glides and falls. app.js reads the keys and moves the camera.
   y is where the feet are. */
function createRoamer(world) {
  const WALK_SPEED = 4.6,
    RUN_SPEED = 9.5,
    SWIM_SPEED = 3,
    CLIMB_SPEED = 3.2,
    JUMP_SPEED = 6.2,
    GRAVITY = 16,
    GLIDE_SPEED = 11,
    GLIDE_LIFT = 10, // the push up when the kite opens
    GLIDE_SINK = 1.5,
    WATER_LEVEL = -0.85,
    FLOATING_FEET = WATER_LEVEL - 1.3, // the head stays above the water
    FARTHEST_FROM_ROAD = 115,
    LAST_Z = -(MONTH_LENGTH * 12 + 110);

  const body = {
    x: 0,
    y: 0,
    z: 0,
    isGrounded: true,
    isClimbing: false,
    isSwimming: false,
    isGliding: false,
    canClimb: false,
    pace: 0,
  };
  let upSpeed = 0,
    speedX = 0,
    speedZ = 0,
    jumpHeldFor = 0,
    hasLifted = false;

  const solidsAround = () => [...world.solids.around(body.x, body.z), ...world.traffic.solids(body.x, body.z)];

  /* the highest thing under the feet; anything up to one step higher counts */
  function floorUnder(solids, feet) {
    let floor = groundSurface(body.x, body.z);
    for (const solid of solids)
      for (const part of solid.parts) {
        const height = floorOfPart(solid, part, body.x, body.z);
        if (height !== null && height > floor && height <= feet + STEP_UP) floor = height;
      }
    return floor;
  }

  function pushOutOfWalls(solids) {
    for (let round = 0; round < 2; round++)
      for (const solid of solids)
        for (const part of solid.parts) {
          if (body.isClimbing && part.thickness) continue; // climbing a pillar brings you up through the road on top
          const way = wayOutOfPart(solid, part, body.x, body.y, body.z);
          if (!way) continue;
          body.x += way.x * way.depth;
          body.z += way.z * way.depth;
        }
  }

  /* the wall or trunk you are touching, if any */
  function wallAtHand(solids) {
    let nearest = null;
    for (const solid of solids)
      for (const part of solid.parts) {
        if (part.thickness) continue;
        const way = wayOutOfPart(solid, part, body.x, body.y, body.z, 0.3);
        if (way && (!nearest || way.depth > nearest.depth)) nearest = way;
      }
    return nearest;
  }

  function stayInTheWorld() {
    body.z = clamp(body.z, LAST_Z, 45);
    const middle = roadX(body.z);
    body.x = clamp(body.x, middle - FARTHEST_FROM_ROAD, middle + FARTHEST_FROM_ROAD);
  }

  return {
    body,
    place(x, z, y = null) {
      body.x = x;
      body.z = z;
      stayInTheWorld();
      body.y = y ?? groundSurface(body.x, body.z);
      upSpeed = speedX = speedZ = jumpHeldFor = 0;
      body.isClimbing = body.isSwimming = body.isGliding = false;
      const solids = solidsAround();
      pushOutOfWalls(solids);
      body.y = floorUnder(solids, body.y);
    },

    /* facing and pitch: the camera's angles. forward and sideways: -1 to 1 */
    move(seconds, { facing, pitch = 0, forward, sideways, isRunning, wantsJump }) {
      let solids = solidsAround();
      const wasHeldFor = jumpHeldFor;
      jumpHeldFor = wantsJump ? jumpHeldFor + seconds : 0;

      const dive = clamp(-pitch * 1.4, -0.25, 1); // looking down makes the kite dive and speed up
      const strength = Math.min(1, Math.hypot(forward, sideways)),
        speed = strength * (body.isSwimming ? SWIM_SPEED * (isRunning ? 1.5 : 1) : isRunning ? RUN_SPEED : WALK_SPEED),
        length = Math.hypot(forward, sideways) || 1,
        isFlying = body.isGliding,
        glideSpeed = (GLIDE_SPEED + dive * 10) * (forward < -0.3 ? 0.5 : 1),
        wantedX = isFlying
          ? -Math.sin(facing) * glideSpeed + Math.cos(facing) * sideways * 4
          : ((-Math.sin(facing) * forward + Math.cos(facing) * sideways) / length) * speed,
        wantedZ = isFlying
          ? -Math.cos(facing) * glideSpeed - Math.sin(facing) * sideways * 4
          : ((-Math.cos(facing) * forward - Math.sin(facing) * sideways) / length) * speed,
        grip = 1 - Math.exp(-seconds * (body.isGrounded || body.isSwimming ? 11 : 2.5));
      speedX += (wantedX - speedX) * grip;
      speedZ += (wantedZ - speedZ) * grip;

      // climbing: hold jump against something
      const wall = wallAtHand(solids);
      body.canClimb = !!wall;
      const wasClimbing = body.isClimbing;
      body.isClimbing = !!wall && wantsJump && (wasClimbing || jumpHeldFor > 0.22 || !body.isGrounded);
      if (body.isClimbing) {
        body.isGliding = false;
        body.y += CLIMB_SPEED * seconds;
        upSpeed = 0;
        // lean against it, and slide sideways only
        const inward = speedX * wall.x + speedZ * wall.z;
        speedX = (speedX - wall.x * inward) * 0.6 - wall.x * 0.8;
        speedZ = (speedZ - wall.z * inward) * 0.6 - wall.z * 0.8;
        body.lastWall = wall;
      } else if (wasClimbing && wantsJump && body.lastWall) {
        // over the edge
        body.x -= body.lastWall.x * 0.6;
        body.z -= body.lastWall.z * 0.6;
        body.y = Math.max(body.y, body.lastWall.top - 0.1);
        upSpeed = 1;
        body.lastWall = null;
      } else if (wantsJump && !wasHeldFor && (body.isGrounded || body.isSwimming)) {
        upSpeed = body.isSwimming ? JUMP_SPEED * 0.8 : JUMP_SPEED;
        body.isGrounded = body.isSwimming = false;
      } else if (wantsJump && !wasHeldFor) {
        // in the air: open the kite, or fold it again. It only lifts you once, until you land
        body.isGliding = !body.isGliding;
        if (body.isGliding && !hasLifted) upSpeed = GLIDE_LIFT;
        hasLifted = true;
      }

      // small steps, so nothing thin is jumped through
      const steps = Math.max(1, Math.ceil((Math.hypot(speedX, speedZ) * seconds) / 0.2)),
        fromX = body.x,
        fromZ = body.z;
      for (let step = 0; step < steps; step++) {
        body.x += (speedX * seconds) / steps;
        body.z += (speedZ * seconds) / steps;
        stayInTheWorld();
        pushOutOfWalls(solids);
        if (body.isGrounded) body.y = Math.max(body.y, floorUnder(solids, body.y));
      }
      solids = solidsAround();

      const feetBefore = body.y;
      if (!body.isClimbing) {
        if (body.isGliding) upSpeed += (-(GLIDE_SINK + dive * 6) - upSpeed) * (1 - Math.exp(-seconds * 1.8));
        else upSpeed = Math.max(-28, upSpeed - GRAVITY * seconds);
        body.y += upSpeed * seconds;
      }
      const floor = floorUnder(solids, Math.max(body.y, feetBefore)),
        isWater = isFloodedAt(body.z) && floor < FLOATING_FEET;
      if (isWater && body.y < FLOATING_FEET + 0.15 && upSpeed <= 0) {
        body.isSwimming = true;
        body.isGrounded = false;
        upSpeed = 0;
        body.y += (FLOATING_FEET - body.y) * (1 - Math.exp(-seconds * 6));
      } else {
        body.isSwimming = false;
        const staysDown = body.isGrounded && upSpeed <= 0 && body.y - floor < 0.45; // walking downhill is not falling
        body.isGrounded = !body.isClimbing && upSpeed <= 0 && (body.y <= floor || staysDown);
        if (body.isGrounded || body.y < floor) {
          // big steps are climbed smoothly
          body.y = body.y < floor ? Math.min(floor, Math.max(body.y + seconds * 7, floor - STEP_UP)) : floor;
          upSpeed = Math.max(0, upSpeed);
          if (body.isGrounded) upSpeed = 0;
        }
      }
      if (body.isGrounded || body.isSwimming || body.isClimbing) body.isGliding = hasLifted = false;
      body.pace = Math.hypot(body.x - fromX, body.z - fromZ) / Math.max(seconds, 0.001);
    },
  };
}
