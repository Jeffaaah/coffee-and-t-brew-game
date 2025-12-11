import { GameState, Player, Station, Order, KeyState, ItemType, StationType } from '../types/game';
import { SoundManager } from '../utils/SoundManager';
import { ConfettiSystem } from '../utils/ConfettiSystem';

// Game constants
export const TILE_SIZE = 32;
export const PLAYER_SPEED = 2;
export const BREWING_TIME = 3; // seconds
export const ORDER_TIME = 60; // seconds per order
export const MAX_MISSED_ORDERS = 3;
export const SCORE_MILESTONES = [500, 1000, 2000, 3000]; // Confetti at these scores
export const WIN_SCORE = 3000; // Level complete!

export class GameEngine {
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;
    private gameState: GameState;
    private keyState: KeyState = {};
    private lastTime = 0;
    private animationFrameId: number | null = null;
    private soundManager: SoundManager;
    private confettiSystem: ConfettiSystem;
    private milestonesReached: Set<number> = new Set();
    private levelComplete = false;

    constructor(canvas: HTMLCanvasElement) {
        this.canvas = canvas;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Could not get canvas context');
        this.ctx = ctx;
        this.soundManager = new SoundManager();
        this.confettiSystem = new ConfettiSystem();

        // Initialize game state
        this.gameState = this.initializeGame();

        // Setup event listeners
        this.setupEventListeners();
    }

    private initializeGame(): GameState {
        // Level 1: Urban Coffee Shop (expanded with tea & cappuccino)
        const stations: Station[] = [
            // Cup dispenser (top left)
            {
                type: StationType.CUP_DISPENSER,
                position: { x: 2 * TILE_SIZE, y: 2 * TILE_SIZE },
                size: { width: TILE_SIZE, height: TILE_SIZE },
                color: '#8B4513',
                item: null,
                processing: false,
                processTime: 0,
            },
            // Coffee beans
            {
                type: StationType.COFFEE_BEANS,
                position: { x: 5 * TILE_SIZE, y: 2 * TILE_SIZE },
                size: { width: TILE_SIZE, height: TILE_SIZE },
                color: '#654321',
                item: null,
                processing: false,
                processTime: 0,
            },
            // Tea bags (NEW)
            {
                type: StationType.TEA_BAG_DISPENSER,
                position: { x: 8 * TILE_SIZE, y: 2 * TILE_SIZE },
                size: { width: TILE_SIZE, height: TILE_SIZE },
                color: '#90EE90',
                item: null,
                processing: false,
                processTime: 0,
            },
            // Milk station (NEW)
            {
                type: StationType.MILK_STATION,
                position: { x: 11 * TILE_SIZE, y: 2 * TILE_SIZE },
                size: { width: TILE_SIZE, height: TILE_SIZE },
                color: '#F5F5DC',
                item: null,
                processing: false,
                processTime: 0,
            },
            // Espresso machine
            {
                type: StationType.ESPRESSO_MACHINE,
                position: { x: 3 * TILE_SIZE, y: 5 * TILE_SIZE },
                size: { width: TILE_SIZE * 2, height: TILE_SIZE },
                color: '#2F4F4F',
                item: null,
                processing: false,
                processTime: 0,
            },
            // Water kettle (NEW)
            {
                type: StationType.WATER_KETTLE,
                position: { x: 7 * TILE_SIZE, y: 5 * TILE_SIZE },
                size: { width: TILE_SIZE, height: TILE_SIZE },
                color: '#4682B4',
                item: null,
                processing: false,
                processTime: 0,
            },
            // Milk frother (NEW)
            {
                type: StationType.MILK_FROTHER,
                position: { x: 11 * TILE_SIZE, y: 5 * TILE_SIZE },
                size: { width: TILE_SIZE, height: TILE_SIZE },
                color: '#DEB887',
                item: null,
                processing: false,
                processTime: 0,
            },
            // Serve counter
            {
                type: StationType.SERVE_COUNTER,
                position: { x: 7 * TILE_SIZE, y: 8 * TILE_SIZE },
                size: { width: TILE_SIZE * 2, height: TILE_SIZE },
                color: '#DAA520',
                item: null,
                processing: false,
                processTime: 0,
            },
            // Trash bin
            {
                type: StationType.TRASH,
                position: { x: 14 * TILE_SIZE, y: 8 * TILE_SIZE },
                size: { width: TILE_SIZE, height: TILE_SIZE },
                color: '#696969',
                item: null,
                processing: false,
                processTime: 0,
            },
        ];

        const players: Player[] = [
            {
                id: 1,
                position: { x: 3 * TILE_SIZE, y: 5 * TILE_SIZE },
                size: { width: TILE_SIZE - 4, height: TILE_SIZE - 4 },
                color: '#FF6B6B',
                heldItem: null,
            },
            {
                id: 2,
                position: { x: 5 * TILE_SIZE, y: 5 * TILE_SIZE },
                size: { width: TILE_SIZE - 4, height: TILE_SIZE - 4 },
                color: '#4ECDC4',
                heldItem: null,
            },
        ];

        // Start with one order
        const orders: Order[] = [
            {
                id: 1,
                drinkType: ItemType.ESPRESSO_READY,
                timeRemaining: ORDER_TIME,
                maxTime: ORDER_TIME,
            },
        ];

        return {
            players,
            stations,
            orders,
            score: 0,
            missedOrders: 0,
            combo: 0,
            isPaused: false,
        };
    }

