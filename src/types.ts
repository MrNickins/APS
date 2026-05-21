export enum GameState {
  MENU = 'MENU',
  COMIC_INTRO = 'COMIC_INTRO',
  PLAYING = 'PLAYING',
  MICRO_GAME = 'MICRO_GAME',
  GAME_OVER = 'GAME_OVER',
  VICTORY = 'VICTORY'
}

export enum Lane {
  LEFT = 0,
  MIDDLE = 1,
  RIGHT = 2
}

export enum PlayerAction {
  RUNNING = 'RUNNING',
  JUMPING = 'JUMPING',
  SLIDING = 'SLIDING',
  STUMBLING = 'STUMBLING'
}

export enum ObstacleType {
  KETTLE_ON_UPS = 'KETTLE_ON_UPS', // Chaynik on UPS (cross)
  PUNK = 'PUNK',                   // Messy Punk (cross)
  TANGLED_CABLES = 'TANGLED_CABLES', // Messy cables (cross)
  USB_PRINTER = 'USB_PRINTER'       // Router/printer connected via USB (cross)
}

export enum CollectibleType {
  ZIP_BOX = 'ZIP_BOX',             // Spare parts (box with ICL/ZIP)
  QR_CODE = 'QR_CODE',             // TSD config QR (green check helper)
  PATCH_CORD = 'PATCH_CORD',       // Ethernet patch cord
  COORDINATOR_CALL = 'COORDINATOR_CALL' // Coordinator help (invincibility shield)
}

export interface Collectible {
  id: string;
  type: CollectibleType;
  lane: Lane;
  z: number; // 0.0 near player, 1.0 at horizon
  collected: boolean;
}

export interface Obstacle {
  id: string;
  type: ObstacleType;
  lane: Lane;
  z: number; // 0.0 near player, 1.0 at horizon
}

export interface ComicBubble {
  id: string;
  text: string;
  x: number;
  y: number;
  duration: number; // ms to live
  color: string;
}

export interface HighScore {
  name: string;
  score: number;
  date: string;
}

export enum MicroGameType {
  CONNECT_CABLING = 'CONNECT_CABLING', // Connect Ethernet to Printer and not USB
  UPS_SETUP = 'UPS_SETUP',             // Put only PC on UPS, drag Kettle to Trash
  TSD_SCANNER = 'TSD_SCANNER'          // Scan QR Code by holding target over screen
}

export interface MicroGameState {
  type: MicroGameType;
  instructions: string;
  completed: boolean;
  timeLeft: number; // in seconds
}
