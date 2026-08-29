const gameData = [
    { q: "Which ancient Indian empire built the Taj Mahal?", opts: ["Mughal", "Maurya", "Gupta", "Chola"], ans: 0 },
    { q: "Who was the founder of the Maurya Empire?", opts: ["Ashoka", "Chandragupta Maurya", "Bindusara", "Bimbisara"], ans: 1 },
    { q: "Which monument is a UNESCO World Heritage Site in India?", opts: ["Taj Mahal", "Qutub Minar", "Hawa Mahal", "All of the above"], ans: 3 },
    { q: "In which year did India gain independence?", opts: ["1945", "1947", "1950", "1952"], ans: 1 },
    { q: "Who wrote the ancient Hindu text 'Rigveda'?", opts: ["Valmiki", "Unknown authors", "Vyasa", "Veda Vyasa"], ans: 1 },
    { q: "Which is the oldest city in India?", opts: ["Varanasi", "Delhi", "Patna", "Ayodhya"], ans: 0 },
    { q: "The Indus Valley Civilization flourished around which era?", opts: ["2300-1700 BCE", "1500-1000 BCE", "1000-500 BCE", "500-100 BCE"], ans: 0 },
    { q: "Who was the first Indian President?", opts: ["Jawaharlal Nehru", "Dr. Rajendra Prasad", "Sardar Vallabhbhai Patel", "Maulana Abul Kalam Azad"], ans: 1 },
    { q: "Which dynasty built most of the temples in South India?", opts: ["Chola", "Pallava", "Pandya", "Vijayanagara"], ans: 3 },
    { q: "The Ashoka Chakra appears on the Indian flag with how many spokes?", opts: ["20", "22", "24", "26"], ans: 2 },
    { q: "Which ancient Indian university was a center of learning?", opts: ["Nalanda", "Oxford", "Cambridge", "Harvard"], ans: 0 },
    { q: "Who was the first Indian Prime Minister?", opts: ["Sardar Patel", "Jawaharlal Nehru", "Dr. Rajendra Prasad", "Lal Bahadur Shastri"], ans: 1 },
];

let gameState = {
    currentQuestion: 0,
    score: 0,
    correct: 0,
    total: 0,
    level: 1,
    timeLimit: 3,
    difficulty: 'easy',
    timeLeft: 60,
    answered: false,
    shuffledQuestions: []
};

let timerInterval;

function init() {
    gameState = {
        currentQuestion: 0,
        score: 0,
        correct: 0,
        total: 0,
        level: 1,
        timeLimit: 3,
        difficulty: 'easy',
        timeLeft: 60,
        answered: false,
        shuffledQuestions: [...gameData].sort(() => Math.random() - 0.5)
    };
    showScreen('start-screen');
}

function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
}

function startGame(difficulty) {
    gameState.difficulty = difficulty;
    gameState.timeLimit = difficulty === 'easy' ? 3 : difficulty === 'medium' ? 2 : 1;
    gameState.timeLeft = 60;
    clearInterval(timerInterval);
    showScreen('game-screen');
    loadQuestion();
    startTimer();
}

function loadQuestion() {
    if (gameState.currentQuestion >= gameState.shuffledQuestions.length) {
        endGame();
        return;
    }

    gameState.answered = false;
    const question = gameState.shuffledQuestions[gameState.currentQuestion];
    document.getElementById('question').textContent = question.q;
    
    const optionsContainer = document.getElementById('options');
    optionsContainer.innerHTML = '';
    
    question.opts.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.className = 'option';
        btn.textContent = opt;
        btn.onclick = () => selectAnswer(idx, question.ans);
        optionsContainer.appendChild(btn);
    });
}

function selectAnswer(selected, correct) {
    if (gameState.answered) return;
    gameState.answered = true;
    
    const options = document.querySelectorAll('.option');
    options.forEach(o => o.style.pointerEvents = 'none');
    
    if (selected === correct) {
        options[selected].classList.add('correct');
        gameState.correct++;
        gameState.score += 10;
    } else {
        options[selected].classList.add('incorrect');
        options[correct].classList.add('correct');
    }
    
    gameState.total++;
    document.getElementById('score').textContent = gameState.score;
    document.getElementById('level').textContent = gameState.level = Math.floor(gameState.total / 5) + 1;
    
    setTimeout(() => {
        gameState.currentQuestion++;
        loadQuestion();
    }, 1500);
}

function startTimer() {
    timerInterval = setInterval(() => {
        gameState.timeLeft--;
        document.getElementById('timer').textContent = gameState.timeLeft;
        
        if (gameState.timeLeft <= 0) {
            clearInterval(timerInterval);
            endGame();
        }
    }, 1000);
}

function endGame() {
    clearInterval(timerInterval);
    const accuracy = gameState.total > 0 ? Math.round((gameState.correct / gameState.total) * 100) : 0;
    
    document.getElementById('final-score').textContent = gameState.score;
    document.getElementById('correct-count').textContent = gameState.correct + ' / ' + gameState.total;
    document.getElementById('accuracy').textContent = accuracy;
    
    // Save to localStorage
    let scores = JSON.parse(localStorage.getItem('scores') || '[]');
    scores.push({ score: gameState.score, date: new Date().toLocaleDateString(), accuracy });
    scores.sort((a, b) => b.score - a.score);
    scores = scores.slice(0, 5);
    localStorage.setItem('scores', JSON.stringify(scores));
    
    // Display leaderboard
    const leaderboard = document.getElementById('leaderboard');
    leaderboard.innerHTML = '<h3>🏆 Top Scores</h3>';
    scores.forEach((s, idx) => {
        const item = document.createElement('div');
        item.className = 'leaderboard-item';
        item.innerHTML = `<span>#${idx + 1} - ${s.score} pts (${s.accuracy}%)</span><span>${s.date}</span>`;
        leaderboard.appendChild(item);
    });
    
    showScreen('gameover-screen');
}

// Event Listeners
document.querySelectorAll('[data-difficulty]').forEach(btn => {
    btn.onclick = (e) => startGame(e.target.dataset.difficulty);
});

document.getElementById('play-again')?.addEventListener('click', init);

// Initialize on load
init();