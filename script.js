/**
 * 3 PIONS - Original Game
 * Author: Issiaka TRAORE (I. TRAORE)
 * GitHub: assiaka98
 * Created: 2026, Dakar - SN
 * License: All rights reserved
 * Signature: IT-3PIONS-2026-SN-DAKAR
 */
console.log("%c 3 PIONS by I. TRAORE - Original Creation ", "background:#000; color:#e6c07a; font-size:16px; padding:10px;");
console.log("Contact: github.com/assiaka98 - Toute copie sans autorisation sera signalée.");

Object.defineProperty(window, '__3PIONS_SIGNATURE__', {
  value: "IT-3PIONS-2026-SN-DAKAR",
  writable: false
});

let secret = "";
window.addEventListener("keydown", e => {
  secret += e.key.toUpperCase();
  if(secret.includes("IT")) alert("🎮 3 PIONS - Création originale de Issiaka TRAORE © 2026");
});

let board=Array(9).fill(null), turn=1, phase='pose', placed={1:0,2:0}, selected=null, gameOver=false;
let vsIA=false; // false = 2 joueurs par défaut
let difficulty='moyen'; // facile, moyen, difficile

const boardEl=document.getElementById('board'), statusEl=document.getElementById('status'), phaseEl=document.getElementById('phaseInfo');

const ADJ = {
  0: [1, 3, 4],       
  1: [0, 2, 4],       
  2: [1, 5, 4],       
  3: [0, 6, 4],       
  4: [0, 1, 2, 3, 5, 6, 7, 8], 
  5: [2, 8, 4],                 
  6: [3, 7, 4],       
  7: [6, 8, 4],       
  8: [5, 7, 4]        
};

const WINS=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];

function init(){
  boardEl.innerHTML=''; 
  for(let i=0;i<9;i++){
    let c=document.createElement('div');
    c.className='cell';
    c.onclick=()=>play(i);
    boardEl.appendChild(c);
  } 
  render();
}

function getWin(b){
  for(let w of WINS) if(b[w[0]]&&b[w[0]]==b[w[1]]&&b[w[1]]==b[w[2]]) return w; 
  return null;
}

function checkWin(b){
  let w=getWin(b); 
  return w?b[w[0]]:null;
}

function play(i){
  if(gameOver) return;
  if(vsIA && turn===2) return; 

  if(phase==='pose'){
    if(board[i]) return; 

    // RÈGLE : Interdire de poser son PREMIER pion (0/3) sur la case centrale (index 4)
    if(i === 4 && placed[turn] === 0) {
      statusEl.textContent = `⚠️ Impossible de poser le 1er pion au centre !`;
      setTimeout(() => { updateStatus(); }, 1800);
      return;
    }

    board[i]=turn; 
    placed[turn]++;
    if(placed[1]===3 && placed[2]===3) phase='deplace';
  }else{
    if(selected===null){ 
      if(board[i]!==turn) return; 
      selected=i; 
      render(); 
      return;
    } else { 
      if(board[i] || !ADJ[selected].includes(i)){
        selected=null; 
        render(); 
        return;
      } 
      board[i]=turn; 
      board[selected]=null; 
      selected=null;
    }
  }

  let winner=checkWin(board);
  if(winner){
    if(vsIA) statusEl.textContent = winner===1? '🏆 Tu gagnes!' : `💻 Ordi (${difficulty.toUpperCase()}) gagne!`;
    else statusEl.textContent = `🏆 VICTOIRE J${winner}!`;
    gameOver=true; 
    render(); 
    return;
  }

  if(selected===null) turn=turn===1?2:1;
  updateStatus(); 
  render();

  if(vsIA && turn===2 && !gameOver) setTimeout(iaPlay, 600);
}

