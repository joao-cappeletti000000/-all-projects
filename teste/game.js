const CONFIG = {
    TILE_SIZE: 64,
    SCREEN_WIDTH: 0,
    SCREEN_HEIGHT: 0,
    WORLD_WIDTH: 6400,
    WORLD_HEIGHT: 1400,
    GRAVITY: 0.78,
    PLAYER_SPEED: 5.5,
    PLAYER_JUMP_POWER: 13.4,
    MAX_FALL_SPEED: 18,
    SPRITE_WIDTH: 64,
    SPRITE_HEIGHT: 64,
    SPRITE_COLS: 5,
    SPRITE_ROWS: 4,
    PLAYER_SCALE: 1.4,
    CAMERA_SPEED: 0.14
};

const TILE_SPRITES = {
    1: { x: 0, y: 0 },
    2: { x: 64, y: 0 },
    3: { x: 0, y: 64 },
    4: { x: 64, y: 64 }
};

class SpriteSheet {
    constructor(image, cols, rows, frameWidth, frameHeight) {
        this.image = image;
        this.cols = cols;
        this.rows = rows;
        this.frameWidth = frameWidth;
        this.frameHeight = frameHeight;
    }

    drawFrame(ctx, frameIndex, x, y, scale = 1, flipX = false) {
        const frameX = (frameIndex % this.cols) * this.frameWidth;
        const frameY = Math.floor(frameIndex / this.cols) * this.frameHeight;

        if (flipX) {
            ctx.save();
            ctx.scale(-1, 1);
            ctx.drawImage(
                this.image,
                frameX,
                frameY,
                this.frameWidth,
                this.frameHeight,
                -x - this.frameWidth * scale,
                y,
                this.frameWidth * scale,
                this.frameHeight * scale
            );
            ctx.restore();
        } else {
            ctx.drawImage(
                this.image,
                frameX,
                frameY,
                this.frameWidth,
                this.frameHeight,
                x,
                y,
                this.frameWidth * scale,
                this.frameHeight * scale
            );
        }
    }
}

class Animator {
    constructor(spriteSheet, frameSequence, frameDelay = 5) {
        this.spriteSheet = spriteSheet;
        this.frameSequence = frameSequence;
        this.frameDelay = frameDelay;
        this.currentFrameIndex = 0;
        this.frameCounter = 0;
    }

    update() {
        this.frameCounter += 1;
        if (this.frameCounter >= this.frameDelay) {
            this.frameCounter = 0;
            this.currentFrameIndex = (this.currentFrameIndex + 1) % this.frameSequence.length;
        }
    }

    draw(ctx, x, y, scale = 1.4, flipX = false) {
        const frame = this.frameSequence[this.currentFrameIndex];
        this.spriteSheet.drawFrame(ctx, frame, x, y, scale, flipX);
    }

    reset() {
        this.currentFrameIndex = 0;
        this.frameCounter = 0;
    }
}

class Tile {
    constructor(x, y, tileType, tilesetImage, solid = true) {
        this.x = x;
        this.y = y;
        this.tileType = tileType;
        this.tilesetImage = tilesetImage;
        this.solid = solid;
    }

    getRect() {
        return {
            left: this.x,
            right: this.x + CONFIG.TILE_SIZE,
            top: this.y,
            bottom: this.y + CONFIG.TILE_SIZE
        };
    }

    draw(ctx) {
        if (this.tilesetImage && this.tilesetImage.complete) {
            const sprite = TILE_SPRITES[this.tileType] || TILE_SPRITES[1];
            ctx.drawImage(
                this.tilesetImage,
                sprite.x,
                sprite.y,
                CONFIG.TILE_SIZE,
                CONFIG.TILE_SIZE,
                this.x,
                this.y,
                CONFIG.TILE_SIZE,
                CONFIG.TILE_SIZE
            );
            ctx.strokeStyle = 'rgba(255,255,255,0.12)';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(this.x + 1, this.y + 1, CONFIG.TILE_SIZE - 2, CONFIG.TILE_SIZE - 2);
        } else {
            ctx.fillStyle = '#4CAF50';
            ctx.fillRect(this.x, this.y, CONFIG.TILE_SIZE, CONFIG.TILE_SIZE);
            ctx.strokeStyle = '#2E7D32';
            ctx.lineWidth = 1;
            ctx.strokeRect(this.x, this.y, CONFIG.TILE_SIZE, CONFIG.TILE_SIZE);
        }
    }
}

