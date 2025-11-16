// setup
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const canvasWidth = canvas.width;
const canvasHeight = canvas.height;

// game state flags
let gameStarted = false;
let gameOver = false;
let gameWon = false;
let score = 0;
let highscore = parseInt(localStorage.getItem("highscore")) || 0; 

// offset from score part of the screen
const scoreOffset = 20


// paddle
const paddleWidth = 100;
const paddleHeight = 15;
const paddleOffsetY = 10;
let paddleX = canvasWidth / 2 - paddleWidth / 2;
let leftPressed = false;        // flag for left key pressed
let rightPressed = false;       //          right key pressed
const paddleSpeed = 10;

// event listeners setting L and R key pressed flags
window.addEventListener("keydown", (e) => {
    if (e.code === "ArrowLeft") {
        leftPressed = true;
    }
    if (e.code === "ArrowRight") {
        rightPressed = true;
    }
});

window.addEventListener("keyup", (e) => {
    if (e.code === "ArrowLeft") {
        leftPressed = false;
    }
    if (e.code === "ArrowRight") {
        rightPressed = false;
    }
});

// ball
let ballX = canvasWidth / 2;
let ballY = canvasHeight - 50;
let ballRadius = 7;         // half of the side of ball
const initialSpeed = 5;
let ballSpeedX = Math.random() < 0.5 ? -initialSpeed : initialSpeed;       // set initial horizontal compoennt of vector to L or R randomly
let ballSpeedY = initialSpeed;
const acceleration = 1.01       // multiplies speed components when brick is hit

// bricks
const rows = 5;
const cols = 10;
const brickWidth = 60;
const brickHeight = 20;
const brickOffsetVertical = 15;
const brickOffsetHorizontal = 30;
const brickOffsetLeft = (canvasWidth - cols*brickWidth - (cols-1)*brickOffsetHorizontal) / 2;       // offset of most left/right brick from edge of the screen

// rgb color codes for brick rows
const rowColors = [
    [153, 51, 0],
    [255, 0, 0],
    [255, 153, 204],
    [0, 255, 0],
    [255, 255, 153]
];

let bricks = [];

// creates 2D array of brick objects, each containing it's visibility state
function createBricks() {
    for (let r = 0; r < rows; r++) {
        bricks[r] = [];
        for (let c = 0; c < cols; c++) {
            bricks[r][c] = {
                destroyed: false
            };
        }
    }
}

createBricks();

// draws initial menu
function drawStartScreen() {
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // BREAKOUT text
    ctx.fillStyle = "white";
    ctx.font = "bold 36px Helvetica, Verdana";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("BREAKOUT", canvasWidth / 2, canvasHeight / 2);

    // Press SPACE text
    ctx.font = "bold italic 18px Helvetica, Verdana";
    ctx.fillText("Press SPACE to begin", canvasWidth / 2, canvasHeight / 2 + 18 + 10);
}

window.onload = drawStartScreen;

// listeners for start and restart of the game
document.addEventListener("keydown", function (e) {
    if (e.code === "Space" && !gameStarted) {
        gameStarted = true;
        gameLoop();
    }

    if (e.code === "KeyR" && gameOver) {
        this.location.reload();         // additional functionality, not included in project specification
    }
});


// function to run before frame
function gameLoop() {
    update();
    draw();
    if (!gameOver)
        requestAnimationFrame(gameLoop);
}

