
/* =========================
   GAME ELEMENTS
========================= */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreDisplay = document.getElementById("score");
const livesDisplay = document.getElementById("lives");

const gameOverlay = document.getElementById("gameOverlay");
const startBtn = document.getElementById("startBtn");

/* =========================
   CANVAS SETTINGS
========================= */

canvas.width = 900;
canvas.height = 450;

/* =========================
   GAME VARIABLES
========================= */

let score = 0;
let lives = 3;
let gameRunning = false;

/* =========================
   PLAYER SETTINGS
========================= */

const player = {
    x: 425,
    y: 350,
    width: 50,
    height: 50,
    speed: 5
};


/* =========================
   DRAW SPACESHIP
========================= */

function drawPlayer() {

    ctx.save();

    ctx.translate(
        player.x + player.width / 2,
        player.y + player.height / 2
    );

    // Spaceship body
    ctx.beginPath();

    ctx.moveTo(0, -25);
    ctx.lineTo(20, 20);
    ctx.lineTo(0, 12);
    ctx.lineTo(-20, 20);

    ctx.closePath();

    ctx.fillStyle = "#a855f7";
    ctx.shadowColor = "#a855f7";
    ctx.shadowBlur = 20;

    ctx.fill();

    // Spaceship cockpit
    ctx.beginPath();

    ctx.arc(0, 0, 6, 0, Math.PI * 2);

    ctx.fillStyle = "#facc15";
    ctx.shadowColor = "#facc15";
    ctx.shadowBlur = 15;

    ctx.fill();

    ctx.restore();
}

/* =========================
   DRAW GAME
========================= */

function drawGame() {

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    drawPlayer();
}

// Initial display
drawGame();

