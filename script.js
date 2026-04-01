const size = 15;
let boardState = [];
let currentPlayer = 1; // 1: black, 2: white
let gameOver = false;

document.addEventListener('DOMContentLoaded', () => {
    init();
    
    const restartBtn = document.getElementById('restart-btn');
    restartBtn.addEventListener('click', init);
});

function init() {
    // Initialize 2D array state
    boardState = Array.from({length: size}, () => Array(size).fill(0));
    currentPlayer = 1; // Black always goes first
    gameOver = false;
    
    const boardEl = document.getElementById('board');
    boardEl.innerHTML = '';
    boardEl.className = 'board turn-black'; // Reset classes
    
    // Construct the cells in the grid
    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.row = r;
            cell.dataset.col = c;
            
            // Add click listener
            cell.addEventListener('click', () => handleCellClick(r, c));
            boardEl.appendChild(cell);
        }
    }
    
    updateStatus();
}

function handleCellClick(r, c) {
    // Ignore clicks if game over or cell occupied
    if (gameOver || boardState[r][c] !== 0) return;
    
    // Update game state
    boardState[r][c] = currentPlayer;
    
    // Update the DOM
    const cell = document.querySelector(`.cell[data-row="${r}"][data-col="${c}"]`);
    cell.classList.add('occupied');
    
    const piece = document.createElement('div');
    piece.className = `piece ${currentPlayer === 1 ? 'black' : 'white'}`;
    cell.appendChild(piece);
    
    // Check for a win
    const winDirection = checkWin(r, c, currentPlayer);
    
    if (winDirection) {
        gameOver = true;
        highlightWinPieces(winDirection);
        updateStatus(true, false);
        document.getElementById('board').classList.add('game-over');
        return;
    }
    
    // Check for a tie
    if (checkTie()) {
        gameOver = true;
        updateStatus(false, true);
        document.getElementById('board').classList.add('game-over');
        return;
    }
    
    // Swap turn
    currentPlayer = currentPlayer === 1 ? 2 : 1;
    document.getElementById('board').className = `board ${currentPlayer === 1 ? 'turn-black' : 'turn-white'}`;
    
    updateStatus();
}

function checkWin(r, c, player) {
    // 4 axes to check: horizontal, vertical, diagonal (\), diagonal (/)
    const directions = [
        [[0, 1], [0, -1]],   // Horizontal right / left
        [[1, 0], [-1, 0]],   // Vertical down / up
        [[1, 1], [-1, -1]],  // Diagonal bottom-right / top-left
        [[1, -1], [-1, 1]]   // Diagonal bottom-left / top-right
    ];
    
    for (let axis of directions) {
        // Collect all pieces in this line (start with the one just placed)
        let winPieces = [{r, c}];
        
        for (let dir of axis) {
            let dr = dir[0], dc = dir[1];
            let nr = r + dr, nc = c + dc;
            
            // Traverse in direction while within bounds and pieces match
            while (
                nr >= 0 && nr < size && 
                nc >= 0 && nc < size && 
                boardState[nr][nc] === player
            ) {
                winPieces.push({r: nr, c: nc});
                nr += dr;
                nc += dc;
            }
        }
        
        // 5 or more pieces in a continuous line is a win
        if (winPieces.length >= 5) {
            return winPieces;
        }
    }
    return null; // No win on any axis
}

function checkTie() {
    // If there's any empty cell left, it's not a tie
    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            if (boardState[r][c] === 0) return false;
        }
    }
    return true; // Board is full completely
}

function highlightWinPieces(pieces) {
    for (let p of pieces) {
        const cell = document.querySelector(`.cell[data-row="${p.r}"][data-col="${p.c}"]`);
        if (cell && cell.firstChild) {
            cell.firstChild.classList.add('winning');
        }
    }
}

function updateStatus(isWin = false, isTie = false) {
    const statusEl = document.getElementById('status');
    
    if (isWin) {
        const winner = currentPlayer === 1 ? '黑子' : '白子';
        statusEl.innerHTML = `🎉 遊戲結束！<strong>${winner}</strong> 獲勝！`;
        statusEl.className = 'status-win';
    } else if (isTie) {
        statusEl.innerHTML = `平手！棋盤已經沒有空間落子了。`;
        statusEl.className = 'status-tie';
    } else {
        const turn = currentPlayer === 1 ? '黑子' : '白子';
        const color = currentPlayer === 1 ? '#1a1a1a' : '#fdfdfd';
        const borderColor = currentPlayer === 1 ? '#000' : '#ccc';
        
        // Add a small colored circle to visually indicate the token
        const indicator = `<span style="display:inline-block; width:16px; height:16px; border-radius:50%; background:${color}; border:1px solid ${borderColor};"></span>`;
        statusEl.innerHTML = `目前輪到：${indicator} ${turn}`;
        
        statusEl.className = currentPlayer === 1 ? 'status-turn-black' : 'status-turn-white';
    }
}
