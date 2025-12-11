// Game types and interfaces
export interface Position {
    x: number;
    y: number;
}

export interface Size {
    width: number;
    height: number;
}

export interface Player {
    id: number;
    position: Position;
    size: Size;
    color: string;
    heldItem: Item | null;
}

export enum ItemType {
    EMPTY_CUP = 'EMPTY_CUP',
    HOT_WATER = 'HOT_WATER',
    COFFEE_BEANS = 'COFFEE_BEANS',
    ESPRESSO_BREWING = 'ESPRESSO_BREWING',
    ESPRESSO_READY = 'ESPRESSO_READY',
    TEA_BAG = 'TEA_BAG',
    TEA_BREWING = 'TEA_BREWING',
    TEA_READY = 'TEA_READY',
    MILK = 'MILK',
    FOAMED_MILK = 'FOAMED_MILK',
    CAPPUCCINO_READY = 'CAPPUCCINO_READY',
}

export interface Item {
    type: ItemType;
    progress?: number; // For brewing/cooking progress (0-1)
}

export enum StationType {
    CUP_DISPENSER = 'CUP_DISPENSER',
    COFFEE_BEANS = 'COFFEE_BEANS',
    ESPRESSO_MACHINE = 'ESPRESSO_MACHINE',
    SERVE_COUNTER = 'SERVE_COUNTER',
    TRASH = 'TRASH',
    TEA_BAG_DISPENSER = 'TEA_BAG_DISPENSER',
    WATER_KETTLE = 'WATER_KETTLE',
    MILK_STATION = 'MILK_STATION',
    MILK_FROTHER = 'MILK_FROTHER',
}

export interface Station {
    type: StationType;
    position: Position;
    size: Size;
    color: string;
    item: Item | null; // Item currently on the station
    processing: boolean; // Is something being processed here?
    processTime: number; // How long has it been processing?
}

export interface Order {
    id: number;
    drinkType: ItemType;
    timeRemaining: number; // in seconds
    maxTime: number;
}

export interface GameState {
    players: Player[];
    stations: Station[];
    orders: Order[];
    score: number;
    missedOrders: number;
    combo: number;
    isPaused: boolean;
}

export interface KeyState {
    [key: string]: boolean;
}
