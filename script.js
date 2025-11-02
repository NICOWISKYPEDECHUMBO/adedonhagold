document.addEventListener('DOMContentLoaded', () => {
    
    // TEMAS (Agora é 'let' para podermos adicionar mais)
    let THEMES = [
        'Carro', 'Cor', 'Fruta', 'Animal', 'Cidade', 'País', 'Objeto',
        'Profissão', 'Comida', 'Parte do Corpo', 'Nome de Pessoa'
    ];
    const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const TIME_LIMIT = 10;
    const POINTS_TO_WIN = 12;
    const POINTS_PER_ROUND = 3;

    let players = []; 
    let hallOfFame = [];
    let currentPlayerIndex = 0;
    let currentLetter = '';
    let currentTheme = '';
    let timer;
    let timeLeft = TIME_LIMIT; // Armazena o tempo restante ao pausar

    // ELEMENTOS DA DOM (Setup)
    const setupScreen = document.getElementById('setup-screen');
    const playerNameInput = document.getElementById('player-name-input');
    const addPlayerBtn = document.getElementById('add-player-btn');
    const playerList = document.getElementById('player-list');
    const customThemeInput = document.getElementById('custom-theme-input');
    const addThemeBtn = document.getElementById('add-theme-btn');
    const themeList = document.getElementById('theme-list');
    const startGameBtn = document.getElementById('start-game-btn');
    const hallOfFameList = document.getElementById('hall-of-fame-list');
    
    // ELEMENTOS DA DOM (Jogo)
    const gameScreen = document.getElementById('game-screen');
    const scoreboard = document.getElementById('scoreboard');
    const currentLetterEl = document.getElementById('current-letter');
    const currentThemeEl = document.getElementById('current-theme');
    const spinBtn = document.getElementById('spin-btn');
    const currentPlayerTurnEl = document.getElementById('current-player-turn');
    const timerDisplay = document.getElementById('timer-display');
    const answerInput = document.getElementById('answer-input');
    const submitAnswerBtn = document.getElementById('submit-answer-btn');
    const messageDisplay = document.getElementById('message-display');

    // ELEMENTOS DOM (Votação)
    const voteArea = document.getElementById('vote-area');
    const answerToValidate = document.getElementById('answer-to-validate');
    const voteAcceptBtn = document.getElementById('vote-accept-btn');
    const voteRejectBtn = document.getElementById('vote-reject-btn');

    // --- CARREGAMENTO INICIAL ---
    updateThemeList();
    loadHallOfFame();

    // --- CONFIGURAÇÃO DO JOGO (LISTENERS) ---
    addPlayerBtn.addEventListener('click', addPlayer);
    playerNameInput.addEventListener('keypress', (e) => e.key === 'Enter' && addPlayer());
    addThemeBtn.addEventListener('click', addTheme);
    customThemeInput.addEventListener('keypress', (e) => e.key === 'Enter' && addTheme());
    startGameBtn.addEventListener('click', startGame);

    function addPlayer() {
        const name = playerNameInput.value.trim();
        if (name && players.length < 10) {
            players.push({ name: name, score: 0, inRound: true });
            playerNameInput.value = '';
            updatePlayerList();
            if (players.length >= 2) {
                startGameBtn.disabled = false;
            }
        } else if (players.length >= 10) {
            alert('Máximo de 10 jogadores atingido!');
        }
    }

    function updatePlayerList() {
        playerList.innerHTML = '';
        players.forEach(player => {
            const li = document.createElement('li');
            li.textContent = player.name;
            playerList.appendChild(li);
        });
    }

    // NOVA FUNÇÃO: Adicionar Tema
    function addTheme() {
        const theme = customThemeInput.value.trim();
        // Capitaliza a primeira letra
        const formattedTheme = theme.charAt(0).toUpperCase() + theme.slice(1);
        
        if (formattedTheme && !THEMES.includes(formattedTheme)) {
            THEMES.push(formattedTheme);
            customThemeInput.value = '';
            updateThemeList();
        }
    }

    // NOVA FUNÇÃO: Mostrar lista de temas
    function updateThemeList() {
        themeList.innerHTML = '';
        THEMES.forEach(theme => {
            const li = document.createElement('li');
            li.textContent = theme;
            themeList.appendChild(li);
        });
    }

    function startGame() {
        setupScreen.classList.remove('active');
        gameScreen.classList.add('active');
        updateScoreboard();
    }

    function updateScoreboard() {
        scoreboard.innerHTML = '';
        players.forEach(player => {
            const scoreEl = document.createElement('div');
            scoreEl.classList.add('player-score');
            scoreEl.id = `score-${player.name}`;
            scoreEl.textContent = `${player.name}: ${player.score} pts`;
            if (!player.inRound) {
                scoreEl.classList.add('eliminated');
            }
            scoreboard.appendChild(scoreEl);
        });
    }

    // --- LÓGICA DO JOGO ---

    spinBtn.addEventListener('click', startRound);
    submitAnswerBtn.addEventListener('click', submitAnswerForVoting);
    answerInput.addEventListener('keypress', (e) => e.key === 'Enter' && submitAnswerForVoting());
    voteAcceptBtn.addEventListener('click', acceptAnswer);
    voteRejectBtn.addEventListener('click', rejectAnswer);

    function startRound() {
        players.forEach(p => p.inRound = true);
        currentLetter = ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
        currentTheme = THEMES[Math.floor(Math.random() * THEMES.length)];
        
        currentLetterEl.textContent = currentLetter;
        currentThemeEl.textContent = currentTheme;
        messageDisplay.textContent = '';
        
        currentPlayerIndex = 0; 
        
        spinBtn.disabled = true;
        voteArea.classList.add('hidden');
        
        updateScoreboard(); 
        nextTurn();
    }

    function nextTurn() {
        clearInterval(timer);
        timerDisplay.classList.remove('danger');
        answerInput.value = '';

        const activePlayers = players.filter(p => p.inRound);
        
        if (activePlayers.length === 1) {
            endRound(activePlayers[0]);
            return;
        }
        if (activePlayers.length === 0) {
            endRound(null); 
            return;
        }

        do {
            currentPlayerIndex = (currentPlayerIndex + 1) % players.length;
        } while (!players[currentPlayerIndex].inRound);

        const currentPlayer = players[currentPlayerIndex];
        currentPlayerTurnEl.textContent = `Vez de: ${currentPlayer.name}`;
        
        answerInput.disabled = false;
        submitAnswerBtn.disabled = false;
        voteArea.classList.add('hidden');
        
        answerInput.focus();
        
        // Inicia o timer com o tempo limite PADRÃO
        timeLeft = TIME_LIMIT; 
        startTimer();
    }

    function startTimer() {
        // Esta função SEMPRE começa o timer (seja do 10 ou do tempo que sobrou)
        timerDisplay.textContent = timeLeft;
        if (timeLeft <= 3) timerDisplay.classList.add('danger');
        
        timer = setInterval(() => {
            timeLeft--;
            timerDisplay.textContent = timeLeft;
            
            if (timeLeft <= 3) {
                timerDisplay.classList.add('danger');
            }
            
            if (timeLeft <= 0) {
                clearInterval(timer);
                eliminatePlayer('BOOM! 💥 Tempo esgotado!');
            }
        }, 1000);
    }

    function submitAnswerForVoting() {
        const answer = answerInput.value.trim().toUpperCase();

        if (answer.length < 1) return; // Não faz nada se estiver vazio

        // Pausa o timer
        clearInterval(timer); 

        // 1. Validação automática da LETRA
        if (!answer.startsWith(currentLetter)) {
            messageDisplay.textContent = `Errado! Tem que começar com a letra "${currentLetter}"!`;
            messageDisplay.style.color = 'red';
            // Deixa o jogador tentar de novo, reiniciando o timer
            resumeTimer();
            return;
        }

        // 2. Se a letra está certa, vai para votação manual
        answerInput.disabled = true;
        submitAnswerBtn.disabled = true;
        messageDisplay.textContent = '';
        
        const currentPlayer = players[currentPlayerIndex];
        answerToValidate.textContent = `"${answer}"`;
        voteArea.classList.remove('hidden');
        currentPlayerTurnEl.textContent = `Validando: ${currentPlayer.name}`;
    }

    function acceptAnswer() {
        voteArea.classList.add('hidden');
        messageDisplay.textContent = `Resposta aceita! Próximo...`;
        messageDisplay.style.color = 'green';
        
        setTimeout(nextTurn, 1000); // Passa o turno
    }

    // FUNÇÃO ATUALIZADA
    function rejectAnswer() {
        // Apenas avisa, esconde a votação e continua o timer
        messageDisplay.textContent = 'Resposta Inválida! Tente de novo!';
        messageDisplay.style.color = 'red';
        voteArea.classList.add('hidden');
        
        // Reativa os controles para o jogador
        answerInput.disabled = false;
        submitAnswerBtn.disabled = false;
        answerInput.focus();

        // Reinicia o timer DE ONDE PAROU
        resumeTimer();
    }

    // NOVA FUNÇÃO: Reinicia o timer com o 'timeLeft' que já existia
    function resumeTimer() {
        // Checagem de segurança caso o tempo tenha acabado durante a votação (raro)
        if (timeLeft <= 0) {
            eliminatePlayer('BOOM! 💥 Tempo esgotado!');
        } else {
            startTimer(); // Chama o startTimer, que usará o 'timeLeft' global
        }
    }

    function eliminatePlayer(message) {
        const player = players[currentPlayerIndex];
        player.inRound = false;
        messageDisplay.textContent = `${player.name} está fora da rodada! (${message})`;
        messageDisplay.style.color = 'red';
        
        document.getElementById(`score-${player.name}`).classList.add('eliminated');

        answerInput.disabled = true;
        submitAnswerBtn.disabled = true;
        voteArea.classList.add('hidden');

        setTimeout(nextTurn, 1500);
    }

    function endRound(winner) {
        answerInput.disabled = true;
        submitAnswerBtn.disabled = true;
        spinBtn.disabled = false; 
        currentPlayerTurnEl.textContent = 'Rodada Encerrada!';
        timerDisplay.textContent = '-';
        voteArea.classList.add('hidden'); 

        if (winner) {
            winner.score += POINTS_PER_ROUND;
            messageDisplay.textContent = `${winner.name} venceu a rodada e ganhou ${POINTS_PER_ROUND} pontos!`;
            updateScoreboard();

            if (winner.score >= POINTS_TO_WIN) {
                // Adiciona ao Hall da Fama ANTES de resetar
                addWinnerToHallOfFame(winner.name);
                
                setTimeout(() => { 
                    alert(`FIM DE JOGO! ${winner.name} venceu com ${winner.score} pontos!`);
                    resetGame();
                }, 1000);
            }
        } else {
            messageDisplay.textContent = 'Ninguém venceu esta rodada!';
        }
    }
    
    function resetGame() {
        // Não reseta os Temas ou o Hall da Fama
        players = [];
        setupScreen.classList.add('active');
        gameScreen.classList.remove('active');
        playerList.innerHTML = '';
        startGameBtn.disabled = true;
        spinBtn.disabled = false;
        answerInput.disabled = true;
        submitAnswerBtn.disabled = true;
        currentLetterEl.textContent = '?';
        currentThemeEl.textContent = 'TEMA';
        voteArea.classList.add('hidden');
    }

    // --- FUNÇÕES DO HALL DA FAMA (localStorage) ---

    function loadHallOfFame() {
        const storedWinners = localStorage.getItem('adedonhaHallOfFame');
        if (storedWinners) {
            hallOfFame = JSON.parse(storedWinners);
        }
        updateHallOfFameDisplay();
    }

    function updateHallOfFameDisplay() {
        hallOfFameList.innerHTML = '';
        if (hallOfFame.length === 0) {
            hallOfFameList.innerHTML = '<li>(Ninguém venceu ainda)</li>';
        } else {
            hallOfFame.forEach(name => {
                const li = document.createElement('li');
                li.textContent = name;
                hallOfFameList.appendChild(li);
            });
        }
    }

    function addWinnerToHallOfFame(winnerName) {
        // Adiciona o novo vencedor no início
        hallOfFame.unshift(winnerName);
        
        // Mantém apenas os 4 últimos
        if (hallOfFame.length > 4) {
            hallOfFame.pop(); // Remove o 5º (mais antigo)
        }
        
        // Salva no localStorage
        localStorage.setItem('adedonhaHallOfFame', JSON.stringify(hallOfFame));
        
        // Atualiza a tela de setup (mesmo que escondida)
        updateHallOfFameDisplay();
    }
});