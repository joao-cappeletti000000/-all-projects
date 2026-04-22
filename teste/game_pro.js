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
    2: { x: 128, y: 0 },
    3: { x: 0, y: 128 },
    4: { x: 64, y: 128 }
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
        } else {
            ctx.fillStyle = '#4CAF50';
            ctx.fillRect(this.x, this.y, CONFIG.TILE_SIZE, CONFIG.TILE_SIZE);
            ctx.strokeStyle = '#2E7D32';
            ctx.lineWidth = 1;
            ctx.strokeRect(this.x, this.y, CONFIG.TILE_SIZE, CONFIG.TILE_SIZE);
        }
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
        this.animJumpLeft = new Animator(this.spriteSheet, [20], 12);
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
    }

    createTiles(screenHeight) {
        const groundY = Math.min(screenHeight - 120, 520);
        const tiles = [];

        for (let x = 0; x < this.width; x += this.tileSize) {
            tiles.push(new Tile(x, groundY, 1, this.tileset, true));
        }

        const sections = [
            { start: 5, end: 18, y: groundY - 110 },
            { start: 25, end: 35, y: groundY - 200 },
            { start: 44, end: 54, y: groundY - 150 },
            { start: 64, end: 74, y: groundY - 240 },
            { start: 86, end: 96, y: groundY - 178 },
            { start: 108, end: 116, y: groundY - 126 },
            { start: 128, end: 136, y: groundY - 208 },
            { start: 148, end: 156, y: groundY - 170 }
        ];

        sections.forEach((section) => {
            for (let x = section.start; x < section.end; x++) {
                tiles.push(new Tile(x * this.tileSize, section.y, 2, this.tileset, true));
            }
        });

        return tiles;
    }

    draw(ctx, camera) {
        this.tiles.forEach((tile) => {
            if (camera.isVisible(tile.x, tile.y, this.tileSize, this.tileSize)) {
                tile.draw(ctx);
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
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
        this.loadAssets();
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
        this.world = new World(this.assets.tileset, CONFIG.SCREEN_WIDTH, CONFIG.SCREEN_HEIGHT);
        this.player = new Player(120, this.world.spawnY, this.spriteSheet);
        this.camera = new Camera(CONFIG.SCREEN_WIDTH, CONFIG.SCREEN_HEIGHT);
        this.parallax = new ParallaxBackground(this.assets.background);
        document.addEventListener('keydown', (event) => {
            if (event.key.toLowerCase() === 'f') this.toggleFullscreen();
        });
        this.lastFpsTime = Date.now();
        this.gameLoop();
    }

    toggleFullscreen() {
        if (!document.fullscreenElement) {
            this.canvas.requestFullscreen?.();
        } else {
            document.exitFullscreen?.();
        }
    }

    update() {
        if (this.isLoading) return;
        this.player.update(this.input, this.world.tiles);
        this.camera.follow(this.player);
        this.camera.update();
        this.parallax.update(this.camera);
        this.input.update();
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
        gradient.addColorStop(0, '#7ec9f4');
        gradient.addColorStop(0.35, '#6ab7ed');
        gradient.addColorStop(1, '#3d7dc3');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, CONFIG.SCREEN_WIDTH, CONFIG.SCREEN_HEIGHT);
        this.parallax.draw(this.ctx, this.camera.x, this.camera.y, CONFIG.SCREEN_WIDTH, CONFIG.SCREEN_HEIGHT);
    }

    drawHud() {
        document.getElementById('posX').textContent = Math.floor(this.player.x);
        document.getElementById('velY').textContent = Math.floor(this.player.velocityY);
        document.getElementById('fps').textContent = this.fps;
    }

    drawLoadingScreen() {
        this.ctx.fillStyle = '#03111f';
        this.ctx.fillRect(0, 0, CONFIG.SCREEN_WIDTH, CONFIG.SCREEN_HEIGHT);
        this.ctx.fillStyle = '#f5f9ff';
        this.ctx.font = 'bold 32px Arial';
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
