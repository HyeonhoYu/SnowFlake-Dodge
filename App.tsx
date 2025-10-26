
import React, { useState, useEffect, useCallback, useRef } from 'react';
import Cat from './components/Cat';
import Snowflake from './components/Snowflake';
import { SnowflakeType } from './types';
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  CAT_WIDTH,
  CAT_HEIGHT,
  CAT_Y_POSITION,
  CAT_SPEED_PIXELS_PER_FRAME,
  INITIAL_SNOWFLAKE_SPEED,
  MAX_SNOWFLAKE_SPEED,
  SNOWFLAKE_SIZE_MIN,
  SNOWFLAKE_SIZE_MAX,
  INITIAL_SNOWFLAKE_SPAWN_INTERVAL_MS,
  MIN_SNOWFLAKE_SPAWN_INTERVAL_MS,
  DIFFICULTY_INCREASE_INTERVAL_MS,
  SPEED_INCREASE_PER_DIFFICULTY,
  SPAWN_INTERVAL_DECREASE_PER_DIFFICULTY,
} from './constants';

function App() {
  const [catX, setCatX] = useState(GAME_WIDTH / 2 - CAT_WIDTH / 2);
  const [snowflakes, setSnowflakes] = useState<SnowflakeType[]>([]);
  const [score, setScore] = useState(0);
  const [difficultyLevel, setDifficultyLevel] = useState(1);
  const [isGameOver, setIsGameOver] = useState(false);
  const [currentSnowflakeSpeed, setCurrentSnowflakeSpeed] = useState(INITIAL_SNOWFLAKE_SPEED);
  const [currentSnowflakeSpawnInterval, setCurrentSnowflakeSpawnInterval] = useState(INITIAL_SNOWFLAKE_SPAWN_INTERVAL_MS);

  // Refs for game loop and keyboard state
  const lastFrameTimeRef = useRef(0);
  const timeSinceLastSnowflakeRef = useRef(0);
  const timeSinceDifficultyIncreaseRef = useRef(0);
  const animationFrameIdRef = useRef<number | null>(null);
  const keysPressedRef = useRef<{ [key: string]: boolean }>({});

  const catRect = {
    x: catX,
    y: CAT_Y_POSITION,
    width: CAT_WIDTH,
    height: CAT_HEIGHT,
  };

  // Collision detection utility
  const checkCollision = useCallback((snowflake: SnowflakeType, cat: typeof catRect) => {
    const snowflakeRect = {
      x: snowflake.x,
      y: snowflake.y,
      width: snowflake.size,
      height: snowflake.size,
    };

    return (
      cat.x < snowflakeRect.x + snowflakeRect.width &&
      cat.x + cat.width > snowflakeRect.x &&
      cat.y < snowflakeRect.y + snowflakeRect.height &&
      cat.y + cat.height > snowflakeRect.y
    );
  }, []);

  const resetGame = useCallback(() => {
    if (animationFrameIdRef.current) {
      cancelAnimationFrame(animationFrameIdRef.current);
    }
    setCatX(GAME_WIDTH / 2 - CAT_WIDTH / 2);
    setSnowflakes([]);
    setScore(0);
    setDifficultyLevel(1);
    setIsGameOver(false);
    setCurrentSnowflakeSpeed(INITIAL_SNOWFLAKE_SPEED);
    setCurrentSnowflakeSpawnInterval(INITIAL_SNOWFLAKE_SPAWN_INTERVAL_MS);
    lastFrameTimeRef.current = 0;
    timeSinceLastSnowflakeRef.current = 0;
    timeSinceDifficultyIncreaseRef.current = 0;
    keysPressedRef.current = {};
  }, []);


  // Game update loop
  const updateGame = useCallback((currentTime: DOMHighResTimeStamp) => {
    if (isGameOver) return;

    if (!lastFrameTimeRef.current) {
      lastFrameTimeRef.current = currentTime;
    }
    const deltaTime = currentTime - lastFrameTimeRef.current; // in ms
    lastFrameTimeRef.current = currentTime;

    // Cat movement based on pressed keys
    setCatX(prevCatX => {
      let newCatX = prevCatX;
      const speed = CAT_SPEED_PIXELS_PER_FRAME * (deltaTime / 16.66); // Normalize speed by deltaTime
      if (keysPressedRef.current['ArrowLeft']) {
        newCatX = Math.max(0, newCatX - speed);
      }
      if (keysPressedRef.current['ArrowRight']) {
        newCatX = Math.min(GAME_WIDTH - CAT_WIDTH, newCatX + speed);
      }
      return newCatX;
    });

    setSnowflakes(prevSnowflakes => {
      const newSnowflakes: SnowflakeType[] = [];
      let currentScore = score;
      let gameOver = false;

      prevSnowflakes.forEach(snowflake => {
        const newY = snowflake.y + snowflake.speed * (deltaTime / 16.66); // Normalize speed by deltaTime

        if (newY > GAME_HEIGHT) {
          // Snowflake went off-screen, increment score
          currentScore++;
        } else {
          const updatedSnowflake = { ...snowflake, y: newY };
          // Check collision with the updated cat position
          if (checkCollision(updatedSnowflake, { ...catRect, x: catX })) {
            gameOver = true;
          }
          newSnowflakes.push(updatedSnowflake);
        }
      });

      setScore(currentScore);
      if (gameOver) {
        setIsGameOver(true);
      }
      return newSnowflakes;
    });

    // Spawn new snowflakes
    timeSinceLastSnowflakeRef.current += deltaTime;
    if (timeSinceLastSnowflakeRef.current >= currentSnowflakeSpawnInterval) {
      setSnowflakes(prevSnowflakes => [
        ...prevSnowflakes,
        {
          id: Date.now() + Math.random(),
          x: Math.random() * (GAME_WIDTH - SNOWFLAKE_SIZE_MAX),
          y: -SNOWFLAKE_SIZE_MAX, // Start above screen
          speed: currentSnowflakeSpeed + Math.random() * 0.5, // Slight random variation
          size: Math.random() * (SNOWFLAKE_SIZE_MAX - SNOWFLAKE_SIZE_MIN) + SNOWFLAKE_SIZE_MIN,
        },
      ]);
      timeSinceLastSnowflakeRef.current = 0;
    }

    // Increase difficulty
    timeSinceDifficultyIncreaseRef.current += deltaTime;
    if (timeSinceDifficultyIncreaseRef.current >= DIFFICULTY_INCREASE_INTERVAL_MS) {
      setDifficultyLevel(prevLevel => prevLevel + 1);
      setCurrentSnowflakeSpeed(prevSpeed =>
        Math.min(MAX_SNOWFLAKE_SPEED, prevSpeed + SPEED_INCREASE_PER_DIFFICULTY)
      );
      setCurrentSnowflakeSpawnInterval(prevInterval =>
        Math.max(MIN_SNOWFLAKE_SPAWN_INTERVAL_MS, prevInterval - SPAWN_INTERVAL_DECREASE_PER_DIFFICULTY)
      );
      timeSinceDifficultyIncreaseRef.current = 0;
    }

    animationFrameIdRef.current = requestAnimationFrame(updateGame);
  }, [isGameOver, score, catX, checkCollision, currentSnowflakeSpeed, currentSnowflakeSpawnInterval]);

  // Effect for game loop
  useEffect(() => {
    if (!isGameOver) {
      animationFrameIdRef.current = requestAnimationFrame(updateGame);
    } else if (animationFrameIdRef.current) {
      cancelAnimationFrame(animationFrameIdRef.current);
    }
    return () => {
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
      }
    };
  }, [isGameOver, updateGame]); // Dependency on updateGame ensures it's always the latest memoized version


  // Effect for keyboard input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysPressedRef.current[e.key] = true;
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressedRef.current[e.key] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);


  return (
    <div
      className="relative overflow-hidden bg-gradient-to-br from-blue-200 to-white shadow-xl rounded-lg"
      style={{ width: GAME_WIDTH, height: GAME_HEIGHT }}
    >
      <div className="absolute top-4 left-4 text-gray-800 font-bold text-xl md:text-2xl z-10">
        Score: {score}
      </div>
      <div className="absolute top-4 right-4 text-gray-800 font-bold text-xl md:text-2xl z-10">
        Difficulty: {difficultyLevel}
      </div>

      <Cat x={catX} y={CAT_Y_POSITION} />

      {snowflakes.map(snowflake => (
        <Snowflake key={snowflake.id} snowflake={snowflake} />
      ))}

      {isGameOver && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-75 text-white z-20">
          <h2 className="text-4xl font-extrabold mb-4">Game Over!</h2>
          <p className="text-2xl mb-6">Final Score: {score}</p>
          <button
            onClick={resetGame}
            className="px-8 py-3 bg-green-500 hover:bg-green-600 text-white font-bold rounded-lg shadow-lg transition-all duration-300 transform hover:scale-105"
          >
            Play Again
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
