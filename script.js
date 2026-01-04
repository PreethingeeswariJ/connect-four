const ROWS = 6, COLS = 7;
let board, gameOver = false;
let playerScore = 0, aiScore = 0;

const boardDiv = document.getElementById("board");
const statusText = document.getElementById("status");
const dropSound = document.getElementById("dropSound");
const winSound = document.getElementById("winSound");

init();

function init() {
  board = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
  boardDiv.innerHTML = "";
  gameOver = false;
  statusText.textContent = "Your Turn 🔴";

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cell = document.createElement("div");
      cell.className = "cell";
      cell.dataset.col = c;
      cell.onclick = playerMove;
      boardDiv.appendChild(cell);
    }
  }
}

function playerMove(e) {
  if (gameOver) return;
  if (!dropDisc(e.target.dataset.col, "red")) return;

  if (checkWin("red")) {
    playerScore++;
    endGame("🎉 You Win!");
    return;
  }

  statusText.textContent = "AI Thinking 🤖";
  setTimeout(aiMove, 400);
}

function aiMove() {
  let col = minimaxRoot(3, true);
  dropDisc(col, "yellow");

  if (checkWin("yellow")) {
    aiScore++;
    endGame("🤖 AI Wins!");
  } else {
    statusText.textContent = "Your Turn 🔴";
  }
}

function dropDisc(col, player) {
  for (let r = ROWS - 1; r >= 0; r--) {
    if (!board[r][col]) {
      board[r][col] = player;
      boardDiv.children[r * COLS + +col].classList.add(player);
      dropSound.play();
      return true;
    }
  }
  return false;
}

function checkWin(player) {
  const dirs = [[1,0],[0,1],[1,1],[1,-1]];
  for (let r=0;r<ROWS;r++)
    for (let c=0;c<COLS;c++)
      if (board[r][c]===player)
        for (let [dr,dc] of dirs)
          if (count(r,c,dr,dc,player)>=4) return true;
  return false;
}

function count(r,c,dr,dc,p){
  let n=0;
  while(r>=0&&r<ROWS&&c>=0&&c<COLS&&board[r][c]===p){
    n++; r+=dr; c+=dc;
  }
  return n;
}

function endGame(msg) {
  gameOver = true;
  winSound.play();
  statusText.textContent = msg;
  document.getElementById("pScore").textContent = playerScore;
  document.getElementById("aiScore").textContent = aiScore;
}

/* ===== MINIMAX AI ===== */
function minimaxRoot(depth, isMax) {
  let bestScore = -Infinity;
  let bestCol = 0;

  for (let c = 0; c < COLS; c++) {
    if (isValid(c)) {
      makeMove(c,"yellow");
      let score = minimax(depth-1,false);
      undoMove(c);
      if (score > bestScore) {
        bestScore = score;
        bestCol = c;
      }
    }
  }
  return bestCol;
}

function minimax(depth,isMax){
  if (checkWin("yellow")) return 10;
  if (checkWin("red")) return -10;
  if (depth===0) return 0;

  let best = isMax ? -Infinity : Infinity;
  for (let c=0;c<COLS;c++){
    if(isValid(c)){
      makeMove(c,isMax?"yellow":"red");
      let score=minimax(depth-1,!isMax);
      undoMove(c);
      best=isMax?Math.max(best,score):Math.min(best,score);
    }
  }
  return best;
}

function isValid(c){ return board[0][c]===null; }
function makeMove(c,p){ for(let r=ROWS-1;r>=0;r--) if(!board[r][c]){board[r][c]=p;break;} }
function undoMove(c){ for(let r=0;r<ROWS;r++) if(board[r][c]){board[r][c]=null;break;} }

function resetGame() { init(); }
// DARK MODE
function toggleDarkMode() {
  document.body.classList.toggle("dark");
  localStorage.setItem(
    "darkMode",
    document.body.classList.contains("dark")
  );
}

// Load mode
if (localStorage.getItem("darkMode") === "true") {
  document.body.classList.add("dark");
}
