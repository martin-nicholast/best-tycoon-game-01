// The screenshot scenes behind ?shot=title|build|staff|profit. Each one plays the
// real rules forward from a fresh world for a fixed number of steps, so the frame is
// what a short session really looks like and the same seed always gives the same frame.

import { SCREEN_PLAY, SCREEN_PROFIT, SCREEN_TITLE, build, endDay, fastForward, hire, nextDay, startGame } from './world.js';

const BUILD_SECONDS = 40;

/** Play the opening moves: build all three shop types, hire staff, run the day. */
function openPlaza(world) {
  startGame(world);
  // a day-two plaza: the money a player has banked by then, so all three shop
  // types can stand at once for the screenshot
  world.money = 620;
  build(world, 0, 'taco');
  build(world, 1, 'juice');
  build(world, 2, 'arcade');
  hire(world, 'cook');
  hire(world, 'server');
}

/**
 * Set `world` to the named scene (title, build, staff or profit; any other name is
 * title) and return the screen to draw.
 */
export function stageShot(name, world) {
  if (name === 'build') {
    openPlaza(world);
    fastForward(world, BUILD_SECONDS);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'staff') {
    openPlaza(world);
    fastForward(world, BUILD_SECONDS);
    world.staffOpen = true;
    return { screen: SCREEN_PLAY };
  }
  if (name === 'profit') {
    openPlaza(world);
    fastForward(world, BUILD_SECONDS);
    endDay(world);
    return { screen: SCREEN_PROFIT };
  }
  if (name === 'play') {
    openPlaza(world);
    fastForward(world, BUILD_SECONDS);
    return { screen: SCREEN_PLAY };
  }
  return { screen: SCREEN_TITLE };
}

export { nextDay };