function iaPlay(){
  if(phase==='pose'){ 
    let m=findBestPose(); 
    board[m]=2; 
    placed[2]++; 
    if(placed[1]===3&&placed[2]===3) phase='deplace';
  } else { 
    let m=findBestDeplace(); 
    if(m){
      board[m.to]=2; 
      board[m.from]=null;
    } 
  }

  let winner=checkWin(board);
  if(winner){
    statusEl.textContent = `💻 Ordi (${difficulty.toUpperCase()}) gagne!`; 
    gameOver=true; 
    render(); 
    return;
  }
  
  turn=1; 
  updateStatus(); 
  render();
}

function findBestPose(){
  let empty = board.map((v, i) => v === null ? i : null).filter(v => v !== null);

  // Règle : pas de 1er coup au centre
  if (placed[2] === 0) {
    empty = empty.filter(i => i !== 4);
  }

  // 1. Coup gagnant direct immédiat (toujours vérifié sauf en facile si hasard)
  if (difficulty !== 'facile' || Math.random() > 0.4) {
    for (let i of empty) {
      board[i] = 2;
      if (checkWin(board) === 2) { board[i] = null; return i; }
      board[i] = null;
    }
  }

  // 2. Bloquer l'adversaire direct (toujours en Difficile, parfois en Moyen, rarement en Facile)
  if (difficulty === 'difficile' || (difficulty === 'moyen' && Math.random() > 0.2)) {
    for (let i of empty) {
      board[i] = 1;
      if (checkWin(board) === 1) { board[i] = null; return i; }
      board[i] = null;
    }
  }

  // 3. Choix stratégique en Difficile
  if (difficulty === 'difficile') {
    // Prendre le centre si libre
    if (empty.includes(4) && placed[2] > 0) return 4;
    // Privilégier les coins stratégiques
    let corners = [0, 2, 6, 8].filter(i => empty.includes(i));
    if (corners.length > 0) return corners[Math.floor(Math.random() * corners.length)];
  }

  // Moyen / Facile : aléatoire pondéré
  if (difficulty === 'facile' && Math.random() > 0.3) {
    return empty[Math.floor(Math.random() * empty.length)];
  }

  // Moyen / par défaut
  if (empty.includes(4) && placed[2] > 0 && Math.random() > 0.3) return 4;
  let strategic = [0, 2, 4, 6, 8].filter(i => empty.includes(i));
  if (strategic.length > 0 && Math.random() > 0.3) {
    return strategic[Math.floor(Math.random() * strategic.length)];
  }
  return empty[Math.floor(Math.random() * empty.length)];
}

function findBestDeplace(){
  let my = board.map((v, i) => v === 2 ? i : null).filter(v => v !== null);
  let possibleMoves = [];

  for (let from of my) {
    for (let to of ADJ[from]) {
      if (board[to] === null) possibleMoves.push({ from, to });
    }
  }

  if (possibleMoves.length === 0) return null;

  // FACILE : Erreurs fréquentes
  if (difficulty === 'facile') {
    // 30% chance de rater un coup gagnant
    if (Math.random() > 0.3) {
      for (let m of possibleMoves) {
        board[m.to] = 2; board[m.from] = null;
        let win = checkWin(board) === 2;
        board[m.from] = 2; board[m.to] = null;
        if (win) return m;
      }
    }
    return possibleMoves[Math.floor(Math.random() * possibleMoves.length)];
  }

  // MOYEN et DIFFICILE : Coup gagnant direct
  for (let m of possibleMoves) {
    board[m.to] = 2; board[m.from] = null;
    let win = checkWin(board) === 2;
    board[m.from] = 2; board[m.to] = null;
    if (win) return m;
  }

  // MOYEN et DIFFICILE : Bloquer le coup gagnant de l'adversaire
  let opp = board.map((v, i) => v === 1 ? i : null).filter(v => v !== null);
  let oppWinningMoves = [];
  for (let fromOpp of opp) {
    for (let toOpp of ADJ[fromOpp]) {
      if (board[toOpp] === null) {
        board[toOpp] = 1; board[fromOpp] = null;
        let win = checkWin(board) === 1;
        board[fromOpp] = 1; board[toOpp] = null;
        if (win) oppWinningMoves.push(toOpp);
      }
    }
  }

  if (oppWinningMoves.length > 0) {
    // Essayer de bouger sur une case bloquante
    for (let m of possibleMoves) {
      if (oppWinningMoves.includes(m.to)) return m;
    }
  }

  // MOYEN : 25% de hasard stratégique
  if (difficulty === 'moyen' && Math.random() < 0.25) {
    return possibleMoves[Math.floor(Math.random() * possibleMoves.length)];
  }

  // DIFFICILE : Évaluation stratégique des déplacements (Minimax simplifié / Heuristique)
  let bestMove = null;
  let bestScore = -Infinity;

  for (let m of possibleMoves) {
    board[m.to] = 2; board[m.from] = null;
    let score = evaluateBoard(2);
    board[m.from] = 2; board[m.to] = null;

    if (score > bestScore) {
      bestScore = score;
      bestMove = m;
    }
  }

  return bestMove || possibleMoves[Math.floor(Math.random() * possibleMoves.length)];
}

