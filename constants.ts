
export const GAME_WIDTH = 800;
export const GAME_HEIGHT = 600;

export const CAT_WIDTH = 60;
export const CAT_HEIGHT = 60;
export const CAT_Y_POSITION = GAME_HEIGHT - CAT_HEIGHT - 20; // Fixed Y position for the cat
export const CAT_SPEED_PIXELS_PER_FRAME = 8; // Adjust for smoother or faster movement

export const INITIAL_SNOWFLAKE_SPEED = 1; // pixels per frame
export const MAX_SNOWFLAKE_SPEED = 5;
export const SNOWFLAKE_SIZE_MIN = 15;
export const SNOWFLAKE_SIZE_MAX = 30;

export const INITIAL_SNOWFLAKE_SPAWN_INTERVAL_MS = 1000; // milliseconds
export const MIN_SNOWFLAKE_SPAWN_INTERVAL_MS = 200;

export const DIFFICULTY_INCREASE_INTERVAL_MS = 10000; // Increase difficulty every 10 seconds
export const SPEED_INCREASE_PER_DIFFICULTY = 0.2; // How much speed increases
export const SPAWN_INTERVAL_DECREASE_PER_DIFFICULTY = 50; // How much spawn interval decreases