class Coin {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = 10;
        this.collected = false;
        this.floatOffset = Math.random() * Math.PI * 2;
    }

    getRect() {
        return {
            left: this.x - this.radius,
            right: this.x + this.radius,
            top: this.y - this.radius,
            bottom: this.y + this.radius
        };
    }

    draw(ctx) {
        if (this.collected) return;
        const bob = Math.sin(this.floatOffset) * 4;
        ctx.save();
        ctx.translate(this.x, this.y + bob);
        ctx.fillStyle = '#ffd700';
        ctx.shadowColor = '#ffd700';
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.8)';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();
        this.floatOffset += 0.04;
    }
}

class Player {
    constructor(x, y, spriteSheet) {
        this.x = x;
        this.y = y;
        this.width = 36;
        this.height = 56;
        this.drawWidth = CONFIG.SPRITE_WIDTH * CONFIG.PLAYER_SCALE;
        this.drawHeight = CONFIG.SPRITE_HEIGHT * CONFIG.PLAYER_SCALE;
        this.velocityX = 0;
        this.velocityY = 0;
        this.isJumping = false;
        this.isGrounded = false;
        this.spriteSheet = spriteSheet;
        this.direction = 1;
        this.setupAnimations();
        this.currentAnimator = this.animIdleRight;
    }

    setupAnimations() {
        this.animWalkRight = new Animator(this.spriteSheet, [5, 6, 7, 8, 9], 5);
        this.animWalkLeft = new Animator(this.spriteSheet, [10, 11, 12, 13, 14], 5);
        this.animIdleRight = new Animator(this.spriteSheet, [0], 12);
        this.animIdleLeft = new Animator(this.spriteSheet, [5], 12);
        this.animJumpRight = new Animator(this.spriteSheet, [15], 12);
        this.animJumpLeft = new Animator(this.spriteSheet, [18], 12);
    }

    update(input, tiles) {
        this.velocityY += CONFIG.GRAVITY;
        this.velocityY = Math.min(this.velocityY, CONFIG.MAX_FALL_SPEED);
        this.velocityX = 0;
        let isMoving = false;

        if (input.left) {
            this.velocityX = -CONFIG.PLAYER_SPEED;
            this.direction = -1;
            isMoving = true;
        }
        if (input.right) {
            this.velocityX = CONFIG.PLAYER_SPEED;
            this.direction = 1;
            isMoving = true;
        }

        if (input.consumeJump() && this.isGrounded) {
            this.velocityY = -CONFIG.PLAYER_JUMP_POWER;
            this.isJumping = true;
            this.isGrounded = false;
        }

        this.x += this.velocityX;
        this.y += this.velocityY;
        this.checkCollisions(tiles);

        if (this.velocityY > 0) {
            this.isJumping = true;
        }

        this.updateAnimation(isMoving);
        this.x = Math.max(0, Math.min(this.x, CONFIG.WORLD_WIDTH - this.width));
    }

