// Game variables
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('highScore');
const gameOverElement = document.getElementById('gameOver');

// Game state
let gameRunning = false;
let score = 0;
let highScore = localStorage.getItem('dinoHighScore') || 0;
let gameSpeed = 5;

// Dinosaur properties
const dino = {
    x: 50,
    y: canvas.height - 60,
    width: 40,
    height: 40,
    velocityY: 0,
    jumping: false,
    gravity: 0.8,
    jumpPower: -15
};

// Obstacles array
let obstacles = [];

// Ground line
const groundY = canvas.height - 20;

// Initialize high score display
highScoreElement.textContent = highScore;

// Event listeners
document.addEventListener('keydown', handleKeyPress);
canvas.addEventListener('click', handleClick);

function handleKeyPress(event) {
    if (event.code === 'Space') {
        event.preventDefault();
        if (!gameRunning) {
            startGame();
        } else {
            jump();
        }
    }
}

function handleClick() {
    if (!gameRunning) {
        startGame();
    } else {
        jump();
    }
}

function jump() {
    if (!dino.jumping) {
        dino.velocityY = dino.jumpPower;
        dino.jumping = true;
    }
}

function startGame() {
    gameRunning = true;
    score = 0;
    gameSpeed = 5;
    obstacles = [];
    dino.y = canvas.height - 60;
    dino.velocityY = 0;
    dino.jumping = false;
    gameOverElement.style.display = 'none';
    gameLoop();
}

function gameOver() {
    gameRunning = false;
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('dinoHighScore', highScore);
        highScoreElement.textContent = highScore;
    }
    gameOverElement.style.display = 'block';
}

function updateDino() {
    // Apply gravity
    dino.velocityY += dino.gravity;
    dino.y += dino.velocityY;
    
    // Ground collision
    if (dino.y > groundY - dino.height) {
        dino.y = groundY - dino.height;
        dino.velocityY = 0;
        dino.jumping = false;
    }
}

function createObstacle() {
    if (Math.random() < 0.02) { // 2% chance each frame
        const obstacle = {
            x: canvas.width,
            y: groundY - 30,
            width: 20,
            height: 30,
            type: 'cactus'
        };
        obstacles.push(obstacle);
    }
}

function updateObstacles() {
    for (let i = obstacles.length - 1; i >= 0; i--) {
        obstacles[i].x -= gameSpeed;
        
        // Remove obstacles that are off screen
        if (obstacles[i].x + obstacles[i].width < 0) {
            obstacles.splice(i, 1);
        }
    }
}

function checkCollision() {
    for (let obstacle of obstacles) {
        if (dino.x < obstacle.x + obstacle.width &&
            dino.x + dino.width > obstacle.x &&
            dino.y < obstacle.y + obstacle.height &&
            dino.y + dino.height > obstacle.y) {
            return true;
        }
    }
    return false;
}

function updateScore() {
    score++;
    scoreElement.textContent = score;
    
    // Increase game speed every 500 points
    if (score % 500 === 0) {
        gameSpeed += 0.5;
    }
}

function drawDino() {
    ctx.fillStyle = '#333';
    ctx.fillRect(dino.x, dino.y, dino.width, dino.height);
    
    // Draw dinosaur details
    ctx.fillStyle = '#666';
    ctx.fillRect(dino.x + 5, dino.y + 5, 10, 10); // Eye
    ctx.fillRect(dino.x + 25, dino.y + 15, 8, 8); // Leg
    ctx.fillRect(dino.x + 30, dino.y + 15, 8, 8); // Leg
}

function drawObstacles() {
    ctx.fillStyle = '#2d5a27';
    for (let obstacle of obstacles) {
        ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
        
        // Draw cactus details
        ctx.fillStyle = '#1a3d1a';
        ctx.fillRect(obstacle.x + 5, obstacle.y - 10, 10, 10);
        ctx.fillRect(obstacle.x + 15, obstacle.y - 15, 10, 10);
        ctx.fillStyle = '#2d5a27';
    }
}

function drawGround() {
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(canvas.width, groundY);
    ctx.stroke();
}

function drawBackground() {
    // Sky gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#87CEEB');
    gradient.addColorStop(1, '#E0F6FF');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw some clouds
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.beginPath();
    ctx.arc(100, 50, 20, 0, Math.PI * 2);
    ctx.arc(120, 50, 25, 0, Math.PI * 2);
    ctx.arc(140, 50, 20, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.beginPath();
    ctx.arc(300, 80, 15, 0, Math.PI * 2);
    ctx.arc(315, 80, 20, 0, Math.PI * 2);
    ctx.arc(330, 80, 15, 0, Math.PI * 2);
    ctx.fill();
}

function clearCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function gameLoop() {
    if (!gameRunning) return;
    
    clearCanvas();
    drawBackground();
    
    updateDino();
    createObstacle();
    updateObstacles();
    updateScore();
    
    drawDino();
    drawObstacles();
    drawGround();
    
    if (checkCollision()) {
        gameOver();
        return;
    }
    
    requestAnimationFrame(gameLoop);
}

// Start the game when the page loads
window.addEventListener('load', () => {
    drawBackground();
    drawDino();
    drawGround();
});
