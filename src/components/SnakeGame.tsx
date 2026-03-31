import React, { useState, useEffect, useCallback, useRef } from 'react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const GAME_SPEED = 120;

export default function SnakeGame({ onScoreChange }: { onScoreChange: (score: number) => void }) {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [food, setFood] = useState({ x: 15, y: 5 });
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  const directionRef = useRef(direction);

  const generateFood = useCallback((currentSnake: {x: number, y: number}[]) => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE)
      };
      
      const isOccupied = currentSnake.some(
        segment => segment.x === newFood.x && segment.y === newFood.y
      );
      
      if (!isOccupied) {
        break;
      }
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    directionRef.current = INITIAL_DIRECTION;
    setFood(generateFood(INITIAL_SNAKE));
    setGameOver(false);
    setHasStarted(false);
    onScoreChange(0);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default scrolling for game keys
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === ' ') {
        if (gameOver) resetGame();
        else if (hasStarted) setIsPaused(p => !p);
        else setHasStarted(true);
        return;
      }

      if (!hasStarted || isPaused || gameOver) return;

      const { x, y } = directionRef.current;
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (y === 0) directionRef.current = { x: 0, y: -1 };
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (y === 0) directionRef.current = { x: 0, y: 1 };
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (x === 0) directionRef.current = { x: -1, y: 0 };
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (x === 0) directionRef.current = { x: 1, y: 0 };
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [hasStarted, isPaused, gameOver]);

  useEffect(() => {
    if (!hasStarted || isPaused || gameOver) return;

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const newHead = {
          x: head.x + directionRef.current.x,
          y: head.y + directionRef.current.y
        };

        // Check collision with walls
        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          setGameOver(true);
          return prevSnake;
        }

        // Check collision with self
        if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check food
        if (newHead.x === food.x && newHead.y === food.y) {
          setFood(generateFood(newSnake));
          onScoreChange(newSnake.length - 1);
        } else {
          newSnake.pop(); // Remove tail if no food eaten
        }

        return newSnake;
      });
    };

    const intervalId = setInterval(moveSnake, GAME_SPEED);
    return () => clearInterval(intervalId);
  }, [hasStarted, isPaused, gameOver, food, generateFood, onScoreChange]);

  return (
    <div className="relative">
      <div
        className="grid bg-gray-900/50 border border-cyan-500/30 shadow-[0_0_20px_rgba(34,211,238,0.15)] rounded-lg overflow-hidden backdrop-blur-sm"
        style={{
          gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
          width: 'min(80vw, 500px)',
          height: 'min(80vw, 500px)'
        }}
      >
        {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
          const x = i % GRID_SIZE;
          const y = Math.floor(i / GRID_SIZE);
          const isSnake = snake.some(segment => segment.x === x && segment.y === y);
          const isHead = snake[0].x === x && snake[0].y === y;
          const isFood = food.x === x && food.y === y;

          return (
            <div
              key={i}
              className={`
                ${isHead ? 'bg-cyan-300 shadow-[0_0_10px_#67e8f9] z-10' : ''}
                ${isSnake && !isHead ? 'bg-cyan-500/80 shadow-[0_0_5px_#06b6d4]' : ''}
                ${isFood ? 'bg-pink-500 shadow-[0_0_10px_#ec4899] rounded-full scale-75' : ''}
                ${!isSnake && !isFood ? 'border-[0.5px] border-cyan-900/10' : ''}
              `}
            />
          );
        })}
      </div>

      {(!hasStarted || gameOver || isPaused) && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center rounded-lg z-20">
          {gameOver ? (
            <>
              <h2 className="text-4xl font-bold text-pink-500 drop-shadow-[0_0_10px_#ec4899] mb-4">GAME OVER</h2>
              <p className="text-cyan-300 mb-6 text-xl">Final Score: {snake.length - 1}</p>
              <button
                onClick={resetGame}
                className="px-6 py-2 bg-cyan-500/20 border border-cyan-400 text-cyan-400 rounded hover:bg-cyan-500/40 hover:shadow-[0_0_15px_#22d3ee] transition-all uppercase tracking-wider font-bold"
              >
                Play Again
              </button>
            </>
          ) : !hasStarted ? (
            <>
              <h2 className="glitch-text font-digital mb-8 tracking-widest" data-text="SNAKE">SNAKE</h2>
              <button
                onClick={() => setHasStarted(true)}
                className="px-8 py-3 bg-cyan-500/20 border-2 border-cyan-400 text-cyan-400 rounded hover:bg-cyan-500/40 hover:shadow-[0_0_20px_#22d3ee] transition-all uppercase tracking-widest font-bold text-lg"
              >
                Start Game
              </button>
              <p className="mt-6 text-sm text-cyan-600/80 uppercase tracking-widest">Use Arrow Keys or WASD</p>
              <p className="mt-2 text-sm text-cyan-600/80 uppercase tracking-widest">Space to Pause</p>
            </>
          ) : (
            <>
              <h2 className="text-4xl font-bold text-cyan-400 drop-shadow-[0_0_10px_#22d3ee] mb-6 tracking-widest">PAUSED</h2>
              <button
                onClick={() => setIsPaused(false)}
                className="px-6 py-2 bg-cyan-500/20 border border-cyan-400 text-cyan-400 rounded hover:bg-cyan-500/40 hover:shadow-[0_0_15px_#22d3ee] transition-all uppercase tracking-wider font-bold"
              >
                Resume
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
