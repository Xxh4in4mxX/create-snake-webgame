let username = prompt("Enter your username:");
let difficulty = parseInt(prompt("Choose difficulty (1-8):", "4"));
difficulty = Math.max(1, Math.min(8, difficulty));

let game;

class SnakeGame {
    constructor(canvasId, difficulty = 3, username = "Player") {
        this.canvas = document.getElementById(canvasId);
        this.context = this.canvas.getContext('2d');
        this.difficulty = difficulty;
        this.username = username;

        this.speed = 200 - (this.difficulty - 1) * 25;
        this.snake = [
            { x: 150, y: 150 },
            { x: 140, y: 150 },
            { x: 130, y: 150 },
            { x: 120, y: 150 },
            { x: 110, y: 150 }
        ];
        this.vel_x = 10;
        this.vel_y = 0;
        this.directionChanged = false;
        this.score = 0;
        this.over = false;

        this.makeFood();
        document.addEventListener("keydown", this.changeDir.bind(this));
    }

    start() {
        this.gameLoop = setInterval(() => {
            if (this.over) return;
            if (this.isGameOver()) {
                clearInterval(this.gameLoop);
                this.endGame();
            } else {
                this.tick();
            }
        }, this.speed);
    }

    tick() {
        this.clearCanvas();
        this.drawFood();
        this.move();
        this.drawSnake();
        this.drawScore();
        this.directionChanged = false;
    }

    clearCanvas() {
        this.context.fillStyle = 'white';
        this.context.strokeStyle = 'black';
        this.context.fillRect(0, 0, this.canvas.width, this.canvas.height);
        this.context.strokeRect(0, 0, this.canvas.width, this.canvas.height);
    }

    drawSnake() {
        this.snake.forEach(part => {
            this.context.fillStyle = 'green';
            this.context.strokeStyle = 'black';
            this.context.fillRect(part.x, part.y, 10, 10);
            this.context.strokeRect(part.x, part.y, 10, 10);
        });
    }

    move() {
        const head = { x: this.snake[0].x + this.vel_x, y: this.snake[0].y + this.vel_y };
        this.snake.unshift(head);

        const ateFood = head.x === this.food_x && head.y === this.food_y;
        if (ateFood) {
            this.makeFood();
            this.score += this.difficulty;
        } else {
            this.snake.pop();
        }

        if (head.x >= this.canvas.width) head.x = 0;
        if (head.x < 0) head.x = this.canvas.width - 10;
        if (head.y >= this.canvas.height) head.y = 0;
        if (head.y < 0) head.y = this.canvas.height - 10;
    }

    changeDir(event) {
        if (this.directionChanged || this.over) return;

        const LEFT_KEY = 37, RIGHT_KEY = 39, UP_KEY = 38, DOWN_KEY = 40;
        const keyPressed = event.keyCode;

        const isUp = this.vel_y === -10;
        const isDown = this.vel_y === 10;
        const isRight = this.vel_x === 10;
        const isLeft = this.vel_x === -10;

        if (keyPressed === LEFT_KEY && !isRight) {
            this.vel_x = -10; this.vel_y = 0; this.directionChanged = true;
        }
        if (keyPressed === RIGHT_KEY && !isLeft) {
            this.vel_x = 10; this.vel_y = 0; this.directionChanged = true;
        }
        if (keyPressed === UP_KEY && !isDown) {
            this.vel_x = 0; this.vel_y = -10; this.directionChanged = true;
        }
        if (keyPressed === DOWN_KEY && !isUp) {
            this.vel_x = 0; this.vel_y = 10; this.directionChanged = true;
        }
    }

    randomDecimal(min, max) {
        return Math.round((Math.random() * (max - min) + min) / 10) * 10;
    }

    makeFood() {
        this.food_x = this.randomDecimal(0, this.canvas.width - 10);
        this.food_y = this.randomDecimal(0, this.canvas.height - 10);
        for (const part of this.snake) {
            if (part.x === this.food_x && part.y === this.food_y) {
                return this.makeFood();
            }
        }
    }

    drawFood() {
        this.context.fillStyle = 'red';
        this.context.strokeStyle = 'black';
        this.context.fillRect(this.food_x, this.food_y, 10, 10);
        this.context.strokeRect(this.food_x, this.food_y, 10, 10);
    }

    drawScore() {
        this.context.fillStyle = 'black';
        this.context.font = '16px Arial';
        this.context.fillText('Score: ' + this.score, 10, 20);
    }

    isGameOver() {
        for (let i = 3; i < this.snake.length; i++) {
            if (this.snake[i].x === this.snake[0].x && this.snake[i].y === this.snake[0].y) {
                return true;
            }
        }
        return false;
    }

    endGame() {
        this.over = true;
        postScore(this.username, this.score).then(() => {
            showLeaderboard(this.context);
        });
    }
}

function postScore(username, score) {
    return fetch("submit_score.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, score })
    });
}

function showLeaderboard(ctx) {
    fetch("view_leaderboard.php")
        .then(res => res.json())
        .then(data => {
            const top3 = Object.entries(data)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 3);

            ctx.fillStyle = "white";
            ctx.fillRect(0, 0, 300, 300);

            ctx.fillStyle = "black";
            ctx.font = "16px Arial";
            ctx.fillText("🏆 Leaderboard - Top 3", 60, 50);

            top3.forEach(([user, score], i) => {
                ctx.fillText(`${i + 1}. ${user}: ${score}`, 80, 90 + i * 30);
            });

            ctx.fillText("Press any key to play again", 40, 200);

            document.addEventListener("keydown", restartGameOnce, { once: true });
        });
}

function restartGameOnce() {
    document.removeEventListener("keydown", restartGameOnce);
    game = new SnakeGame("gameCanvas", difficulty, username);
    game.start();
}

game = new SnakeGame("gameCanvas", difficulty, username);
game.start();
