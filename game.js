
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const playerScoreDisplay = document.getElementById("player-score");
const computerScoreDisplay = document.getElementById("computer-score");
const startButton = document.getElementById("startButton");
const startScreen = document.getElementById("startScreen");
const gameScreen = document.getElementById("gameScreen");
const menuPlayButton = document.getElementById("menuPlayButton");
const player = {
    x: 160,
    y: 565,
    width: 80,
    height: 12,
    speed: 7
};

const computer = {
    x: 160,
    y: 23,
    width: 80,
    height: 12,
    speed: 4
};

const ball = {
    x: 200,
    y: 300,
    radius: 8,
    speedX: 3,
    speedY: 4
};

let playerScore = 0;
let computerScore = 0;
let gameRunning = false;
let animationId = null;

// Easter egg settings
let lastPlayerHit = 0;
let easterEggUsed = false;
let fireworks = [];
let celebrationTimer = 0;

function drawTable() {
    ctx.fillStyle = "#167c65";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Centre line
    ctx.setLineDash([10, 10]);
    ctx.strokeStyle = "rgba(255,255,255,0.5)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, canvas.height / 2);
    ctx.lineTo(canvas.width, canvas.height / 2);
    ctx.stroke();
    ctx.setLineDash([]);
}

function drawPaddle(paddle, color) {
    ctx.fillStyle = color;
    ctx.fillRect(
        paddle.x,
        paddle.y,
        paddle.width,
        paddle.height
    );
}

function drawBall() {
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fillStyle = "white";
    ctx.fill();
}

function createFireworks() {
    const colors = ["#ffeb3b", "#ff4081", "#00e5a8", "#ffffff"];

    for (let i = 0; i < 60; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 4 + 1;

        fireworks.push({
            x: canvas.width / 2,
            y: canvas.height / 2,
            speedX: Math.cos(angle) * speed,
            speedY: Math.sin(angle) * speed,
            life: 60,
            color: colors[Math.floor(Math.random() * colors.length)]
        });
    }
}

function updateFireworks() {
    for (let i = fireworks.length - 1; i >= 0; i--) {
        const particle = fireworks[i];

        particle.x += particle.speedX;
        particle.y += particle.speedY;
        particle.life--;

        ctx.globalAlpha = Math.max(0, particle.life / 60);
        ctx.fillStyle = particle.color;

        ctx.beginPath();
        ctx.arc(particle.x, particle.y, 3, 0, Math.PI * 2);
        ctx.fill();

        if (particle.life <= 0) {
            fireworks.splice(i, 1);
        }
    }

    ctx.globalAlpha = 1;
}

function draw() {
    drawTable();
    drawPaddle(player, "#00e5a8");
    drawPaddle(computer, "#ffffff");
    drawBall();
}

function resetBall(direction) {
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.speedX = (Math.random() > 0.5 ? 1 : -1) * 3;
    ball.speedY = direction * 4;
}

function updateComputer() {
    const target = ball.x - computer.width / 2;

    if (computer.x < target) {
        computer.x += computer.speed;
    } else if (computer.x > target) {
        computer.x -= computer.speed;
    }

    computer.x = Math.max(
        0,
        Math.min(canvas.width - computer.width, computer.x)
    );
}

function checkCollision() {
    // Left and right walls
    if (
        ball.x - ball.radius <= 0 ||
        ball.x + ball.radius >= canvas.width
    ) {
        ball.speedX *= -1;
    }

    // Player paddle
if (
    ball.speedY > 0 &&
    ball.y + ball.radius >= player.y &&
    ball.y - ball.radius <= player.y + player.height &&
    ball.x >= player.x &&
    ball.x <= player.x + player.width
) {
    ball.speedY = -Math.abs(ball.speedY);
    ball.speedX += (ball.x - (player.x + player.width / 2)) * 0.08;

    // Check for the Easter egg
    const now = Date.now();

    if (
        !easterEggUsed &&
        lastPlayerHit !== 0 &&
        now - lastPlayerHit < 5000
    ) {
        easterEggUsed = true;
        celebrationTimer = 120;
        createFireworks();
    }

    lastPlayerHit = now;
}

    // Computer paddle
    if (
        ball.speedY < 0 &&
        ball.y - ball.radius <= computer.y + computer.height &&
        ball.y + ball.radius >= computer.y &&
        ball.x >= computer.x &&
        ball.x <= computer.x + computer.width
    ) {
        ball.speedY = Math.abs(ball.speedY);
    }
}

function update() {
    if (!gameRunning) return;

    ball.x += ball.speedX;
    ball.y += ball.speedY;

    updateComputer();
    checkCollision();

    // Player misses: computer gets a point
    if (ball.y - ball.radius > canvas.height) {
    computerScore++;
    computerScoreDisplay.textContent = computerScore;
    resetBall(1);
}

// Computer misses: player gets a point
    if (ball.y + ball.radius < 0) {
    playerScore++;
    playerScoreDisplay.textContent = playerScore;
    resetBall(-1);
}

    // Check winner
    if (playerScore >= 5 || computerScore >= 5) {
        gameRunning = false;
        startButton.textContent = "PLAY AGAIN";
        draw();
        ctx.fillStyle = "white";
        ctx.font = "bold 30px Arial";
        ctx.textAlign = "center";
        ctx.fillText(
            playerScore >= 5 ? "YOU WIN!" : "COMPUTER WINS!",
            canvas.width / 2,
            canvas.height / 2
        );
        return;
    }

draw();

// Animate fireworks
if (fireworks.length > 0) {
    updateFireworks();
}

// Display celebration message
if (celebrationTimer > 0) {
    ctx.fillStyle = "#ffeb3b";
    ctx.font = "bold 25px Arial";
    ctx.textAlign = "center";
    ctx.fillText(
        "INCREDIBLE RALLY!",
        canvas.width / 2,
        canvas.height / 2
    );

    celebrationTimer--;
}

animationId = requestAnimationFrame(update);
}

function startGame() {
    if (animationId !== null) {
        cancelAnimationFrame(animationId);
    }

    playerScore = 0;
    computerScore = 0;
lastPlayerHit = 0;
easterEggUsed = false;
fireworks = [];
celebrationTimer = 0;
    playerScoreDisplay.textContent = "0";
    computerScoreDisplay.textContent = "0";

    player.x = canvas.width / 2 - player.width / 2;
    computer.x = canvas.width / 2 - computer.width / 2;

    resetBall(1);

    gameRunning = true;
    startButton.textContent = "RESTART";

    update();
}

// Mouse controls the player's paddle
canvas.addEventListener("mousemove", (event) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;

    const mouseX = (event.clientX - rect.left) * scaleX;

    player.x = mouseX - player.width / 2;
    player.x = Math.max(
        0,
        Math.min(canvas.width - player.width, player.x)
    );
});

startButton.addEventListener("click", startGame);

menuPlayButton.addEventListener("click", () => {
    startScreen.hidden = true;
    gameScreen.hidden = false;
    startGame();
});

// Draw the table before the game starts
draw();