    private setupEventListeners() {
        // Player 1: WASD
        // Player 2: Arrow keys
        window.addEventListener('keydown', (e) => {
            this.keyState[e.key.toLowerCase()] = true;

            // Interaction keys
            if (e.key.toLowerCase() === 'e') this.handleInteraction(0); // Player 1
            if (e.key === 'Enter') this.handleInteraction(1); // Player 2 (capital E!)
        }); window.addEventListener('keyup', (e) => {
            this.keyState[e.key.toLowerCase()] = false;
        });
    }

    private handleInteraction(playerIndex: number) {
        const player = this.gameState.players[playerIndex];

        // Check for nearby stations
        for (const station of this.gameState.stations) {
            if (this.isNearStation(player, station)) {
                this.interactWithStation(player, station);
                break;
            }
        }
    }

    private isNearStation(player: Player, station: Station): boolean {
        const distance = Math.sqrt(
            Math.pow(player.position.x - station.position.x, 2) +
            Math.pow(player.position.y - station.position.y, 2)
        );
        return distance < TILE_SIZE * 1.5;
    }

    private interactWithStation(player: Player, station: Station) {
        switch (station.type) {
            case StationType.CUP_DISPENSER:
                if (!player.heldItem) {
                    player.heldItem = { type: ItemType.EMPTY_CUP };
                    this.soundManager.playSound('whoosh');
                }
                break;

            case StationType.COFFEE_BEANS:
                if (player.heldItem?.type === ItemType.EMPTY_CUP) {
                    player.heldItem = { type: ItemType.COFFEE_BEANS };
                    this.soundManager.playSound('grind');
                }
                break;

            case StationType.TEA_BAG_DISPENSER:
                if (player.heldItem?.type === ItemType.EMPTY_CUP) {
                    player.heldItem = { type: ItemType.TEA_BAG };
                    this.soundManager.playSound('whoosh');
                }
                break;

            case StationType.MILK_STATION:
                if (player.heldItem?.type === ItemType.EMPTY_CUP) {
                    player.heldItem = { type: ItemType.MILK };
                    this.soundManager.playSound('pour');
                }
                break;

            case StationType.ESPRESSO_MACHINE:
                // Place cup with beans to start brewing
                if (player.heldItem?.type === ItemType.COFFEE_BEANS && !station.item) {
                    station.item = { type: ItemType.ESPRESSO_BREWING, progress: 0 };
                    station.processing = true;
                    station.processTime = 0;
                    player.heldItem = null;
                    this.soundManager.playSound('steam');
                }
                // Add foamed milk to espresso to make cappuccino (BEFORE picking up)
                else if (station.item?.type === ItemType.ESPRESSO_READY && player.heldItem?.type === ItemType.FOAMED_MILK) {
                    station.item = { type: ItemType.CAPPUCCINO_READY };
                    player.heldItem = null;
                    this.soundManager.playSound('pour');
                }
                // Pick up finished espresso OR cappuccino
                else if ((station.item?.type === ItemType.ESPRESSO_READY || station.item?.type === ItemType.CAPPUCCINO_READY) && !player.heldItem) {
                    player.heldItem = station.item;
                    station.item = null;
                    station.processing = false;
                    this.soundManager.playSound('whoosh');
                }
                break;

            case StationType.WATER_KETTLE:
                // Place tea bag to start brewing
                if (player.heldItem?.type === ItemType.TEA_BAG && !station.item) {
                    station.item = { type: ItemType.TEA_BREWING, progress: 0 };
                    station.processing = true;
                    station.processTime = 0;
                    player.heldItem = null;
                    this.soundManager.playSound('pour');
                }
                // Pick up finished tea
                else if (station.item?.type === ItemType.TEA_READY && !player.heldItem) {
                    player.heldItem = station.item;
                    station.item = null;
                    station.processing = false;
                    this.soundManager.playSound('whoosh');
                }
                break;

            case StationType.MILK_FROTHER:
                // Foam milk
                if (player.heldItem?.type === ItemType.MILK && !station.item) {
                    station.item = { type: ItemType.MILK, progress: 0 };
                    station.processing = true;
                    station.processTime = 0;
                    player.heldItem = null;
                    this.soundManager.playSound('steam');
                }
                // Pick up foamed milk
                else if (station.item?.type === ItemType.FOAMED_MILK && !player.heldItem) {
                    player.heldItem = station.item;
                    station.item = null;
                    station.processing = false;
                    this.soundManager.playSound('whoosh');
                }
                break;

            case StationType.SERVE_COUNTER:
                if (player.heldItem) {
                    const validDrinks = [ItemType.ESPRESSO_READY, ItemType.TEA_READY, ItemType.CAPPUCCINO_READY];
                    if (validDrinks.includes(player.heldItem.type)) {
                        this.serveOrder(player);
                    }
                }
                break;

            case StationType.TRASH:
                if (player.heldItem) {
                    player.heldItem = null;
                    this.soundManager.playSound('whoosh');
                }
                if (station.item) {
                    station.item = null;
                    station.processing = false;
                    this.soundManager.playSound('whoosh');
                }
                break;
        }
    }