// function to update game state before each frame
function update() {
    // move the ball
    ballX += ballSpeedX;
    ballY += ballSpeedY;

    // move paddle if arrows are pressed
    if (leftPressed && paddleX > -paddleWidth/2)
        paddleX -= paddleSpeed;
    if (rightPressed && paddleX < canvasWidth-paddleWidth/2)
        paddleX += paddleSpeed;

    // if balls falls under the bottom edge of screen, end game
    if (ballY > canvasHeight + ballRadius) {
        gameOver = true;
        if (score > highscore)
            localStorage.setItem("highscore", score.toString());
    }

    // bounce against walls
    if (ballX < ballRadius || ballX > canvasWidth - ballRadius)
        ballSpeedX *= -1;     // direction of speed changes

    if (ballY < ballRadius + scoreOffset * 2)
        ballSpeedY *= -1;

    // paddle bounce
    if (
        ballY > canvasHeight - paddleHeight - paddleOffsetY - ballRadius &&
        ballX > paddleX &&
        ballX < paddleX + paddleWidth
    ) {
        ballSpeedY *= -1;
    }

    // brick collision
    gameWon = true;     // detect if there are non-destroyed bricks left, initialized to T, overwrite with F if any bricks are left
   
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            let b = bricks[r][c];

            // draw brick if its not destroyed, update gameWon flag
            if (!b.destroyed) {
                gameWon = false;
                
                // determine brick position
                let bx = c * (brickWidth + brickOffsetHorizontal) + brickOffsetLeft;
                let by = r * (brickHeight + brickOffsetVertical) + scoreOffset * 2;
 
                if (
                    ballX > bx - ballRadius &&
                    ballX < bx + brickWidth + ballRadius &&
                    ballY > by - ballRadius &&
                    ballY < by + brickHeight + ballRadius
                ) {
                    b.destroyed = true;
                    ballSpeedY *= -acceleration;        // speed up when brick is hit
                    ballSpeedX *= acceleration;
                    score += 1;
                }
            }
        }
    }

    if (gameWon) {
        gameOver = true;
        localStorage.setItem("highscore", score.toString());
    }
}


// draw components on canvas each frame
function draw() {
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    // score text
    ctx.fillStyle = "white";
    ctx.font = "bold 14px Helvetica, Verdana";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(`Score: ${score}`, 20, scoreOffset);

    // highscore text
    ctx.textAlign = "right";
    ctx.fillText(`Highscore: ${highscore}`, canvasWidth-100, scoreOffset);

    // enable shadow around following components
    ctx.shadowColor = "rgba(255,255,255,0.7)";
    ctx.shadowBlur = 10;
    ctx.shadowOffsetX = 3;
    ctx.shadowOffsetY = 3;


    // paddle
    ctx.fillStyle = "white";
    ctx.fillRect(paddleX, canvasHeight - paddleHeight - paddleOffsetY, paddleWidth, paddleHeight);

    // ball
    ctx.fillStyle = "white";
    ctx.fillRect(ballX-ballRadius, ballY-ballRadius, 2*ballRadius, 2*ballRadius);

    // bricks
    for (let r = 0; r < rows; r++) {
        ctx.fillStyle = `rgb(${rowColors[r].join(",")})`;       // use rgb color codes defined earlier for each row

        for (let c = 0; c < cols; c++) {
            let b = bricks[r][c];

            // draw only non-destroyed bricks
            // first determine their position on screen
            if (!b.destroyed) {
                let bx = c * (brickWidth + brickOffsetHorizontal) + brickOffsetLeft;
                let by = r * (brickHeight + brickOffsetVertical) + scoreOffset * 2;

                ctx.fillRect(bx, by, brickWidth, brickHeight);
            }
        }
    }

    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    ctx.shadowColor = "transparent";

    // end game screen
    if (gameOver) {
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "yellow";
        ctx.font = "bold 40px Helvetica, Verdana";
        if (gameWon)
            ctx.fillText("You won!", canvasWidth / 2, canvasHeight / 2);
        else
            ctx.fillText("GAME OVER", canvasWidth / 2, canvasHeight / 2);
        ctx.fillStyle = "white";
        ctx.font = "bold 24px Helvetica, Verdana";
        ctx.textBaseline = "top";
        ctx.fillText("Press 'R' to restart", canvasWidth / 2, canvasHeight / 2 + 20 + 20);
    }
}
