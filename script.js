/* space venture - game system */


/* 1. game elements */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreDisplay = document.getElementById("score");
const highScoreDisplay = document.getElementById("highScore");
const livesDisplay = document.getElementById("lives");

const levelDisplay = document.getElementById("level");
const levelUpMessage = document.getElementById("levelUpMessage");

const gameOverlay = document.getElementById("gameOverlay");
const startBtn = document.getElementById("startBtn");


/* 2. canvas settings */

// detect user guna mobile atau desktop

const isMobile = window.matchMedia(
    "(hover: none) and (pointer: coarse)"
).matches;


// canvas size ikut device

if (isMobile) {

    canvas.width = 450;
    canvas.height = 600;

} else {

    canvas.width = 900;
    canvas.height = 450;

}


/* 3. game variables */

let score = 0;
let lives = 3;

let gameRunning = false;
let gamePaused = false;

let animationFrameId = null;

let isShooting = false;
let lastShotTime = 0;

const shootDelay = 200;

/* difficulty settings */

let level = 1;
let speedMultiplier = 1;

const pointsPerLevel = 1000;
const maxLevel = 10;
const speedIncrease = 0.25;
// speed ikut jenis device
const deviceSpeedMultiplier = isMobile ? 1 : 0.7;

let levelUpTimeout = null;


/* high score variables */

let highScore = 0;
let isNewHighScore = false;


// ambik rekod lama dari browser

try {

    highScore = Number(
        localStorage.getItem("spaceVentureHighScore")
    ) || 0;

} catch (error) {

    console.warn("Unable to load high score:", error);

}

highScoreDisplay.textContent = highScore;


/* background stars */

const stars = [];

for (let i = 0; i < 80; i++) {

    stars.push({

        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,

        size: Math.random() * 2 + 1,
        speed: Math.random() * 2 + 1

    });

}


/* background asteroids */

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


/* 4. player settings */

const player = {

    x: canvas.width / 2 - 25,
    y: canvas.height - 100,

    width: 50,
    height: 50,

    speed: 5

};


/* enemy settings */

// setiap enemy ada speed dan points berbeza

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


/* bullet settings */

const bullets = [];

const bulletSettings = {

    width: 5,
    height: 15,

    speed: 7,

    color: "#ff2200"

};


/* 5. keyboard control */

const keys = {};

document.addEventListener("keydown", function(event) {

    const key = event.key.toLowerCase();

    keys[key] = true;


    // elak page scroll bila tekan arrow atau space

    if (key.startsWith("arrow") || event.code === "Space") {

        event.preventDefault();

    }


    // spacebar untuk desktop

    if (!isMobile && event.code === "Space") {


        // start atau restart game

        if (!gameRunning) {

            // elak auto restart kalau space masih ditekan

            if (!event.repeat) {

                startGame();

            }

            return;

        }


        // shoot masa game tengah running

        if (!gamePaused) {

            isShooting = true;

        }

    }

});


document.addEventListener("keyup", function(event) {

    const key = event.key.toLowerCase();

    keys[key] = false;


    // stop shoot bila lepas spacebar

    if (event.code === "Space") {

        isShooting = false;

    }

});


/* 6. mobile drag control */

let isDragging = false;


function movePlayerTouch(event) {

    const rect = canvas.getBoundingClientRect();

    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;


    // ikut position jari user

    player.x = (event.clientX - rect.left) * scaleX
               - player.width / 2;

    player.y = (event.clientY - rect.top) * scaleY
               - player.height / 2;


    // jangan bagi spaceship keluar canvas

    player.x = Math.max(
        0,
        Math.min(player.x, canvas.width - player.width)
    );

    player.y = Math.max(
        0,
        Math.min(player.y, canvas.height - player.height)
    );

}


// mula drag

canvas.addEventListener("pointerdown", function(event) {

    if (!isMobile || !gameRunning || gamePaused) return;

    isDragging = true;

    canvas.setPointerCapture(event.pointerId);

    movePlayerTouch(event);

});


// gerakkan spaceship masa drag

canvas.addEventListener("pointermove", function(event) {

    if (!isDragging || !gameRunning || gamePaused) return;

    movePlayerTouch(event);

});


// stop drag bila lepas jari

canvas.addEventListener("pointerup", function() {

    isDragging = false;

});


