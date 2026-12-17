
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

const isMobile = window.matchMedia(
    "(hover: none) and (pointer: coarse)"
).matches;

if (isMobile) {
    canvas.width = 450;
    canvas.height = 600;
} else {
    canvas.width = 900;
    canvas.height = 450;
}


/* =================================
   3. GAME VARIABLES
================================= */

let score = 0;
let lives = 3;
let gameRunning = false;
let gamePaused = false;
let animationFrameId = null;

let isShooting = false;
let lastShotTime = 0;

const shootDelay = 200;

const stars = [];

for (let i = 0; i < 80; i++) {
    stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2 + 1,
        speed: Math.random() * 2 + 1
    });
}

const asteroids = [];

for (let i = 0; i < 8; i++) {
    asteroids.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 15 + 10,
        speed: Math.random() * 2 + 1,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.04
    });
}


/* =================================
   4. PLAYER SETTINGS
================================= */

const player = {
    x: canvas.width / 2 - 25,
    y: canvas.height - 100,
    width: 50,
    height: 50,
    speed: 5
};

const enemies = [
    {
        x: canvas.width * 0.2,
        y: 50,
        width: 40,
        height: 40,
        speed: 1.5,
        points: 10
    },
    {
        x: canvas.width * 0.5,
        y: 150,
        width: 40,
        height: 40,
        speed: 2,
        points: 20
    },
    {
        x: canvas.width * 0.8,
        y: 100,
        width: 40,
        height: 40,
        speed: 2.5,
        points: 30
    }
];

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

    if (key.startsWith("arrow") || event.code === "Space") {
        event.preventDefault();
    }

    // Desktop Spacebar Controls
    if (!isMobile && event.code === "Space") {

        // Start or restart game
        if (!gameRunning) {

            if (!event.repeat) {
                startGame();
            }

            return;
        }

        // Shoot during gameplay
        if (!gamePaused) {
            isShooting = true;
        }
    }

});

document.addEventListener("keyup", function(event) {

    const key = event.key.toLowerCase();

    keys[key] = false;

    if (event.code === "Space") {
        isShooting = false;
    }

});

/* =========================
   MOBILE TOUCH CONTROLS
========================= */

let isDragging = false;

function movePlayerTouch(event) {

    const rect = canvas.getBoundingClientRect();

    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    player.x = (event.clientX - rect.left) * scaleX
               - player.width / 2;

    player.y = (event.clientY - rect.top) * scaleY
               - player.height / 2;

    // Keep player inside canvas

    player.x = Math.max(
        0,
        Math.min(player.x, canvas.width - player.width)
    );

    player.y = Math.max(
        0,
        Math.min(player.y, canvas.height - player.height)
    );
}

canvas.addEventListener("pointerdown", function(event) {

    if (!isMobile || !gameRunning || gamePaused) return;

    isDragging = true;

    canvas.setPointerCapture(event.pointerId);

    movePlayerTouch(event);
});

canvas.addEventListener("pointermove", function(event) {

    if (!isDragging || !gameRunning || gamePaused) return;

    movePlayerTouch(event);
});

canvas.addEventListener("pointerup", function() {

    isDragging = false;
});

canvas.addEventListener("pointercancel", function() {

    isDragging = false;
});

/* =================================
   MOBILE JOYSTICK CONTROLS
================================= */

const joystickBase = document.getElementById("joystickBase");
const joystickKnob = document.getElementById("joystickKnob");

let isJoystickActive = false;

let joystickX = 0;
let joystickY = 0;
let joystickPointerId = null;


/* Update Joystick Position */

function updateJoystick(event) {

    const rect = joystickBase.getBoundingClientRect();

    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const maxDistance =
        (rect.width - joystickKnob.offsetWidth) / 2;

    let deltaX = event.clientX - centerX;
    let deltaY = event.clientY - centerY;

    const distance = Math.hypot(deltaX, deltaY);

    // Keep joystick knob inside the base

    if (distance > maxDistance) {

        deltaX = deltaX / distance * maxDistance;
        deltaY = deltaY / distance * maxDistance;
    }

    joystickX = deltaX / maxDistance;
    joystickY = deltaY / maxDistance;

    joystickKnob.style.transform =
        `translate(-50%, -50%) translate(${deltaX}px, ${deltaY}px)`;
}


/* Reset Joystick */

function resetJoystick() {

    isJoystickActive = false;
    joystickPointerId = null;

    joystickX = 0;
    joystickY = 0;

    joystickKnob.style.transform =
        "translate(-50%, -50%)";
}


/* Touch Start */

joystickBase.addEventListener("pointerdown", function(event) {

    if (!isMobile || !gameRunning || gamePaused) return;

    if (isJoystickActive) return;

    event.preventDefault();

    isDragging = false;
    isJoystickActive = true;
    joystickPointerId = event.pointerId;

    joystickBase.setPointerCapture(event.pointerId);

    updateJoystick(event);
});


