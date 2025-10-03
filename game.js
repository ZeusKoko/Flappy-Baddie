// Canvas setup
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
canvas.width = 400;
canvas.height = 600;

// Game elements
const startScreen = document.getElementById('startScreen');
const gameOverScreen = document.getElementById('gameOverScreen');
const scoreDisplay = document.getElementById('scoreDisplay');
const finalScoreDisplay = document.getElementById('finalScore');
const bestScoreDisplay = document.getElementById('bestScore');

// Game state
let gameState = 'start'; // start, playing, gameOver
let score = 0;
let bestScore = localStorage.getItem('bestScore') || 0;
bestScoreDisplay.textContent = bestScore;

// Bird properties
const bird = {
    x: 80,
    y: 250,
    width: 34,
    height: 24,
    velocity: 0,
    gravity: 0.5,
    jump: -9,
    rotation: 0
};

// Pipe properties
const pipes = [];
const pipeWidth = 60;
const pipeGap = 150;
const pipeSpeed = 2;
let frameCount = 0;

// Ground
const ground = {
    x: 0,
    y: 550,
    width: canvas.width,
    height: 50
};

// Draw bird with retro pixel style
function drawBird() {
    ctx.save();
    ctx.translate(bird.x + bird.width / 2, bird.y + bird.height / 2);
    
    // Rotate bird based on velocity
    const maxRotation = Math.PI / 6;
    bird.rotation = Math.min(Math.max(bird.velocity / 10, -maxRotation), maxRotation);
    ctx.rotate(bird.rotation);
    
    // Bird body (yellow square)
    ctx.fillStyle = '#FFD700';
    ctx.fillRect(-bird.width / 2, -bird.height / 2, bird.width, bird.height);
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 3;
    ctx.strokeRect(-bird.width / 2, -bird.height / 2, bird.width, bird.height);
    
    // Bird beak (orange triangle)
    ctx.fillStyle = '#FF6B35';
    ctx.beginPath();
    ctx.moveTo(bird.width / 2 - 3, -4);
    ctx.lineTo(bird.width / 2 + 12, 0);
    ctx.lineTo(bird.width / 2 - 3, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    
    // Bird eye
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(bird.width / 4, -bird.height / 4, 4, 0, Math.PI * 2);
    ctx.fill();
    
    // Eye white dot
    ctx.fillStyle = '#FFF';
    ctx.beginPath();
    ctx.arc(bird.width / 4 + 1, -bird.height / 4 - 1, 2, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
}

// Draw pipes with retro style
function drawPipes() {
    pipes.forEach(pipe => {
        // Top pipe
        ctx.fillStyle = '#5CB85C';
        ctx.fillRect(pipe.x, 0, pipeWidth, pipe.top);
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 3;
        ctx.strokeRect(pipe.x, 0, pipeWidth, pipe.top);
        
        // Top pipe cap
        ctx.fillRect(pipe.x - 5, pipe.top - 30, pipeWidth + 10, 30);
        ctx.strokeRect(pipe.x - 5, pipe.top - 30, pipeWidth + 10, 30);
        
        // Pipe details (stripes)
        ctx.strokeStyle = '#4A9A4A';
        ctx.lineWidth = 2;
        for (let i = 10; i < pipe.top - 30; i += 20) {
            ctx.beginPath();
            ctx.moveTo(pipe.x, i);
            ctx.lineTo(pipe.x + pipeWidth, i);
            ctx.stroke();
        }
        
        // Bottom pipe
        ctx.fillStyle = '#5CB85C';
        ctx.fillRect(pipe.x, pipe.bottom, pipeWidth, canvas.height - pipe.bottom);
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 3;
        ctx.strokeRect(pipe.x, pipe.bottom, pipeWidth, canvas.height - pipe.bottom);
        
        // Bottom pipe cap
        ctx.fillRect(pipe.x - 5, pipe.bottom, pipeWidth + 10, 30);
        ctx.strokeRect(pipe.x - 5, pipe.bottom, pipeWidth + 10, 30);
        
        // Pipe details (stripes)
        ctx.strokeStyle = '#4A9A4A';
        ctx.lineWidth = 2;
        for (let i = pipe.bottom + 40; i < canvas.height; i += 20) {
            ctx.beginPath();
            ctx.moveTo(pipe.x, i);
            ctx.lineTo(pipe.x + pipeWidth, i);
            ctx.stroke();
        }
    });
}

// Draw ground
function drawGround() {
    ctx.fillStyle = '#DEB887';
    ctx.fillRect(ground.x, ground.y, ground.width, ground.height);
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 3;
    ctx.strokeRect(ground.x, ground.y, ground.width, ground.height);
    
    // Ground pattern
    ctx.fillStyle = '#C9A87A';
    for (let i = 0; i < ground.width; i += 20) {
        ctx.fillRect(i, ground.y + 10, 10, 10);
        ctx.fillRect(i + 10, ground.y + 30, 10, 10);
    }
}

// Draw background
function drawBackground() {
    // Sky gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#70C5CE');
    gradient.addColorStop(1, '#4EC0CA');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Clouds (pixel style)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    drawCloud(100, 80);
    drawCloud(280, 120);
    drawCloud(180, 180);
}

function drawCloud(x, y) {
    ctx.fillRect(x, y, 20, 10);
    ctx.fillRect(x + 10, y - 10, 20, 10);
    ctx.fillRect(x + 20, y, 30, 10);
}

// Create new pipe
function createPipe() {
    const minTop = 100;
    const maxTop = canvas.height - ground.height - pipeGap - 100;
    const top = Math.random() * (maxTop - minTop) + minTop;
    
    pipes.push({
        x: canvas.width,
        top: top,
        bottom: top + pipeGap,
        scored: false
    });
}

// Update game
function update() {
    if (gameState !== 'playing') return;
    
    // Update bird
    bird.velocity += bird.gravity;
    bird.y += bird.velocity;
    
    // Update pipes
    frameCount++;
    if (frameCount % 90 === 0) {
        createPipe();
    }
    
    pipes.forEach((pipe, index) => {
        pipe.x -= pipeSpeed;
        
        // Score when bird passes pipe
        if (!pipe.scored && bird.x > pipe.x + pipeWidth) {
            pipe.scored = true;
            score++;
            scoreDisplay.textContent = score;
        }
        
        // Remove off-screen pipes
        if (pipe.x + pipeWidth < 0) {
            pipes.splice(index, 1);
        }
    });
    
    // Check collisions
    checkCollisions();
}

// Check collisions
function checkCollisions() {
    // Ground collision
    if (bird.y + bird.height >= ground.y) {
        gameOver();
        return;
    }
    
    // Ceiling collision
    if (bird.y <= 0) {
        bird.y = 0;
        bird.velocity = 0;
    }
    
    // Pipe collision
    pipes.forEach(pipe => {
        if (bird.x + bird.width > pipe.x && 
            bird.x < pipe.x + pipeWidth) {
            if (bird.y < pipe.top || 
                bird.y + bird.height > pipe.bottom) {
                gameOver();
            }
        }
    });
}

// Game over
function gameOver() {
    gameState = 'gameOver';
    
    // Update best score
    if (score > bestScore) {
        bestScore = score;
        localStorage.setItem('bestScore', bestScore);
    }
    
    finalScoreDisplay.textContent = score;
    bestScoreDisplay.textContent = bestScore;
    gameOverScreen.classList.remove('hidden');
}

// Reset game
function resetGame() {
    bird.y = 250;
    bird.velocity = 0;
    pipes.length = 0;
    score = 0;
    frameCount = 0;
    scoreDisplay.textContent = score;
}

// Start game
function startGame() {
    gameState = 'playing';
    startScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    resetGame();
}

// Bird jump
function jump() {
    if (gameState === 'playing') {
        bird.velocity = bird.jump;
    } else if (gameState === 'start') {
        startGame();
    } else if (gameState === 'gameOver') {
        startGame();
    }
}

// Game loop
function gameLoop() {
    drawBackground();
    drawGround();
    drawPipes();
    drawBird();
    update();
    requestAnimationFrame(gameLoop);
}

// Event listeners
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        jump();
    }
});

canvas.addEventListener('click', jump);
canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    jump();
});

// Start game loop
gameLoop();