canvas.addEventListener("pointercancel", function() {

    isDragging = false;

});


/* 7. mobile joystick control */

const joystickBase = document.getElementById("joystickBase");
const joystickKnob = document.getElementById("joystickKnob");

let isJoystickActive = false;

let joystickX = 0;
let joystickY = 0;

let joystickPointerId = null;


// update position joystick

function updateJoystick(event) {

    const rect = joystickBase.getBoundingClientRect();

    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const maxDistance =
        (rect.width - joystickKnob.offsetWidth) / 2;


    let deltaX = event.clientX - centerX;
    let deltaY = event.clientY - centerY;

    const distance = Math.hypot(deltaX, deltaY);


    // jangan bagi knob keluar dari base

    if (distance > maxDistance) {

        deltaX = deltaX / distance * maxDistance;
        deltaY = deltaY / distance * maxDistance;

    }


    // kira direction joystick

    joystickX = deltaX / maxDistance;
    joystickY = deltaY / maxDistance;


    // gerakkan knob ikut jari

    joystickKnob.style.transform =
        `translate(-50%, -50%) translate(${deltaX}px, ${deltaY}px)`;

}


// reset joystick balik ke tengah

function resetJoystick() {

    isJoystickActive = false;
    joystickPointerId = null;

    joystickX = 0;
    joystickY = 0;

    joystickKnob.style.transform =
        "translate(-50%, -50%)";

}


// bila user tekan joystick

joystickBase.addEventListener("pointerdown", function(event) {

    if (!isMobile || !gameRunning || gamePaused) return;

    if (isJoystickActive) return;

    event.preventDefault();


    // stop drag kalau user tukar ke joystick

    isDragging = false;

    isJoystickActive = true;

    joystickPointerId = event.pointerId;

    joystickBase.setPointerCapture(event.pointerId);

    updateJoystick(event);

});


// bila user gerakkan joystick

joystickBase.addEventListener("pointermove", function(event) {

    if (!isJoystickActive || !gameRunning || gamePaused) return;

    if (event.pointerId !== joystickPointerId) return;

    updateJoystick(event);

});


// bila user lepas joystick

function releaseJoystick(event) {

    if (event.pointerId !== joystickPointerId) return;

    resetJoystick();

}


joystickBase.addEventListener("pointerup", releaseJoystick);

joystickBase.addEventListener("pointercancel", releaseJoystick);

joystickBase.addEventListener("lostpointercapture", releaseJoystick);


/* 8. mobile shoot button */

const shootBtn = document.getElementById("shootBtn");


// hold button untuk shoot

shootBtn.addEventListener("pointerdown", function(event) {

    event.preventDefault();

    if (!gameRunning || gamePaused) return;

    shootBtn.setPointerCapture(event.pointerId);

    isShooting = true;

});


// stop shoot bila lepas button

shootBtn.addEventListener("pointerup", function() {

    isShooting = false;

});


shootBtn.addEventListener("pointercancel", function() {

    isShooting = false;

});


shootBtn.addEventListener("lostpointercapture", function() {

    isShooting = false;

});


/* 9. player movement */