/* Touch Movement */

joystickBase.addEventListener("pointermove", function(event) {

    if (!isJoystickActive || !gameRunning || gamePaused) return;

    if (event.pointerId !== joystickPointerId) return;

    updateJoystick(event);
});


/* Touch Release */

function releaseJoystick(event) {

    if (event.pointerId !== joystickPointerId) return;

    resetJoystick();
}

joystickBase.addEventListener("pointerup", releaseJoystick);

joystickBase.addEventListener("pointercancel", releaseJoystick);

joystickBase.addEventListener("lostpointercapture", releaseJoystick);

/* =================================
   MOBILE SHOOT BUTTON
================================= */

const shootBtn = document.getElementById("shootBtn");

    shootBtn.addEventListener("pointerdown", function(event) {

        event.preventDefault();

        if (!gameRunning || gamePaused) return;

        shootBtn.setPointerCapture(event.pointerId);

        isShooting = true;
    });

    shootBtn.addEventListener("pointerup", function() {

        isShooting = false;
    });

    shootBtn.addEventListener("pointercancel", function() {

        isShooting = false;
    });

    shootBtn.addEventListener("lostpointercapture", function() {

        isShooting = false;
    });

/* =================================
   6. PLAYER MOVEMENT
================================= */

function movePlayer() {

    /* Mobile Movement */

    if (isMobile) {

        if (!isDragging && isJoystickActive) {

            player.x += joystickX * player.speed;
            player.y += joystickY * player.speed;

        }

    } else {

        /* Desktop Keyboard Movement */

        if (keys["w"] || keys["arrowup"]) {
            player.y -= player.speed;
        }

        if (keys["s"] || keys["arrowdown"]) {
            player.y += player.speed;
        }

        if (keys["a"] || keys["arrowleft"]) {
            player.x -= player.speed;
        }

        if (keys["d"] || keys["arrowright"]) {
            player.x += player.speed;
        }
    }

    /* Keep Spaceship Inside Canvas */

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
    enemies.forEach(function(enemy){
        enemy.y += enemy.speed;

        // reset enemy bila sampai bawah
        if (enemy.y > canvas.height) {
            enemy.y = -enemy.height;
            enemy.x = Math.random() * (canvas.width - enemy.width);
        }
    });
}

function moveStars() {
    stars.forEach(function(star) {
        star.y += star.speed;

        if (star.y > canvas.height) {
            star.y = 0;
            star.x = Math.random() * canvas.width;
        }
    });
}

function moveAsteroids() {
    asteroids.forEach(function(asteroid) {
        asteroid.y += asteroid.speed;
        asteroid.rotation += asteroid.rotationSpeed;

        if (asteroid.y > canvas.height + asteroid.size) {
            asteroid.y = -asteroid.size;
            asteroid.x = Math.random() * canvas.width;
        }
    });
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

function handleShooting() {

    if (!isShooting || !gameRunning) return;

    const currentTime = performance.now();

    if (currentTime - lastShotTime >= shootDelay) {

        shootBullet();

        lastShotTime = currentTime;
    }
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

        for (let j = enemies.length - 1; j >= 0; j--) {
            const enemy = enemies[j];

            const hit =
                bullet.x < enemy.x + enemy.width &&
                bullet.x + bullet.width > enemy.x &&
                bullet.y < enemy.y + enemy.height &&
                bullet.y + bullet.height > enemy.y;

            if (hit) {
                
                // Remove bullet
                bullets.splice(i, 1);

                // Add score
                score += enemy.points;
                scoreDisplay.textContent = score;

                // Reset enemy position
                enemy.y = -enemy.height;
                enemy.x = Math.random() * (canvas.width - enemy.width);

                break;
            }
        }
    }
}

function checkPlayerCollision() {
    enemies.forEach(function(enemy) {
        const hit =
            player.x < enemy.x + enemy.width &&
            player.x + player.width > enemy.x &&
            player.y < enemy.y + enemy.height &&
            player.y + player.height > enemy.y;

        if (hit) {
            lives--;
            livesDisplay.textContent = lives;

            enemy.y = -enemy.height;
            enemy.x = Math.random() * (canvas.width - enemy.width);

            if (lives <= 0) {
                endGame();
            }
        }
    });
}


