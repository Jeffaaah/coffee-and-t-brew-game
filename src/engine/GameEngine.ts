import { GameState, Player, Station, Order, KeyState, ItemType, StationType } from '../types/game';

// Game constants
export const TILE_SIZE = 32;
export const PLAYER_SPEED = 2;
export const BREWING_TIME = 3; // seconds
export const ORDER_TIME = 60; // seconds per order
export const MAX_MISSED_ORDERS = 3;

export class GameEngine {
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;
    private gameState: GameState;
    private keyState: KeyState = {};
    private lastTime = 0;
    private animationFrameId: number | null = null;

    constructor(canvas: HTMLCanvasElement) {
        this.canvas = canvas;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Could not get canvas context');
        this.ctx = ctx;

        // Initialize game state
        this.gameState = this.initializeGame();

        // Setup event listeners
        this.setupEventListeners();
    }

    private initializeGame(): GameState {
        // Level 1: Urban Coffee Shop (Tutorial)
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
            // Coffee beans (top middle)
            {
                type: StationType.COFFEE_BEANS,
                position: { x: 5 * TILE_SIZE, y: 2 * TILE_SIZE },
                size: { width: TILE_SIZE, height: TILE_SIZE },
                color: '#654321',
                item: null,
                processing: false,
                processTime: 0,
            },
            // Espresso machine (center)
            {
                type: StationType.ESPRESSO_MACHINE,
                position: { x: 8 * TILE_SIZE, y: 4 * TILE_SIZE },
                size: { width: TILE_SIZE * 2, height: TILE_SIZE },
                color: '#2F4F4F',
                item: null,
                processing: false,
                processTime: 0,
            },
            // Serve counter (bottom)
            {
                type: StationType.SERVE_COUNTER,
                position: { x: 11 * TILE_SIZE, y: 8 * TILE_SIZE },
                size: { width: TILE_SIZE * 2, height: TILE_SIZE },
                color: '#DAA520',
                item: null,
                processing: false,
                processTime: 0,
            },
            // Trash bin
            {
                type: StationType.TRASH,
                position: { x: 14 * TILE_SIZE, y: 2 * TILE_SIZE },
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
                }
                break;

            case StationType.COFFEE_BEANS:
                if (player.heldItem?.type === ItemType.EMPTY_CUP) {
                    player.heldItem = { type: ItemType.COFFEE_BEANS };
                }
                break;

            case StationType.ESPRESSO_MACHINE:
                // Place cup with beans to start brewing
                if (player.heldItem?.type === ItemType.COFFEE_BEANS && !station.item) {
                    station.item = { type: ItemType.ESPRESSO_BREWING, progress: 0 };
                    station.processing = true;
                    station.processTime = 0;
                    player.heldItem = null;
                }
                // Pick up finished espresso
                else if (station.item?.type === ItemType.ESPRESSO_READY && !player.heldItem) {
                    player.heldItem = station.item;
                    station.item = null;
                    station.processing = false;
                }
                break;

            case StationType.SERVE_COUNTER:
                if (player.heldItem?.type === ItemType.ESPRESSO_READY) {
                    this.serveOrder(player);
                }
                break;

            case StationType.TRASH:
                if (player.heldItem) {
                    player.heldItem = null;
                }
                if (station.item) {
                    station.item = null;
                    station.processing = false;
                }
                break;
        }
    }

    private serveOrder(player: Player) {
        const order = this.gameState.orders[0];
        if (!order) return;

        if (player.heldItem?.type === order.drinkType) {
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

            // Remove completed order and add new one
            this.gameState.orders.shift();
            this.addNewOrder();
        }
    }

    private addNewOrder() {
        const newOrder: Order = {
            id: Date.now(),
            drinkType: ItemType.ESPRESSO_READY,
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
            if (station.processing && station.item?.type === ItemType.ESPRESSO_BREWING) {
                station.processTime += deltaTime;
                const progress = Math.min(station.processTime / BREWING_TIME, 1);
                station.item.progress = progress;

                // Brewing complete
                if (progress >= 1) {
                    station.item.type = ItemType.ESPRESSO_READY;
                    station.processing = false;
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

        // Combo
        if (this.gameState.combo > 0) {
            this.ctx.fillText(`Combo: x${this.gameState.combo}`, 150, uiY + 16);
        }

        // Missed orders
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
            this.ctx.fillText('Espresso', orderX + 5, uiY + 45);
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
            case StationType.ESPRESSO_MACHINE: return 'ESPRESSO';
            case StationType.SERVE_COUNTER: return 'SERVE';
            case StationType.TRASH: return 'TRASH';
            default: return '';
        }
    }

    private getItemColor(type: ItemType): string {
        switch (type) {
            case ItemType.EMPTY_CUP: return '#E0E0E0';
            case ItemType.COFFEE_BEANS: return '#4E3524';
            case ItemType.ESPRESSO_BREWING: return '#8B4513';
            case ItemType.ESPRESSO_READY: return '#2C1810';
            default: return '#CCC';
        }
    }

    private gameLoop = (currentTime: number) => {
        if (this.gameState.isPaused) {
            this.animationFrameId = requestAnimationFrame(this.gameLoop);
            return;
        }

        const deltaTime = (currentTime - this.lastTime) / 1000; // Convert to seconds
        this.lastTime = currentTime;

        // Update game state
        this.updatePlayers(deltaTime);
        this.updateStations(deltaTime);
        this.updateOrders(deltaTime);

        // Render
        this.render();
        this.renderUI();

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