    checkCollisions(tiles) {
        this.isGrounded = false;
        const playerRect = this.getRect();

        tiles.forEach((tile) => {
            if (!tile.solid) return;
            const tileRect = tile.getRect();
            if (!this.isCollidingWithRect(playerRect, tileRect)) return;

            const overlapLeft = playerRect.right - tileRect.left;
            const overlapRight = tileRect.right - playerRect.left;
            const overlapTop = playerRect.bottom - tileRect.top;
            const overlapBottom = tileRect.bottom - playerRect.top;
            const minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);

            if (minOverlap === overlapTop && this.velocityY > 0) {
                this.y = tileRect.top - this.height;
                this.velocityY = 0;
                this.isGrounded = true;
                this.isJumping = false;
            } else if (minOverlap === overlapBottom && this.velocityY < 0) {
                this.y = tileRect.bottom;
                this.velocityY = 0;
            } else if (minOverlap === overlapLeft && this.velocityX > 0) {
                this.x = tileRect.left - this.width;
            } else if (minOverlap === overlapRight && this.velocityX < 0) {
                this.x = tileRect.right;
            }
        });
    }

    isCollidingWithRect(rect1, rect2) {
        return rect1.left < rect2.right &&
               rect1.right > rect2.left &&
               rect1.top < rect2.bottom &&
               rect1.bottom > rect2.top;
    }

    getRect() {
        return {
            left: this.x,
            right: this.x + this.width,
            top: this.y,
            bottom: this.y + this.height
        };
    }

    updateAnimation(isMoving) {
        if (this.isJumping) {
            this.currentAnimator = this.direction === 1 ? this.animJumpRight : this.animJumpLeft;
            this.currentAnimator.reset();
        } else if (isMoving) {
            const walkAnimator = this.direction === 1 ? this.animWalkRight : this.animWalkLeft;
            if (this.currentAnimator !== walkAnimator) {
                walkAnimator.reset();
                this.currentAnimator = walkAnimator;
            }
        } else {
            this.currentAnimator = this.direction === 1 ? this.animIdleRight : this.animIdleLeft;
        }
        this.currentAnimator.update();
    }

    draw(ctx) {
        const drawX = this.x + (this.width - this.drawWidth) / 2;
        const drawY = this.y + this.height - this.drawHeight;
        this.currentAnimator.draw(ctx, drawX, drawY, CONFIG.PLAYER_SCALE, this.direction === -1);
    }
}

class Camera {
    constructor(width, height) {
        this.x = 0;
        this.y = 0;
        this.width = width;
        this.height = height;
        this.targetX = 0;
        this.targetY = 0;
    }

    follow(player) {
        this.targetX = player.x + player.width / 2 - this.width / 2;
        this.targetY = player.y + player.height / 2 - this.height / 2;
    }

    update() {
        this.x += (this.targetX - this.x) * CONFIG.CAMERA_SPEED;
        this.y += (this.targetY - this.y) * CONFIG.CAMERA_SPEED;
        this.x = Math.max(0, Math.min(this.x, CONFIG.WORLD_WIDTH - this.width));
        this.y = Math.max(0, Math.min(this.y, CONFIG.WORLD_HEIGHT - this.height));
    }

    apply(ctx) {
        ctx.translate(-this.x, -this.y);
    }

    isVisible(x, y, width, height) {
        return !(x + width < this.x || x > this.x + this.width || y + height < this.y || y > this.y + this.height);
    }
}

class ParallaxBackground {
    constructor(image) {
        this.image = image;
        this.offset = 0;
    }

    update(camera) {
        this.offset = camera.x * 0.04;
    }

    draw(ctx, cameraX, cameraY, screenWidth, screenHeight) {
        const scale = (screenHeight * 0.75) / this.image.height;
        const drawWidth = this.image.width * scale;
        const drawHeight = this.image.height * scale;
        let x = -this.offset % drawWidth;

        while (x < screenWidth) {
            ctx.drawImage(this.image, 0, 0, this.image.width, this.image.height, x, screenHeight - drawHeight - 70, drawWidth, drawHeight);
            x += drawWidth;
        }
    }
}

class InputManager {
    constructor() {
        this.left = false;
        this.right = false;
        this.jump = false;
        this.jumpPressed = false;
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
        document.addEventListener('keyup', (e) => this.handleKeyUp(e));
    }

