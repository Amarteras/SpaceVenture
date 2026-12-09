
/* =================================
   SPACE VENTURE
   JavaScript Game System
================================= */


/* =================================
   1. GAME ELEMENTS
================================= */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreDisplay = document.getElementById("score");
const livesDisplay = document.getElementById("lives");

const gameOverlay = document.getElementById("gameOverlay");
const startBtn = document.getElementById("startBtn");


/* =================================
   2. CANVAS SETTINGS
================================= */

canvas.width = 900;
canvas.height = 450;


/* =================================
   3. GAME VARIABLES
================================= */

let score = 0;
let lives = 3;
let gameRunning = false;


/* =================================
   4. PLAYER SETTINGS
================================= */

const player = {
    x: 425,
    y: 350,
    width: 50,
    height: 50,
    speed: 5
};

const enemy = {
    x: 200,
    y: 50,
    width: 40,
    height: 40,
    speed: 2
};

const bullets = [];

const bulletSettings = {
    width: 5,
    height: 15,
    speed: 7,
    color: "#ff2200"
};


/* =================================
   5. KEYBOARD CONTROLS
================================= */

const keys = {};

document.addEventListener("keydown", function(event) {

    const key = event.key.toLowerCase();

    keys[key] = true;

    // prevent arrow keys from scrolling the page
    if (key.startsWith("arrow") || key === " ") {
        event.preventDefault();
    }

    //spacebar as bullet triger
    if (key === " " && gameRunning) {
    shootBullet();
}

});

document.addEventListener("keyup", function(event) {

    const key = event.key.toLowerCase();

    keys[key] = false;

});


/* =================================
   6. PLAYER MOVEMENT
================================= */

function movePlayer() {

    // Move Up
    if (keys["w"] || keys["arrowup"]) {
        player.y -= player.speed;
    }

    // Move Down
    if (keys["s"] || keys["arrowdown"]) {
        player.y += player.speed;
    }

    // Move Left
    if (keys["a"] || keys["arrowleft"]) {
        player.x -= player.speed;
    }

    // Move Right
    if (keys["d"] || keys["arrowright"]) {
        player.x += player.speed;
    }

    // Keep spaceship inside canvas

    player.x = Math.max(
        0,
        Math.min(canvas.width - player.width, player.x)
    );

    player.y = Math.max(
        0,
        Math.min(canvas.height - player.height, player.y)
    );

}

function moveEnemy() {
    enemy.y += enemy.speed;

    // Reset enemy bila sampai bawah
    if (enemy.y > canvas.height) {
        enemy.y = -enemy.height;
        enemy.x = Math.random() * (canvas.width - enemy.width);
    }
}

function shootBullet() {
    bullets.push({
        x: player.x + player.width / 2 - bulletSettings.width / 2,
        y: player.y,
        width: bulletSettings.width,
        height: bulletSettings.height,
        speed: bulletSettings.speed
    });
}

function moveBullets() {
    for (let i = bullets.length - 1; i >= 0; i--) {
        bullets[i].y -= bullets[i].speed;

        // remove bullet when it leaves the screen
        if (bullets[i].y + bullets[i].height < 0) {
            bullets.splice(i, 1);
        }
    }
}

function checkCollision() {
    for (let i = bullets.length - 1; i >= 0; i--) {
        const bullet = bullets[i];

        const hit =
            bullet.x < enemy.x + enemy.width &&
            bullet.x + bullet.width > enemy.x &&
            bullet.y < enemy.y + enemy.height &&
            bullet.y + bullet.height > enemy.y;

        if (hit) {
            // Remove bullet
            bullets.splice(i, 1);

            // Add score
            score += 10;
            scoreDisplay.textContent = score;

            // Reset enemy position
            enemy.y = -enemy.height;
            enemy.x = Math.random() * (canvas.width - enemy.width);
        }
    }
}

function checkPlayerCollision() {
    const hit =
        player.x < enemy.x + enemy.width &&
        player.x + player.width > enemy.x &&
        player.y < enemy.y + enemy.height &&
        player.y + player.height > enemy.y;

    if (hit) {
        lives--;
        livesDisplay.textContent = lives;

        // Reset enemy position
        enemy.y = -enemy.height;
        enemy.x = Math.random() * (canvas.width - enemy.width);

        if (lives <= 0) {
            endGame();
        }
    }
}

function endGame() {
    gameRunning = false;

    gameOverlay.style.display = "flex";

    gameOverlay.querySelector("h2").textContent = "GAME OVER!";
    gameOverlay.querySelector("p").textContent =
        "Your final score: " + score;

    startBtn.textContent = "PLAY AGAIN";
}


/* =================================
   7. DRAW SPACESHIP
================================= */

function drawPlayer() {

    ctx.save();

    // Set spaceship center position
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

function drawEnemy() {
    ctx.save();

    ctx.fillStyle = "#FACC15";
    ctx.shadowColor = "#FACC15";
    ctx.shadowBlur = 15;

    // Enemy spaceship body
    ctx.beginPath();
    ctx.moveTo(enemy.x + 20, enemy.y + 40);
    ctx.lineTo(enemy.x, enemy.y);
    ctx.lineTo(enemy.x + 40, enemy.y);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
}

function drawBullets() {
    ctx.save();

    ctx.fillStyle = bulletSettings.color;
    ctx.shadowColor = bulletSettings.color;
    ctx.shadowBlur = 15;

    bullets.forEach(function(bullet) {
        ctx.fillRect(
            bullet.x,
            bullet.y,
            bullet.width,
            bullet.height
        );
    });

    ctx.restore();
}


/* =================================
   8. DRAW GAME
================================= */

function drawGame() {

    // clear previous frame
    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    // draw spaceship
    drawPlayer();
    drawEnemy();

    //draw bullet
    drawBullets();

}


/* =================================
   9. GAME LOOP
================================= */

function gameLoop() {
    if (!gameRunning) return;

    movePlayer();
    moveEnemy();
    moveBullets();

    checkCollision();
    checkPlayerCollision();

    drawGame();

    if (gameRunning) {
        requestAnimationFrame(gameLoop);
    }
}


/* =================================
   10. START GAME LOOP
================================= */

startBtn.addEventListener("click", function () {
    score = 0;
    lives = 3;

    scoreDisplay.textContent = score;
    livesDisplay.textContent = lives;

    player.x = 425;
    player.y = 350;

    enemy.x = 200;
    enemy.y = 50;

    bullets.length = 0;

    gameRunning = true;

    gameOverlay.style.display = "none";

    gameLoop();
});

drawGame();
