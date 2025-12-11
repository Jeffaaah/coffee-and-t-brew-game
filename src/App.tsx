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
                    <div className="recipes">
                        <div className="recipe espresso">
                            <strong>☕ Espresso:</strong> Cup → Beans → Espresso Machine → Pick up → Serve
                        </div>
                        <div className="recipe tea">
                            <strong>🍵 Tea:</strong> Cup → Tea Bag → Water Kettle → Pick up → Serve
                        </div>
                        <div className="recipe cappuccino">
                            <strong>☕ Cappuccino (Teamwork!):</strong>
                            <br /><em>P1:</em> Cup → Beans → Espresso Machine (wait for brew)
                            <br /><em>P2:</em> Cup → Milk → Frother (wait) → Pour into Espresso Machine
                            <br /><em>Either:</em> Pick up Cappuccino → Serve
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default App;