    handleKeyDown(e) {
        const key = e.key.toLowerCase();
        if (key === 'a' || key === 'arrowleft') this.left = true;
        if (key === 'd' || key === 'arrowright') this.right = true;
        if (e.key === ' ' && !this.jumpPressed) {
            this.jump = true;
            this.jumpPressed = true;
        }
    }

    handleKeyUp(e) {
        const key = e.key.toLowerCase();
        if (key === 'a' || key === 'arrowleft') this.left = false;
        if (key === 'd' || key === 'arrowright') this.right = false;
        if (e.key === ' ') this.jumpPressed = false;
    }

    consumeJump() {
        const value = this.jump;
        this.jump = false;
        return value;
    }

    update() {
        // reserved for future smoothing
    }
}

class World {
    constructor(tileset, screenWidth, screenHeight) {
        this.tileset = tileset;
        this.tileSize = CONFIG.TILE_SIZE;
        this.width = CONFIG.WORLD_WIDTH;
        this.height = CONFIG.WORLD_HEIGHT;
        this.spawnY = Math.min(screenHeight - 220, 420);
        this.tiles = this.createTiles(screenHeight);
        this.coins = this.createCoins();
    }

    createTiles(screenHeight) {
        const groundY = Math.min(screenHeight - 120, 520);
        const tiles = [];

        for (let x = 0; x < this.width; x += this.tileSize) {
            tiles.push(new Tile(x, groundY, 1, this.tileset, true));
        }

        const sections = [
            { start: 7, end: 14, y: groundY - 112 },
            { start: 26, end: 33, y: groundY - 192 },
            { start: 46, end: 53, y: groundY - 148 },
            { start: 66, end: 73, y: groundY - 228 },
            { start: 88, end: 95, y: groundY - 176 },
            { start: 110, end: 117, y: groundY - 132 },
            { start: 131, end: 138, y: groundY - 208 }
        ];

        sections.forEach((section, index) => {
            for (let x = section.start; x < section.end; x++) {
                tiles.push(new Tile(x * this.tileSize, section.y, 2 + (index % 2), this.tileset, true));
            }
        });

        return tiles;
    }

    createCoins() {
        const positions = [
            { x: 11, y: 0 },
            { x: 29, y: 0 },
            { x: 49, y: 0 },
            { x: 69, y: 0 },
            { x: 90, y: 0 },
            { x: 112, y: 0 }
        ];
        return positions.map((pos) => {
            const platform = this.findPlatformAt(pos.x);
            const y = platform ? platform.y - 36 : Math.min(CONFIG.SCREEN_HEIGHT - 220, 420) - 36;
            return new Coin(pos.x * this.tileSize + this.tileSize / 2, y);
        });
    }

    findPlatformAt(columnIndex) {
        return this.tiles.find((tile) => tile.x === columnIndex * this.tileSize && tile.y < CONFIG.SCREEN_HEIGHT - 120);
    }

    draw(ctx, camera) {
        this.tiles.forEach((tile) => {
            if (camera.isVisible(tile.x, tile.y, this.tileSize, this.tileSize)) {
                tile.draw(ctx);
            }
        });
        this.coins.forEach((coin) => {
            if (!coin.collected && camera.isVisible(coin.x - coin.radius, coin.y - coin.radius, coin.radius * 2, coin.radius * 2)) {
                coin.draw(ctx);
            }
        });
    }
}