    private serveOrder(player: Player) {
        const order = this.gameState.orders[0];
        if (!order) return;

        if (player.heldItem?.type === order.drinkType) {
            const oldScore = this.gameState.score;

            // Calculate score based on time remaining
            const timeRatio = order.timeRemaining / order.maxTime;
            let points = 100;

            if (timeRatio > 0.7) points += 100; // Fast bonus
            else if (timeRatio > 0.5) points += 50;

            // Combo multiplier
            this.gameState.combo++;
            const comboMultiplier = Math.min(1 + (this.gameState.combo - 1) * 0.1, 3);
            points = Math.floor(points * comboMultiplier);

            this.gameState.score += points;
            player.heldItem = null;

            // Success sound!
            this.soundManager.playSound('ding');

            // Check for milestone achievements
            this.checkMilestones(oldScore, this.gameState.score);

            // Remove completed order and add new one
            this.gameState.orders.shift();

            // Check if level is complete
            if (this.gameState.score >= WIN_SCORE && !this.levelComplete) {
                this.levelComplete = true;
                this.celebrateVictory();
            } else {
                this.addNewOrder();
            }
        }
    }

    private checkMilestones(oldScore: number, newScore: number) {
        for (const milestone of SCORE_MILESTONES) {
            if (oldScore < milestone && newScore >= milestone && !this.milestonesReached.has(milestone)) {
                this.milestonesReached.add(milestone);
                // Spawn confetti at center-top of screen
                this.confettiSystem.spawnConfetti(this.canvas.width / 2, 50, 50);
                this.soundManager.playSound('victory');
            }
        }
    }

    private celebrateVictory() {
        // Big confetti celebration!
        this.confettiSystem.spawnConfetti(this.canvas.width / 2, 50, 100);
        this.soundManager.playSound('victory');

        // Pause after a moment to show victory
        setTimeout(() => {
            this.gameState.isPaused = true;
            alert(`🎉 Level Complete! 🎉\n\nFinal Score: ${this.gameState.score}\nCombo: x${this.gameState.combo}\n\nAmazing teamwork!`);
        }, 1000);
    }

    private addNewOrder() {
        // Random drink type
        const drinkTypes = [ItemType.ESPRESSO_READY, ItemType.TEA_READY, ItemType.CAPPUCCINO_READY];
        const randomDrink = drinkTypes[Math.floor(Math.random() * drinkTypes.length)];

        const newOrder: Order = {
            id: Date.now(),
            drinkType: randomDrink,
            timeRemaining: ORDER_TIME,
            maxTime: ORDER_TIME,
        };
        this.gameState.orders.push(newOrder);
    }

    private updatePlayers(_deltaTime: number) {
        // Player 1: WASD
        const p1 = this.gameState.players[0];
        if (this.keyState['w']) p1.position.y -= PLAYER_SPEED;
        if (this.keyState['s']) p1.position.y += PLAYER_SPEED;
        if (this.keyState['a']) p1.position.x -= PLAYER_SPEED;
        if (this.keyState['d']) p1.position.x += PLAYER_SPEED;

        // Player 2: Arrow keys
        const p2 = this.gameState.players[1];
        if (this.keyState['arrowup']) p2.position.y -= PLAYER_SPEED;
        if (this.keyState['arrowdown']) p2.position.y += PLAYER_SPEED;
        if (this.keyState['arrowleft']) p2.position.x -= PLAYER_SPEED;
        if (this.keyState['arrowright']) p2.position.x += PLAYER_SPEED;

        // Keep players in bounds
        for (const player of this.gameState.players) {
            player.position.x = Math.max(0, Math.min(this.canvas.width - player.size.width, player.position.x));
            player.position.y = Math.max(0, Math.min(this.canvas.height - player.size.height, player.position.y));
        }
    }

