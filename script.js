/**
 * Tic-Tac-Toe Logic from Scratch
 * Includes History API for Back Button functionality.
 */

const boardElement = document.getElementById('board');
const cells = document.querySelectorAll('.cell');
const statusText = document.getElementById('statusText');
const resetBtn = document.getElementById('reset-btn');
const opponentSelect = document.getElementById('opponent-type');

let board = ["", "", "", "", "", "", "", "", ""];
let currentPlayer = "X";
let gameActive = true;

const winConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Cols
    [0, 4, 8], [2, 4, 6]             // Diagonals
];

// --- Core Game Functions ---

function handleCellClick(e) {
    const index = e.target.getAttribute('data-index');
    if (board[index] !== "" || !gameActive) return;

    makeMove(index);

    if (gameActive && opponentSelect.value === 'ai' && currentPlayer === "O") {
        setTimeout(aiMove, 300);
    }
}

function makeMove(index) {
    board[index] = currentPlayer;
    cells[index].innerText = currentPlayer;
    cells[index].classList.add(currentPlayer.toLowerCase());

    // Record state for the "Back Button"
    window.history.pushState({ board: [...board], currentPlayer, gameActive }, "");

    checkResult();
}

function checkResult() {
    let roundWon = false;
    for (let condition of winConditions) {
        if (board[condition[0]] && board[condition[0]] === board[condition[1]] && board[condition[0]] === board[condition[2]]) {
            roundWon = true;
            break;
        }
    }

    if (roundWon) {
        statusText.innerText = `Winner: ${currentPlayer}!`;
        gameActive = false;
        return;
    }

    if (!board.includes("")) {
        statusText.innerText = "It's a Draw!";
        gameActive = false;
        return;
    }

    currentPlayer = currentPlayer === "X" ? "O" : "X";
    statusText.innerText = `Player ${currentPlayer}'s Turn`;
}

// --- AI (Minimax) ---

function aiMove() {
    let bestScore = -Infinity;
    let move;
    for (let i = 0; i < 9; i++) {
        if (board[i] === "") {
            board[i] = "O";
            let score = minimax(board, 0, false);
            board[i] = "";
            if (score > bestScore) {
                bestScore = score;
                move = i;
            }
        }
    }
    makeMove(move);
}

function minimax(currBoard, depth, isMaximizing) {
    // Simplified scores: O wins = 1, X wins = -1, Draw = 0
    if (checkWin(currBoard, "O")) return 10 - depth;
    if (checkWin(currBoard, "X")) return depth - 10;
    if (!currBoard.includes("")) return 0;

    if (isMaximizing) {
        let bestScore = -Infinity;
        for (let i = 0; i < 9; i++) {
            if (currBoard[i] === "") {
                currBoard[i] = "O";
                bestScore = Math.max(bestScore, minimax(currBoard, depth + 1, false));
                currBoard[i] = "";
            }
        }
        return bestScore;
    } else {
        let bestScore = Infinity;
        for (let i = 0; i < 9; i++) {
            if (currBoard[i] === "") {
                currBoard[i] = "X";
                bestScore = Math.min(bestScore, minimax(currBoard, depth + 1, true));
                currBoard[i] = "";
            }
        }
        return bestScore;
    }
}

function checkWin(b, p) {
    return winConditions.some(c => b[c[0]] === p && b[c[1]] === p && b[c[2]] === p);
}

// --- Browser Navigation (Back Button) ---

window.onpopstate = function(event) {
    if (event.state) {
        board = event.state.board;
        currentPlayer = event.state.currentPlayer;
        gameActive = event.state.gameActive;
        updateUI();
    } else {
        resetGame();
    }
};

function updateUI() {
    cells.forEach((cell, i) => {
        cell.innerText = board[i];
        cell.className = "cell " + (board[i] ? board[i].toLowerCase() : "");
    });
    statusText.innerText = gameActive ? `Player ${currentPlayer}'s Turn` : "Game Over";
}

function resetGame() {
    
    board = ["", "", "", "", "", "", "", "", ""];
 
    currentPlayer = "X";  
    updateUI();
    gameActive = true;
  
    // Clear history to start fresh
    window.history.replaceState(null, "");  
}

// --- Events ---
cells.forEach(cell => cell.addEventListener('click', handleCellClick));
resetBtn.addEventListener('click', resetGame);