class Game {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.assets = {};
        this.isLoading = true;
        this.frameCount = 0;
        this.fps = 0;
        this.lastFpsTime = 0;
        this.input = new InputManager();
        this.state = 'menu';
        this.score = 0;
        this.coins = 0;
        this.level = 1;
        this.touchInput = { left: false, right: false, jump: false };
        this.touchJumpTriggered = false;
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
        this.setupDom();
        this.loadAssets();
    }

    setupDom() {
        this.startBtn = document.getElementById('startBtn');
        this.restartBtn = document.getElementById('restartBtn');
        this.startScreen = document.getElementById('startScreen');
        this.gameOverScreen = document.getElementById('gameOverScreen');
        this.scoreDisplay = document.getElementById('scoreDisplay');
        this.coinDisplay = document.getElementById('coinDisplay');
        this.levelDisplay = document.getElementById('levelDisplay');
        this.btnLeft = document.getElementById('btnLeft');
        this.btnRight = document.getElementById('btnRight');
        this.btnJump = document.getElementById('btnJump');

        this.startBtn?.addEventListener('click', () => this.startGame());
        this.restartBtn?.addEventListener('click', () => this.startGame());

        this.attachTouchButton(this.btnLeft, 'left');
        this.attachTouchButton(this.btnRight, 'right');
        this.attachTouchButton(this.btnJump, 'jump');
    }

    attachTouchButton(button, action) {
        if (!button) return;
        const onPress = (event) => {
            event.preventDefault();
            if (action === 'jump') {
                this.touchJumpTriggered = true;
                this.touchInput.jump = true;
            } else {
                this.touchInput[action] = true;
            }
        };
        const onRelease = () => {
            if (action === 'jump') {
                this.touchInput.jump = false;
            } else {
                this.touchInput[action] = false;
            }
        };
        button.addEventListener('pointerdown', onPress);
        button.addEventListener('pointerup', onRelease);
        button.addEventListener('pointerleave', onRelease);
        button.addEventListener('pointercancel', onRelease);
    }

    resizeCanvas() {
        const width = window.innerWidth;
        const height = window.innerHeight;
        const dpr = window.devicePixelRatio || 1;
        this.canvas.width = Math.floor(width * dpr);
        this.canvas.height = Math.floor(height * dpr);
        this.canvas.style.width = `${width}px`;
        this.canvas.style.height = `${height}px`;
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        CONFIG.SCREEN_WIDTH = width;
        CONFIG.SCREEN_HEIGHT = height;
        if (this.camera) {
            this.camera.width = width;
            this.camera.height = height;
        }
    }

    loadAssets() {
        const assetCount = 3;
        let loadedCount = 0;
        const onLoad = () => {
            loadedCount += 1;
            if (loadedCount === assetCount) {
                this.init();
            }
        };
        this.assets.playerSprite = new Image();
        this.assets.playerSprite.src = 'humano.png';
        this.assets.playerSprite.onload = onLoad;
        this.assets.tileset = new Image();
        this.assets.tileset.src = 'parde.png';
        this.assets.tileset.onload = onLoad;
        this.assets.background = new Image();
        this.assets.background.src = 'download.jpg';
        this.assets.background.onload = onLoad;
    }

    init() {
        this.isLoading = false;
        this.spriteSheet = new SpriteSheet(
            this.assets.playerSprite,
            CONFIG.SPRITE_COLS,
            CONFIG.SPRITE_ROWS,
            CONFIG.SPRITE_WIDTH,
            CONFIG.SPRITE_HEIGHT
        );
        this.resetWorld();
        this.camera = new Camera(CONFIG.SCREEN_WIDTH, CONFIG.SCREEN_HEIGHT);
        this.parallax = new ParallaxBackground(this.assets.background);
        document.addEventListener('keydown', (event) => {
            if (event.key.toLowerCase() === 'f') this.toggleFullscreen();
        });
        this.lastFpsTime = Date.now();
        this.gameLoop();
    }

    resetWorld() {
        this.world = new World(this.assets.tileset, CONFIG.SCREEN_WIDTH, CONFIG.SCREEN_HEIGHT);
        this.player = new Player(120, this.world.spawnY, this.spriteSheet);
        this.score = 0;
        this.coins = 0;
        this.level = 1;
        this.updateHud();
    }

    startGame() {
        if (this.isLoading) return;
        this.state = 'playing';
        if (this.startScreen) this.startScreen.style.display = 'none';
        if (this.gameOverScreen) this.gameOverScreen.style.display = 'none';
        this.resetWorld();
    }

    endGame() {
        this.state = 'gameover';
        if (this.gameOverScreen) {
            this.gameOverScreen.style.display = 'flex';
            const finalScore = document.getElementById('finalScore');
            if (finalScore) finalScore.textContent = `${this.score} PTS`;
        }
    }

    toggleFullscreen() {
        if (!document.fullscreenElement) {
            this.canvas.requestFullscreen?.();
        } else {
            document.exitFullscreen?.();
        }
    }

    update() {
        if (this.isLoading || this.state !== 'playing') return;
        const activeInput = {
            left: this.input.left || this.touchInput.left,
            right: this.input.right || this.touchInput.right,
            consumeJump: () => {
                const fromKeyboard = this.input.consumeJump();
                const fromTouch = this.touchJumpTriggered;
                this.touchJumpTriggered = false;
                return fromKeyboard || fromTouch;
            }
        };
        this.player.update(activeInput, this.world.tiles);
        this.camera.follow(this.player);
        this.camera.update();
        this.parallax.update(this.camera);
        this.input.update();
        this.checkCoins();
        this.score = Math.max(this.score, Math.floor(this.player.x / 5) + this.coins * 100);
        this.level = Math.min(6, 1 + Math.floor(this.player.x / 1400));
        this.updateHud();
        if (this.player.y > CONFIG.SCREEN_HEIGHT + 200 || this.player.x >= CONFIG.WORLD_WIDTH - this.player.width - 10) {
            this.endGame();
        }
    }

    checkCoins() {
        this.world.coins.forEach((coin) => {
            if (coin.collected) return;
            const playerRect = this.player.getRect();
            const coinRect = coin.getRect();
            if (this.player.isCollidingWithRect(playerRect, coinRect)) {
                coin.collected = true;
                this.coins += 1;
                this.score += 120;
            }
        });
    }

    draw() {
        if (this.isLoading) {
            this.drawLoadingScreen();
            return;
        }
        this.drawSky();
        this.ctx.save();
        this.camera.apply(this.ctx);
        this.world.draw(this.ctx, this.camera);
        this.player.draw(this.ctx);
        this.ctx.restore();
        this.drawHud();
    }

    drawSky() {
        const gradient = this.ctx.createLinearGradient(0, 0, 0, CONFIG.SCREEN_HEIGHT);
        gradient.addColorStop(0, '#08112d');
        gradient.addColorStop(0.4, '#120f3a');
        gradient.addColorStop(1, '#02040b');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, CONFIG.SCREEN_WIDTH, CONFIG.SCREEN_HEIGHT);
        this.parallax.draw(this.ctx, this.camera.x, this.camera.y, CONFIG.SCREEN_WIDTH, CONFIG.SCREEN_HEIGHT);
    }

    updateHud() {
        if (this.scoreDisplay) this.scoreDisplay.textContent = this.score;
        if (this.coinDisplay) this.coinDisplay.textContent = this.coins;
        if (this.levelDisplay) this.levelDisplay.textContent = this.level;
    }

    drawLoadingScreen() {
        this.ctx.fillStyle = '#02040b';
        this.ctx.fillRect(0, 0, CONFIG.SCREEN_WIDTH, CONFIG.SCREEN_HEIGHT);
        this.ctx.fillStyle = '#76f0ff';
        this.ctx.font = 'bold 32px Orbitron, sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('Carregando jogo...', CONFIG.SCREEN_WIDTH / 2, CONFIG.SCREEN_HEIGHT / 2);
    }

    calculateFps() {
        this.frameCount += 1;
        const now = Date.now();
        const elapsed = now - this.lastFpsTime;
        if (elapsed >= 1000) {
            this.fps = this.frameCount;
            this.frameCount = 0;
            this.lastFpsTime = now;
        }
    }

    gameLoop = () => {
        this.update();
        this.draw();
        this.calculateFps();
        requestAnimationFrame(this.gameLoop);
    };
}

window.addEventListener('DOMContentLoaded', () => new Game('gameCanvas'));