function movePlayer() {

    // movement untuk mobile

    if (isMobile) {

        if (!isDragging && isJoystickActive) {

            player.x += joystickX * player.speed;
            player.y += joystickY * player.speed;

        }

    } else {


        // movement untuk desktop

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


    // jangan bagi spaceship keluar canvas

    player.x = Math.max(
        0,
        Math.min(canvas.width - player.width, player.x)
    );

    player.y = Math.max(
        0,
        Math.min(canvas.height - player.height, player.y)
    );

}


/* 10. enemy movement */

/* 10. enemy movement */

function moveEnemy() {

    enemies.forEach(function(enemy) {

        // enemy makin laju bila level naik
        // adjust speed ikut level dan device
        enemy.y += enemy.speed * speedMultiplier * deviceSpeedMultiplier;


        // respawn enemy bila sampai bawah
        if (enemy.y > canvas.height) {

            enemy.y = -enemy.height;

            enemy.x = Math.random() *
                (canvas.width - enemy.width);

        }

    });

}


/* 11. background movement */

// gerakkan stars ke bawah

function moveStars() {

    stars.forEach(function(star) {

        star.y += star.speed;


        // reset star bila keluar screen

        if (star.y > canvas.height) {

            star.y = 0;
            star.x = Math.random() * canvas.width;

        }

    });

}


// gerakkan dan rotate asteroid

function moveAsteroids() {

    asteroids.forEach(function(asteroid) {

        asteroid.y += asteroid.speed;

        asteroid.rotation += asteroid.rotationSpeed;


        // reset asteroid bila keluar screen

        if (asteroid.y > canvas.height + asteroid.size) {

            asteroid.y = -asteroid.size;

            asteroid.x = Math.random() * canvas.width;

        }

    });

}


/* 12. shooting system */

// create bullet dari spaceship

function shootBullet() {

    bullets.push({

        x: player.x + player.width / 2
           - bulletSettings.width / 2,

        y: player.y,

        width: bulletSettings.width,
        height: bulletSettings.height,

        speed: bulletSettings.speed

    });

}


// control delay antara setiap shot

function handleShooting() {

    if (!isShooting || !gameRunning) return;

    const currentTime = performance.now();

    if (currentTime - lastShotTime >= shootDelay) {

        shootBullet();

        lastShotTime = currentTime;

    }

}


// gerakkan bullet ke atas

function moveBullets() {

    for (let i = bullets.length - 1; i >= 0; i--) {

        bullets[i].y -= bullets[i].speed;


        // buang bullet bila keluar screen

        if (bullets[i].y + bullets[i].height < 0) {

            bullets.splice(i, 1);

        }

    }

}

/* difficulty system */

function updateDifficulty() {

    // kira level berdasarkan score

    const newLevel = Math.min(
        maxLevel,
        Math.floor(score / pointsPerLevel) + 1
    );


    // update kalau player naik level

    if (newLevel > level) {

        level = newLevel;

        speedMultiplier = 1 + (level - 1) * speedIncrease;

        // check difficulty dalam console
        console.log("Level:", level);
        console.log("Speed multiplier:", speedMultiplier);
        console.log("Device:", isMobile ? "Mobile" : "Desktop");

        enemies.forEach(function(enemy) {

            console.log(
                "Enemy speed:",
                enemy.speed * speedMultiplier
            );

        });

        levelDisplay.textContent = level;


        // show notification
        levelUpMessage.textContent = "LEVEL " + level + "!";

        levelUpMessage.style.display = "block";


        // clear timer lama

        clearTimeout(levelUpTimeout);


        // hide notification selepas 1.5 saat

        levelUpTimeout = setTimeout(function() {

            levelUpMessage.style.display = "none";

        }, 1500);

    }

}

/* 13. high score system */

function updateHighScore() {

    // update kalau score lagi tinggi dari rekod lama

    if (score > highScore) {

        highScore = score;

        isNewHighScore = true;

        highScoreDisplay.textContent = highScore;


        // save rekod baru dalam browser

        try {

            localStorage.setItem(

                "spaceVentureHighScore",

                highScore.toString()

            );

        } catch (error) {

            console.warn("Unable to save high score:", error);

        }

    }

}


/* 14. collision system */

// check bullet kena enemy

function checkCollision() {

    for (let i = bullets.length - 1; i >= 0; i--) {

        const bullet = bullets[i];

        for (let j = enemies.length - 1; j >= 0; j--) {

            const enemy = enemies[j];


            // check kalau bullet overlap dengan enemy

            const hit =

                bullet.x < enemy.x + enemy.width &&

                bullet.x + bullet.width > enemy.x &&

                bullet.y < enemy.y + enemy.height &&

                bullet.y + bullet.height > enemy.y;


            if (hit) {

                // remove bullet

                bullets.splice(i, 1);


                // tambah score
                score += enemy.points;

                scoreDisplay.textContent = score;


                // check kalau pecah high score
                updateHighScore();

                // check kalau player naik level
                updateDifficulty();

                // respawn enemy
                enemy.y = -enemy.height;

                enemy.x = Math.random() *
                    (canvas.width - enemy.width);

                break;

            }

        }

    }

}


// check spaceship langgar enemy

function checkPlayerCollision() {

    enemies.forEach(function(enemy) {

        if (!gameRunning) return;

        const hit =

            player.x < enemy.x + enemy.width &&

            player.x + player.width > enemy.x &&

            player.y < enemy.y + enemy.height &&

            player.y + player.height > enemy.y;


        if (hit) {

            // tolak satu life

            lives--;

            livesDisplay.textContent = lives;


            // reset enemy position

            enemy.y = -enemy.height;

            enemy.x = Math.random() *
                (canvas.width - enemy.width);


            // game over kalau lives habis

            if (lives <= 0) {

                endGame();

            }

        }

    });

}


/* 15. game over system */

function endGame() {

    gameRunning = false;
    gamePaused = false;


    // stop game loop

    cancelAnimationFrame(animationFrameId);

    animationFrameId = null;

    resetControls();

    // hide level notification bila game over
    clearTimeout(levelUpTimeout);

    levelUpMessage.style.display = "none";

    // show game over screen
    gameOverlay.style.display = "flex";


    // tukar title kalau pecah rekod
    if (isNewHighScore) {

        gameOverlay.querySelector("h2").textContent =
            "NEW HIGH SCORE!";

    } else {

        gameOverlay.querySelector("h2").textContent =
            "GAME OVER!";

    }


    // display final score

    gameOverlay.querySelector("p").textContent =
        "Your final score: " + score;


    // restart button

    startBtn.textContent = "PLAY AGAIN";

}


/* 16. draw player */

function drawPlayer() {

    ctx.save();


    // set center position spaceship

    ctx.translate(

        player.x + player.width / 2,

        player.y + player.height / 2

    );


    // spaceship body

    ctx.beginPath();

    ctx.moveTo(0, -25);
    ctx.lineTo(20, 20);
    ctx.lineTo(0, 12);
    ctx.lineTo(-20, 20);

    ctx.closePath();


    // warna dan glow spaceship

    ctx.fillStyle = "#a855f7";

    ctx.shadowColor = "#a855f7";
    ctx.shadowBlur = 20;

    ctx.fill();


    // spaceship cockpit

    ctx.beginPath();

    ctx.arc(0, 0, 6, 0, Math.PI * 2);

    ctx.fillStyle = "#facc15";

    ctx.shadowColor = "#facc15";
    ctx.shadowBlur = 15;

    ctx.fill();

    ctx.restore();

}


/* 17. draw enemy */

function drawEnemy() {

    enemies.forEach(function(enemy) {

        ctx.save();


        // warna enemy ikut speed

        if (enemy.speed === 1.5) {

            ctx.fillStyle = "#0073ff";

        } else if (enemy.speed === 2) {

            ctx.fillStyle = "#FACC15";

        } else {

            ctx.fillStyle = "#ff7700";

        }


        // glow effect

        ctx.shadowColor = ctx.fillStyle;
        ctx.shadowBlur = 15;


        // enemy spaceship body

        ctx.beginPath();

        ctx.moveTo(enemy.x + 20, enemy.y + 40);

        ctx.lineTo(enemy.x, enemy.y);

        ctx.lineTo(enemy.x + 40, enemy.y);

        ctx.closePath();

        ctx.fill();

        ctx.restore();

    });

}


/* 18. draw stars */

function drawStars() {

    ctx.save();

    ctx.fillStyle = "#FACC15";

    ctx.shadowColor = "#FACC15";
    ctx.shadowBlur = 5;


    // draw semua stars

    stars.forEach(function(star) {

        ctx.beginPath();

        ctx.arc(

            star.x,
            star.y,
            star.size,

            0,
            Math.PI * 2

        );

        ctx.fill();

    });

    ctx.restore();

}


/* 19. draw asteroids */

function drawAsteroids() {

    asteroids.forEach(function(asteroid) {

        ctx.save();


        // position dan rotation asteroid

        ctx.translate(asteroid.x, asteroid.y);

        ctx.rotate(asteroid.rotation);


        // asteroid body

        ctx.fillStyle = "#77717F";
        ctx.strokeStyle = "#B8AFC2";

        ctx.lineWidth = 2;

        ctx.beginPath();

        ctx.moveTo(
            -asteroid.size,
            -asteroid.size * 0.5
        );

        ctx.lineTo(
            -asteroid.size * 0.3,
            -asteroid.size
        );

        ctx.lineTo(
            asteroid.size * 0.7,
            -asteroid.size * 0.8
        );

        ctx.lineTo(
            asteroid.size,
            0
        );

        ctx.lineTo(
            asteroid.size * 0.5,
            asteroid.size
        );

        ctx.lineTo(
            -asteroid.size * 0.6,
            asteroid.size * 0.8
        );

        ctx.closePath();

        ctx.fill();
        ctx.stroke();


        // asteroid crater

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


/* 20. draw bullets */

function drawBullets() {

    ctx.save();

    ctx.fillStyle = bulletSettings.color;

    ctx.shadowColor = bulletSettings.color;
    ctx.shadowBlur = 15;


    // draw semua bullet dalam canvas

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


/* 21. draw game */

function drawGame() {

    // clear frame lama

    ctx.clearRect(

        0,
        0,

        canvas.width,
        canvas.height

    );


    // draw background

    drawStars();
    drawAsteroids();


    // draw spaceship dan enemy

    drawPlayer();
    drawEnemy();


    // draw bullet

    drawBullets();

}


/* 22. auto pause dan resume */

// reset semua control

function resetControls() {

    isShooting = false;

    isDragging = false;

    resetJoystick();


    // reset keyboard control

    Object.keys(keys).forEach(function(key) {

        keys[key] = false;

    });

}


// pause game

function pauseGame() {

    if (!gameRunning || gamePaused) return;

    gamePaused = true;

    resetControls();

    cancelAnimationFrame(animationFrameId);

    animationFrameId = null;

}


// sambung game balik

function resumeGame() {

    if (!gameRunning || !gamePaused) return;

    gamePaused = false;

    resetControls();

    lastShotTime = performance.now();

    animationFrameId = requestAnimationFrame(gameLoop);

}


// check user tukar tab atau rotate phone

function checkPauseState() {

    const isLandscape = window.matchMedia(

        "(orientation: landscape)"

    ).matches;


    // pause kalau tab hidden atau phone landscape

    if (document.hidden || (isMobile && isLandscape)) {

        pauseGame();

    } else {

        resumeGame();

    }

}


// detect phone rotate

window.matchMedia(

    "(orientation: landscape)"

).addEventListener("change", checkPauseState);


// detect user tukar tab

document.addEventListener(

    "visibilitychange",

    checkPauseState

);


/* 23. game loop */

function gameLoop() {

    // jangan run kalau game stop atau pause

    if (!gameRunning || gamePaused) return;


    // update background

    moveStars();
    moveAsteroids();


    // update spaceship dan enemy

    movePlayer();
    moveEnemy();


    // update shooting

    handleShooting();
    moveBullets();


    // check collision

    checkCollision();
    checkPlayerCollision();


    // draw frame baru

    drawGame();


    // repeat game loop

    if (gameRunning && !gamePaused) {

        animationFrameId = requestAnimationFrame(gameLoop);

    }

}


/* 24. start-restart game */

function startGame() {

    // reset score dan lives
    score = 0;
    lives = 3;

    // reset level dan difficulty
    level = 1;
    speedMultiplier = 1;

    levelDisplay.textContent = level;


    // clear notification lama
    clearTimeout(levelUpTimeout);

    levelUpMessage.style.display = "none";


    // reset status new high score, bukan rekod lama
    isNewHighScore = false;

    scoreDisplay.textContent = score;
    livesDisplay.textContent = lives;


    // reset spaceship position

    player.x = canvas.width / 2 - player.width / 2;

    player.y = canvas.height - 100;


    // reset enemy position

    enemies[0].x = canvas.width * 0.2;
    enemies[0].y = 50;

    enemies[1].x = canvas.width * 0.5;
    enemies[1].y = 150;

    enemies[2].x = canvas.width * 0.8;
    enemies[2].y = 100;


    // clear semua bullet

    bullets.length = 0;


    // reset shooting dan drag

    isShooting = false;
    lastShotTime = 0;

    isDragging = false;


    // stop loop lama sebelum start loop baru

    cancelAnimationFrame(animationFrameId);

    animationFrameId = null;


    // set game status

    gameRunning = true;
    gamePaused = false;

    resetControls();


    // hide start atau game over screen

    gameOverlay.style.display = "none";


    // check kalau game kena pause

    checkPauseState();


    // start game loop

    if (!gamePaused) {

        gameLoop();

    }

}


// start atau restart guna button

startBtn.addEventListener("click", startGame);


// draw game sebelum user tekan start

drawGame();