// Fonction d'évaluation pour le mode Difficile
function evaluateBoard(player) {
  let score = 0;
  // Contrôle du centre (case 4)
  if (board[4] === player) score += 3;
  else if (board[4] === (player === 1 ? 2 : 1)) score -= 3;

  // Nombre d'alignements à 2 pions ouverts
  for (let w of WINS) {
    let p = w.map(i => board[i]);
    let countPlayer = p.filter(v => v === player).length;
    let countOpp = p.filter(v => v === (player === 1 ? 2 : 1)).length;
    if (countPlayer === 2 && countOpp === 0) score += 2;
    if (countOpp === 2 && countPlayer === 0) score -= 2;
  }
  return score;
}

function render(){
  document.querySelectorAll('.cell').forEach((cell,i)=>{
    cell.textContent=board[i]==1?'🪨':board[i]==2?'🔴':'';
    cell.classList.toggle('selected', selected===i); 
    cell.classList.remove('win');
  });
  let w=getWin(board); 
  if(w) w.forEach(i=>document.querySelectorAll('.cell')[i].classList.add('win'));
}

function updateStatus(){
  let name = turn===1? (vsIA? 'TOI 🪨' : 'JOUEUR 1 🪨') : (vsIA? `IA 🔴 (${difficulty.toUpperCase()})` : 'JOUEUR 2 🔴');
  if(phase==='pose') statusEl.textContent=`${name} - Pose (${placed[turn]+1}/3)`;
  else statusEl.textContent= selected!==null? `${name} - Choisis case vide` : `${name} - Choisis ton pion à bouger`;
  phaseEl.textContent=`Phase: ${phase.toUpperCase()} | ${vsIA? `VS IA (${difficulty.toUpperCase()})` : '2 JOUEURS'}`;
}

function setMode(ia){
  vsIA=ia;
  document.getElementById('btn-ia').classList.toggle('active', ia);
  document.getElementById('btn-2j').classList.toggle('active', !ia);
  document.getElementById('difficulty-selector').style.display = ia ? 'block' : 'none';
  document.getElementById('label-j1').textContent = ia? '🪨 Toi: Cailloux' : '🪨 J1: Cailloux (3)';
  document.getElementById('label-j2').textContent = ia? `🔴 Ordi: Capsules` : '🔴 J2: Capsules (3)';
  resetGame();
}

function setDifficulty(diff){
  difficulty = diff;
  document.querySelectorAll('.diff-btn').forEach(btn => btn.classList.remove('active'));
  document.getElementById(`diff-${diff}`).classList.add('active');
  resetGame();
}

function resetGame(){
  board=Array(9).fill(null); 
  turn=1; 
  phase='pose'; 
  placed={1:0,2:0}; 
  selected=null; 
  gameOver=false; 
  updateStatus(); 
  render();
}

function setSkin(s,el){
  document.body.className='skin-'+s; 
  document.querySelectorAll('.controls button').forEach(b=>b.classList.remove('active')); 
  if(el) el.classList.add('active');
}

init(); 
updateStatus();