    private updateStations(deltaTime: number) {
        for (const station of this.gameState.stations) {
            if (station.processing && station.item) {
                station.processTime += deltaTime;
                const progress = Math.min(station.processTime / BREWING_TIME, 1);
                station.item.progress = progress;

                // Check what's brewing/processing
                if (progress >= 1) {
                    // Espresso brewing complete
                    if (station.item.type === ItemType.ESPRESSO_BREWING) {
                        station.item.type = ItemType.ESPRESSO_READY;
                        station.processing = false;
                    }
                    // Tea brewing complete
                    else if (station.item.type === ItemType.TEA_BREWING) {
                        station.item.type = ItemType.TEA_READY;
                        station.processing = false;
                    }
                    // Milk frothing complete
                    else if (station.item.type === ItemType.MILK) {
                        station.item.type = ItemType.FOAMED_MILK;
                        station.processing = false;
                    }
                }
            }
        }
    }

    private updateOrders(deltaTime: number) {
        for (let i = this.gameState.orders.length - 1; i >= 0; i--) {
            const order = this.gameState.orders[i];
            order.timeRemaining -= deltaTime;

            // Order expired
            if (order.timeRemaining <= 0) {
                this.gameState.orders.splice(i, 1);
                this.gameState.missedOrders++;
                this.gameState.combo = 0; // Reset combo

                // Game over check
                if (this.gameState.missedOrders >= MAX_MISSED_ORDERS) {
                    this.gameOver();
                } else {
                    this.addNewOrder();
                }
            }
        }
    }

    private gameOver() {
        this.gameState.isPaused = true;
        alert(`Game Over! Final Score: ${this.gameState.score}`);
    }

    private render() {
        // Clear canvas
        this.ctx.fillStyle = '#F5E6D3';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw stations
        for (const station of this.gameState.stations) {
            this.ctx.fillStyle = station.color;
            this.ctx.fillRect(
                station.position.x,
                station.position.y,
                station.size.width,
                station.size.height
            );

            // Draw station label
            this.ctx.fillStyle = '#000';
            this.ctx.font = '10px monospace';
            this.ctx.fillText(
                this.getStationLabel(station.type),
                station.position.x + 2,
                station.position.y + 12
            );

            // Draw item on station
            if (station.item) {
                this.ctx.fillStyle = this.getItemColor(station.item.type);
                this.ctx.fillRect(
                    station.position.x + 4,
                    station.position.y + 16,
                    station.size.width - 8,
                    8
                );

                // Draw progress bar for brewing
                if (station.item.progress !== undefined) {
                    this.ctx.fillStyle = '#4CAF50';
                    this.ctx.fillRect(
                        station.position.x + 4,
                        station.position.y + 16,
                        (station.size.width - 8) * station.item.progress,
                        8
                    );
                }
            }
        }

        // Draw players
        for (const player of this.gameState.players) {
            this.ctx.fillStyle = player.color;
            this.ctx.fillRect(
                player.position.x,
                player.position.y,
                player.size.width,
                player.size.height
            );

            // Draw held item
            if (player.heldItem) {
                this.ctx.fillStyle = this.getItemColor(player.heldItem.type);
                this.ctx.fillRect(
                    player.position.x + 4,
                    player.position.y - 8,
                    player.size.width - 8,
                    6
                );
            }

            // Draw player number
            this.ctx.fillStyle = '#FFF';
            this.ctx.font = 'bold 12px monospace';
            this.ctx.fillText(
                `P${player.id}`,
                player.position.x + 6,
                player.position.y + 18
            );
        }
    }

