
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
   CANVAS TEST
========================= */

gameOverlay.style.display = "none";

ctx.fillStyle = "#9333ea";

ctx.fillRect(
    player.x,
    player.y,
    player.width,
    player.height
);
