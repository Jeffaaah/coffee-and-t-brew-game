import { useEffect, useRef } from 'react';
import { GameEngine } from './engine/GameEngine';
import './App.css';

function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Set canvas size
    canvas.width = 640;
    canvas.height = 480;

    // Initialize and start game
    const engine = new GameEngine(canvas);
    engineRef.current = engine;
    engine.start();

    // Cleanup
    return () => {
      engine.stop();
    };
  }, []);

  return (
    <div className="app">
      <div className="game-container">
        <h1>Coffee & Tea Brew Game</h1>
        <p className="subtitle">Level 1: Urban Coffee Shop</p>
        <canvas ref={canvasRef} />
        <div className="instructions">
          <h3>How to Play:</h3>
          <div className="instruction-grid">
            <div>
              <strong>Player 1:</strong> WASD to move, E to interact
            </div>
            <div>
              <strong>Player 2:</strong> Arrow keys to move, Enter to interact
            </div>
          </div>
          <div className="recipe">
            <strong>Espresso Recipe:</strong> Cup → Beans → Espresso Machine (wait) → Serve
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