function endGame() {

    gameRunning = false;
    gamePaused = false;

    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;

    resetControls();

    gameOverlay.style.display = "flex";

    gameOverlay.querySelector("h2").textContent =
        "GAME OVER!";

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
    enemies.forEach(function(enemy) {
        ctx.save();

        // Different colors based on speed
        if (enemy.speed === 1.5) {
            ctx.fillStyle = "#0073ff";
        } else if (enemy.speed === 2) {
            ctx.fillStyle = "#FACC15";
        } else {
            ctx.fillStyle = "#ff7700";
        }

        ctx.shadowColor = ctx.fillStyle;
        ctx.shadowBlur = 15;

        // Enemy spaceship body
        ctx.beginPath();
        ctx.moveTo(enemy.x + 20, enemy.y + 40);
        ctx.lineTo(enemy.x, enemy.y);
        ctx.lineTo(enemy.x + 40, enemy.y);
        ctx.closePath();

        ctx.fill();
        ctx.restore();
    });
}

function drawStars() {
    ctx.save();

    ctx.fillStyle = "#FACC15";
    ctx.shadowColor = "#FACC15";
    ctx.shadowBlur = 5;

    stars.forEach(function(star) {
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
    });

    ctx.restore();
}

function drawAsteroids() {
    asteroids.forEach(function(asteroid) {
        ctx.save();

        ctx.translate(asteroid.x, asteroid.y);
        ctx.rotate(asteroid.rotation);

        // Asteroid body
        ctx.fillStyle = "#77717F";
        ctx.strokeStyle = "#B8AFC2";
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(-asteroid.size, -asteroid.size * 0.5);
        ctx.lineTo(-asteroid.size * 0.3, -asteroid.size);
        ctx.lineTo(asteroid.size * 0.7, -asteroid.size * 0.8);
        ctx.lineTo(asteroid.size, 0);
        ctx.lineTo(asteroid.size * 0.5, asteroid.size);
        ctx.lineTo(-asteroid.size * 0.6, asteroid.size * 0.8);
        ctx.closePath();

        ctx.fill();
        ctx.stroke();

        // Asteroid crater
        ctx.fillStyle = "#514B59";
        ctx.beginPath();
        ctx.arc(
            asteroid.size * 0.3,
            -asteroid.size * 0.2,
            asteroid.size * 0.2,
            0,
            Math.PI * 2
        );
        ctx.fill();

        ctx.restore();
    });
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

    
    //draw asteroid and stars
    drawStars();
    drawAsteroids();

    // draw spaceship
    drawPlayer();
    drawEnemy();

    //draw bullet
    drawBullets();
}

/* =================================
   AUTO PAUSE & RESUME SYSTEM
================================= */

function resetControls() {

    isShooting = false;

    // Reset Touch Controls
    isDragging = false;

    // Reset Joystick Controls
    resetJoystick();

    // Reset Desktop Controls
    Object.keys(keys).forEach(function(key) {
        keys[key] = false;
    });
}

function pauseGame() {

    if (!gameRunning || gamePaused) return;

    gamePaused = true;

    resetControls();

    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
}

function resumeGame() {

    if (!gameRunning || !gamePaused) return;

    gamePaused = false;

    resetControls();

    lastShotTime = performance.now();

    animationFrameId = requestAnimationFrame(gameLoop);
}

function checkPauseState() {

    const isLandscape = window.matchMedia(
        "(orientation: landscape)"
    ).matches;

    if (document.hidden || (isMobile && isLandscape)) {

        pauseGame();

    } else {

        resumeGame();
    }
}

// Detect orientation changes
window.matchMedia(
    "(orientation: landscape)"
).addEventListener("change", checkPauseState);

// Detect browser tab changes
document.addEventListener(
    "visibilitychange",
    checkPauseState
);


/* =================================
   9. GAME LOOP
================================= */

function gameLoop() {

    if (!gameRunning || gamePaused) return;

    moveStars();
    moveAsteroids();

    movePlayer();
    moveEnemy();

    handleShooting();
    moveBullets();

    checkCollision();
    checkPlayerCollision();

    drawGame();

    if (gameRunning && !gamePaused) {

        animationFrameId = requestAnimationFrame(gameLoop);
    }
}


/* =================================
   10. START GAME LOOP
================================= */

function startGame() {

    score = 0;
    lives = 3;

    scoreDisplay.textContent = score;
    livesDisplay.textContent = lives;

    player.x = canvas.width / 2 - player.width / 2;
    player.y = canvas.height - 100;

    enemies[0].x = canvas.width * 0.2;
    enemies[0].y = 50;

    enemies[1].x = canvas.width * 0.5;
    enemies[1].y = 150;

    enemies[2].x = canvas.width * 0.8;
    enemies[2].y = 100;

    bullets.length = 0;

    isShooting = false;
    lastShotTime = 0;
    isDragging = false;

    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;

    gameRunning = true;
    gamePaused = false;

    resetControls();

    gameOverlay.style.display = "none";

    checkPauseState();

    if (!gamePaused) {
        gameLoop();
    }
}

// Start or restart using button
startBtn.addEventListener("click", startGame);

drawGame();