    private renderUI() {
        const uiY = 10;

        // Score
        this.ctx.fillStyle = '#000';
        this.ctx.font = 'bold 16px monospace';
        this.ctx.fillText(`Score: ${this.gameState.score}`, 10, uiY + 16);

        // Show progress to win
        const progressToWin = Math.min(this.gameState.score / WIN_SCORE, 1);
        this.ctx.fillText(`Goal: ${WIN_SCORE}`, 10, uiY + 36);
        this.ctx.fillStyle = '#DDD';
        this.ctx.fillRect(10, uiY + 42, 120, 8);
        this.ctx.fillStyle = '#4CAF50';
        this.ctx.fillRect(10, uiY + 42, 120 * progressToWin, 8);

        // Combo
        if (this.gameState.combo > 0) {
            this.ctx.fillStyle = '#000';
            this.ctx.fillText(`Combo: x${this.gameState.combo}`, 150, uiY + 16);
        }

        // Missed orders
        this.ctx.fillStyle = '#000';
        this.ctx.fillText(`Missed: ${this.gameState.missedOrders}/${MAX_MISSED_ORDERS}`, 300, uiY + 16);

        // Orders
        let orderX = this.canvas.width - 200;
        this.ctx.fillText('Orders:', orderX, uiY + 16);

        for (const order of this.gameState.orders) {
            const progress = order.timeRemaining / order.maxTime;
            const barColor = progress > 0.5 ? '#4CAF50' : progress > 0.25 ? '#FFC107' : '#F44336';

            this.ctx.fillStyle = '#DDD';
            this.ctx.fillRect(orderX, uiY + 30, 180, 20);

            this.ctx.fillStyle = barColor;
            this.ctx.fillRect(orderX, uiY + 30, 180 * progress, 20);

            this.ctx.fillStyle = '#000';
            this.ctx.font = '12px monospace';
            const drinkName = this.getDrinkName(order.drinkType);
            this.ctx.fillText(drinkName, orderX + 5, uiY + 45);
            this.ctx.fillText(`${Math.ceil(order.timeRemaining)}s`, orderX + 120, uiY + 45);

            orderX += 0; // Only showing one order for now
            break;
        }

        // Controls hint
        this.ctx.fillStyle = '#666';
        this.ctx.font = '11px monospace';
        this.ctx.fillText('P1: WASD + E | P2: Arrows + Enter', 10, this.canvas.height - 10);
    }

    private getStationLabel(type: StationType): string {
        switch (type) {
            case StationType.CUP_DISPENSER: return 'CUPS';
            case StationType.COFFEE_BEANS: return 'BEANS';
            case StationType.TEA_BAG_DISPENSER: return 'TEA';
            case StationType.MILK_STATION: return 'MILK';
            case StationType.ESPRESSO_MACHINE: return 'ESPRESSO';
            case StationType.WATER_KETTLE: return 'KETTLE';
            case StationType.MILK_FROTHER: return 'FROTHER';
            case StationType.SERVE_COUNTER: return 'SERVE';
            case StationType.TRASH: return 'TRASH';
            default: return '';
        }
    }

    private getDrinkName(type: ItemType): string {
        switch (type) {
            case ItemType.ESPRESSO_READY: return 'Espresso';
            case ItemType.TEA_READY: return 'Tea';
            case ItemType.CAPPUCCINO_READY: return 'Cappuccino';
            default: return 'Unknown';
        }
    }

    private getItemColor(type: ItemType): string {
        switch (type) {
            case ItemType.EMPTY_CUP: return '#E0E0E0';
            case ItemType.COFFEE_BEANS: return '#4E3524';
            case ItemType.ESPRESSO_BREWING: return '#8B4513';
            case ItemType.ESPRESSO_READY: return '#2C1810';
            case ItemType.TEA_BAG: return '#90EE90';
            case ItemType.TEA_BREWING: return '#C19A6B';
            case ItemType.TEA_READY: return '#D2691E';
            case ItemType.MILK: return '#FFFFFF';
            case ItemType.FOAMED_MILK: return '#F5F5DC';
            case ItemType.CAPPUCCINO_READY: return '#8B7355';
            default: return '#CCC';
        }
    }

    private gameLoop = (currentTime: number) => {
        if (this.gameState.isPaused && !this.confettiSystem.hasParticles()) {
            this.animationFrameId = requestAnimationFrame(this.gameLoop);
            return;
        }

        const deltaTime = (currentTime - this.lastTime) / 1000; // Convert to seconds
        this.lastTime = currentTime;

        // Update game state (only if not paused)
        if (!this.gameState.isPaused) {
            this.updatePlayers(deltaTime);
            this.updateStations(deltaTime);
            this.updateOrders(deltaTime);
        }

        // Always update confetti
        this.confettiSystem.update();

        // Render
        this.render();
        this.renderUI();

        // Render confetti on top
        this.confettiSystem.render(this.ctx);

        // Continue loop
        this.animationFrameId = requestAnimationFrame(this.gameLoop);
    };

    public start() {
        this.lastTime = performance.now();
        this.animationFrameId = requestAnimationFrame(this.gameLoop);
    }

    public stop() {
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
        }
    }

    public getGameState(): GameState {
        return this.gameState;
    }
}
