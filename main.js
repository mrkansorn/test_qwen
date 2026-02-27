// Game variables
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('score');
const gameOverScreen = document.getElementById('gameOver');
const finalScoreDisplay = document.getElementById('final-score');
const restartBtn = document.getElementById('restart-btn');

// Game state
let score = 0;
let gameRunning = true;

// Player properties
const player = {
    x: canvas.width / 2 - 25,
    y: canvas.height - 50,
    width: 50,
    height: 30,
    speed: 7,
    color: '#0ff'
};

// Bullets array
let bullets = [];

// Enemies array
let enemies = [];

// Key states
const keys = {};

// Initialize enemies
function initEnemies() {
    enemies = [];
    // Create a wave of enemies
    for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 10; col++) {
            enemies.push({
                x: col * 70 + 50,
                y: row * 50 + 50,
                width: 40,
                height: 40,
                color: '#f0f',
                speed: 1
            });
        }
    }
}

// Draw player ship
function drawPlayer() {
    ctx.fillStyle = player.color;
    // Draw main body
    ctx.fillRect(player.x, player.y, player.width, player.height);
    
    // Draw cockpit
    ctx.fillStyle = '#00f';
    ctx.fillRect(player.x + 15, player.y - 10, 20, 10);
    
    // Draw wings
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x - 10, player.y, 10, 15);
    ctx.fillRect(player.x + player.width, player.y, 10, 15);
}

// Draw bullets
function drawBullets() {
    for (let i = 0; i < bullets.length; i++) {
        const bullet = bullets[i];
        ctx.fillStyle = '#ff0';
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
    }
}

// Draw enemies
function drawEnemies() {
    for (let i = 0; i < enemies.length; i++) {
        const enemy = enemies[i];
        ctx.fillStyle = enemy.color;
        // Draw enemy ship
        ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
        
        // Draw enemy details
        ctx.fillStyle = '#f00';
        ctx.fillRect(enemy.x + 10, enemy.y + 10, enemy.width - 20, enemy.height - 20);
    }
}

// Update bullets
function updateBullets() {
    for (let i = bullets.length - 1; i >= 0; i--) {
        bullets[i].y -= bullets[i].speed;
        
        // Remove bullets that go off screen
        if (bullets[i].y + bullets[i].height < 0) {
            bullets.splice(i, 1);
        }
    }
}

// Update enemies
function updateEnemies() {
    for (let i = 0; i < enemies.length; i++) {
        const enemy = enemies[i];
        enemy.x += enemy.speed;
        
        // Reverse direction and move down if enemy hits edge
        if (enemy.x <= 0 || enemy.x + enemy.width >= canvas.width) {
            for (let j = 0; j < enemies.length; j++) {
                enemies[j].speed *= -1;
                enemies[j].y += 20;
                
                // Check if enemies reached the bottom
                if (enemies[j].y + enemies[j].height >= player.y) {
                    gameOver();
                }
            }
        }
    }
}

// Check collisions
function checkCollisions() {
    // Check bullet-enemy collisions
    for (let i = bullets.length - 1; i >= 0; i--) {
        const bullet = bullets[i];
        
        for (let j = enemies.length - 1; j >= 0; j--) {
            const enemy = enemies[j];
            
            if (
                bullet.x < enemy.x + enemy.width &&
                bullet.x + bullet.width > enemy.x &&
                bullet.y < enemy.y + enemy.height &&
                bullet.y + bullet.height > enemy.y
            ) {
                // Collision detected
                bullets.splice(i, 1);
                enemies.splice(j, 1);
                score += 100;
                scoreDisplay.textContent = score;
                
                // Check if all enemies destroyed
                if (enemies.length === 0) {
                    initEnemies(); // Spawn new wave
                }
                
                break; // Break to avoid checking other enemies after collision
            }
        }
    }
}

// Draw everything
function draw() {
    // Clear canvas
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw stars in background
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 100; i++) {
        const x = Math.floor(Math.random() * canvas.width);
        const y = Math.floor(Math.random() * canvas.height);
        ctx.fillRect(x, y, 1, 1);
    }
    
    // Draw game objects
    drawPlayer();
    drawBullets();
    drawEnemies();
}

// Game loop
function gameLoop() {
    if (!gameRunning) return;
    
    updateBullets();
    updateEnemies();
    checkCollisions();
    draw();
    
    requestAnimationFrame(gameLoop);
}

// Handle keydown events
document.addEventListener('keydown', (e) => {
    keys[e.key] = true;
    
    // Shooting with spacebar
    if (e.key === ' ' && gameRunning) {
        // Add new bullet
        bullets.push({
            x: player.x + player.width / 2 - 2.5,
            y: player.y,
            width: 5,
            height: 15,
            speed: 10
        });
        e.preventDefault(); // Prevent scrolling with spacebar
    }
});

// Handle keyup events
document.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// Handle continuous key presses
function handleMovement() {
    if (keys['ArrowLeft'] && player.x > 0) {
        player.x -= player.speed;
    }
    if (keys['ArrowRight'] && player.x + player.width < canvas.width) {
        player.x += player.speed;
    }
}

// Game over function
function gameOver() {
    gameRunning = false;
    finalScoreDisplay.textContent = score;
    gameOverScreen.classList.remove('hidden');
}

// Restart game
function restartGame() {
    // Reset game state
    score = 0;
    gameRunning = true;
    bullets = [];
    player.x = canvas.width / 2 - 25;
    
    scoreDisplay.textContent = score;
    gameOverScreen.classList.add('hidden');
    
    initEnemies();
    gameLoop();
}

// Set up restart button
restartBtn.addEventListener('click', restartGame);

// Start the game
initEnemies();
setInterval(handleMovement, 1000 / 60); // Handle movement at 60fps
gameLoop();