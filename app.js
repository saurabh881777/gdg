/* ==========================================================================
   AKI-CRICKET - CORE ORCHESTRATION & ROUTING ENGINE
   Manages application screens, SVGs, audio triggers, and the gameplay loop.
   ========================================================================== */

import { sound } from './sound.js';
import { db } from './database.js';
import { ai, OFFLINE_DATABASE } from './ai-engine.js';

// --- State Variables ---
let currentScreen = 'screen-landing';
let playerName = "";
let activeCategory = "Player";
let questionCount = 0;
let questionHistory = [];
let streakCount = 0;
let gameSeconds = 0;
let timerInterval = null;
let currentAkiResponse = null; // Holds active question object
let isGeminiActive = false;

// --- DOM Selector Elements ---
const elements = {
    screens: document.querySelectorAll('.screen'),
    playerNameInput: document.getElementById('player-name'),
    categoryBtns: document.querySelectorAll('.category-btn'),
    btnStartGame: document.getElementById('btn-start-game'),
    btnHome: document.getElementById('btn-home'),
    
    // Header controls
    headerStreakVal: document.getElementById('header-streak-val'),
    headerStreakContainer: document.getElementById('header-streak-container'),
    btnShowLeaderboard: document.getElementById('btn-show-leaderboard'),
    btnShowSettings: document.getElementById('btn-show-settings'),
    
    // Gameplay screen
    hudQuestionNumber: document.getElementById('hud-question-number'),
    questionProgressBar: document.getElementById('question-progress-bar'),
    hudGameTimer: document.getElementById('hud-game-timer'),
    akiQuestionText: document.getElementById('aki-question-text'),
    akiCharacterBox: document.getElementById('aki-character-box'),
    akiSvgWrapper: document.getElementById('aki-svg-wrapper'),
    answersGrid: document.querySelector('.answers-grid'),
    btnUndo: document.getElementById('btn-undo'),
    btnToggleHistory: document.getElementById('btn-toggle-history'),
    historyCount: document.getElementById('history-count'),
    historyOverlay: document.getElementById('history-overlay'),
    historyDrawer: document.getElementById('history-drawer'),
    btnCloseHistory: document.getElementById('btn-close-history'),
    historyListContainer: document.getElementById('history-list-container'),
    
    // Guessing screen
    guessCard3D: document.getElementById('guess-card-3d'),
    btnRevealGuess: document.getElementById('btn-reveal-guess'),
    guessCardCategory: document.getElementById('guess-card-category'),
    guessCardEmoji: document.getElementById('guess-card-emoji'),
    guessCardName: document.getElementById('guess-card-name'),
    guessCardDesc: document.getElementById('guess-card-desc'),
    guessCardConfidence: document.getElementById('guess-card-confidence'),
    guessCardQCount: document.getElementById('guess-card-qcount'),
    guessFeedbackActions: document.getElementById('guess-feedback-actions'),
    btnGuessCorrect: document.getElementById('btn-guess-correct'),
    btnGuessWrong: document.getElementById('btn-guess-wrong'),
    
    // Game Over screen
    gameoverResultTitle: document.getElementById('gameover-result-title'),
    gameoverAkiSvg: document.getElementById('gameover-aki-svg'),
    gameoverDialogue: document.getElementById('gameover-dialogue'),
    learningContainer: document.getElementById('learning-container'),
    correctEntityName: document.getElementById('correct-entity-name'),
    correctEntityDesc: document.getElementById('correct-entity-desc'),
    btnSubmitKnowledge: document.getElementById('btn-submit-knowledge'),
    summaryPlayerName: document.getElementById('summary-player-name'),
    summaryCategory: document.getElementById('summary-category'),
    summaryQuestions: document.getElementById('summary-questions'),
    summaryDuration: document.getElementById('summary-duration'),
    summaryMood: document.getElementById('summary-mood'),
    summaryStreak: document.getElementById('summary-streak'),
    btnRestart: document.getElementById('btn-restart'),
    btnSummaryLeaderboard: document.getElementById('btn-summary-leaderboard'),
    
    // Leaderboard screen
    leaderboardBody: document.getElementById('leaderboard-body'),
    chartWinRate: document.getElementById('chart-winrate-container'),
    chartCategories: document.getElementById('chart-categories-container'),
    globalTotalMatches: document.getElementById('global-total-matches'),
    globalAvgQuestions: document.getElementById('global-avg-questions'),
    globalLearningRecords: document.getElementById('global-learning-records'),
    btnLeaderboardBack: document.getElementById('btn-leaderboard-back'),
    tabBtns: document.querySelectorAll('.tab-btn'),
    tabContents: document.querySelectorAll('.tab-content'),
    
    // Settings modal
    modalSettings: document.getElementById('modal-settings'),
    btnCloseSettings: document.getElementById('btn-close-settings'),
    geminiApiKeyInput: document.getElementById('gemini-api-key'),
    btnToggleGeminiKey: document.getElementById('btn-toggle-gemini-key'),
    geminiStatusDot: document.getElementById('gemini-status-dot'),
    geminiStatusText: document.getElementById('gemini-status-text'),
    btnTestGemini: document.getElementById('btn-test-gemini'),
    btnSaveSettings: document.getElementById('btn-save-settings'),
    
    // Firebase credentials inputs
    firebaseSyncEnable: document.getElementById('firebase-sync-enable'),
    firebaseCredentialsInputs: document.getElementById('firebase-credentials-inputs'),
    fbApiKey: document.getElementById('fb-api-key'),
    fbAuthDomain: document.getElementById('fb-auth-domain'),
    fbProjectId: document.getElementById('fb-project-id'),
    fbAppId: document.getElementById('fb-app-id'),
    soundSfxEnable: document.getElementById('sound-sfx-enable')
};

// --- Aki Character Expression Vectors ---
const AKI_SVGS = {
    Pensive: `
        <svg viewBox="0 0 100 100" width="100%" height="100%" class="avatar-bounce">
            <!-- Pensive Aki / Thinking Genie -->
            <defs>
                <radialGradient id="aura-pens" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stop-color="#00e5ff" stop-opacity="0.3"/>
                    <stop offset="100%" stop-color="#000" stop-opacity="0"/>
                </radialGradient>
            </defs>
            <circle cx="50" cy="50" r="45" fill="url(#aura-pens)"/>
            <!-- Head & Turban -->
            <path d="M30 45 C30 20, 70 20, 70 45 C70 58, 30 58, 30 45 Z" fill="#0d1f3d" stroke="#00e5ff" stroke-width="2"/>
            <path d="M35 25 C45 10, 55 10, 65 25" fill="none" stroke="#ffd700" stroke-width="3" stroke-linecap="round"/>
            <circle cx="50" cy="12" r="5" fill="#ffd700"/>
            <!-- Face -->
            <path d="M35 48 C35 62, 65 62, 65 48" fill="#152b52" stroke="#00e5ff" stroke-width="1.5"/>
            <!-- Glowing Eyes -->
            <ellipse cx="44" cy="40" rx="4" ry="2" fill="#00e5ff"/>
            <ellipse cx="56" cy="40" rx="4" ry="2" fill="#00e5ff"/>
            <path d="M40 35 L48 37" stroke="#00e5ff" stroke-width="2" stroke-linecap="round"/>
            <path d="M60 35 L52 37" stroke="#00e5ff" stroke-width="2" stroke-linecap="round"/>
            <!-- Thinking Hand -->
            <path d="M45 65 C45 58, 55 58, 55 65 L52 75 L48 75 Z" fill="#1d3e75" stroke="#00e5ff" stroke-width="1.5"/>
            <!-- Spinning gear of cricket ball -->
            <circle cx="20" cy="30" r="6" fill="#ff3366" stroke="#fff" stroke-dasharray="2" stroke-width="1.5"/>
        </svg>
    `,
    Cocky: `
        <svg viewBox="0 0 100 100" width="100%" height="100%" class="avatar-pulse">
            <!-- Cocky Aki -->
            <defs>
                <radialGradient id="aura-cocky" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stop-color="#ffd700" stop-opacity="0.3"/>
                    <stop offset="100%" stop-color="#000" stop-opacity="0"/>
                </radialGradient>
            </defs>
            <circle cx="50" cy="50" r="45" fill="url(#aura-cocky)"/>
            <!-- Head & Turban -->
            <path d="M30 45 C30 20, 70 20, 70 45 C70 58, 30 58, 30 45 Z" fill="#0d1f3d" stroke="#ffd700" stroke-width="2"/>
            <polygon points="40,16 50,6 60,16 55,20 45,20" fill="#ffd700"/>
            <!-- Face -->
            <path d="M35 48 C35 62, 65 62, 65 48" fill="#152b52" stroke="#ffd700" stroke-width="1.5"/>
            <!-- Cool Sunglasses -->
            <path d="M36 38 L48 38 L45 44 L38 44 Z" fill="#000" stroke="#ffd700" stroke-width="1.5"/>
            <path d="M64 38 L52 38 L55 44 L62 44 Z" fill="#000" stroke="#ffd700" stroke-width="1.5"/>
            <line x1="48" y1="39" x2="52" y2="39" stroke="#ffd700" stroke-width="2"/>
            <!-- Smirk Mouth -->
            <path d="M42 52 Q50 56 58 50" fill="none" stroke="#ffd700" stroke-width="2.5" stroke-linecap="round"/>
        </svg>
    `,
    Panicked: `
        <svg viewBox="0 0 100 100" width="100%" height="100%" class="avatar-shake">
            <!-- Panicked Aki -->
            <defs>
                <radialGradient id="aura-pan" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stop-color="#ff3366" stop-opacity="0.3"/>
                    <stop offset="100%" stop-color="#000" stop-opacity="0"/>
                </radialGradient>
            </defs>
            <circle cx="50" cy="50" r="45" fill="url(#aura-pan)"/>
            <!-- Head & Turban -->
            <path d="M30 48 C30 23, 70 23, 70 48 C70 61, 30 61, 30 48 Z" fill="#0d1f3d" stroke="#ff3366" stroke-width="2"/>
            <circle cx="50" cy="18" r="4" fill="#ff3366"/>
            <!-- Face -->
            <path d="M35 50 C35 64, 65 64, 65 50" fill="#152b52" stroke="#ff3366" stroke-width="1.5"/>
            <!-- Shocked Eyes -->
            <circle cx="42" cy="40" r="6" fill="#fff" stroke="#ff3366" stroke-width="1.5"/>
            <circle cx="42" cy="40" r="2.5" fill="#000"/>
            <circle cx="58" cy="40" r="6" fill="#fff" stroke="#ff3366" stroke-width="1.5"/>
            <circle cx="58" cy="40" r="2.5" fill="#000"/>
            <!-- Sweating drops -->
            <path d="M32 30 Q30 35 28 34" fill="none" stroke="#00e5ff" stroke-width="2" stroke-linecap="round"/>
            <path d="M68 30 Q70 35 72 34" fill="none" stroke="#00e5ff" stroke-width="2" stroke-linecap="round"/>
            <!-- Open mouth -->
            <ellipse cx="50" cy="52" rx="4" ry="6" fill="#000" stroke="#ff3366" stroke-width="1.5"/>
        </svg>
    `,
    Triumphant: `
        <svg viewBox="0 0 100 100" width="100%" height="100%" class="avatar-bounce">
            <!-- Triumphant Aki / Genie -->
            <defs>
                <radialGradient id="aura-tri" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stop-color="#39ff14" stop-opacity="0.3"/>
                    <stop offset="100%" stop-color="#000" stop-opacity="0"/>
                </radialGradient>
            </defs>
            <circle cx="50" cy="50" r="45" fill="url(#aura-tri)"/>
            <!-- Head & Turban -->
            <path d="M30 45 C30 20, 70 20, 70 45 C70 58, 30 58, 30 45 Z" fill="#0d1f3d" stroke="#39ff14" stroke-width="2"/>
            <path d="M35 22 C45 5, 55 5, 65 22" fill="none" stroke="#ffd700" stroke-width="3" stroke-linecap="round"/>
            <circle cx="50" cy="8" r="6" fill="#ffd700"/>
            <!-- Face -->
            <path d="M35 48 C35 62, 65 62, 65 48" fill="#152b52" stroke="#39ff14" stroke-width="1.5"/>
            <!-- Sparkly Star Eyes -->
            <polygon points="43,33 45,38 50,40 45,42 43,47 41,42 36,40 41,38" fill="#ffd700"/>
            <polygon points="57,33 59,38 64,40 59,42 57,47 55,42 50,40 55,38" fill="#ffd700"/>
            <!-- Wide Happy Smile -->
            <path d="M38 50 Q50 62 62 50" fill="none" stroke="#39ff14" stroke-width="3.5" stroke-linecap="round"/>
        </svg>
    `,
    Defeated: `
        <svg viewBox="0 0 100 100" width="100%" height="100%" class="avatar-dizzy">
            <!-- Defeated Aki -->
            <defs>
                <radialGradient id="aura-def" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stop-color="#8b9bb4" stop-opacity="0.2"/>
                    <stop offset="100%" stop-color="#000" stop-opacity="0"/>
                </radialGradient>
            </defs>
            <circle cx="50" cy="50" r="45" fill="url(#aura-def)"/>
            <!-- Head & Turban -->
            <path d="M30 48 C30 23, 70 23, 70 48 C70 61, 30 61, 30 48 Z" fill="#0d1f3d" stroke="#8b9bb4" stroke-width="2"/>
            <!-- Face -->
            <path d="M35 50 C35 64, 65 64, 65 50" fill="#152b52" stroke="#8b9bb4" stroke-width="1.5"/>
            <!-- Dizzy Spiral Eyes -->
            <path d="M37 40 A3 3 0 1 0 43 40 A3 3 0 1 0 37 40" fill="none" stroke="#8b9bb4" stroke-width="2"/>
            <path d="M57 40 A3 3 0 1 0 63 40 A3 3 0 1 0 57 40" fill="none" stroke="#8b9bb4" stroke-width="2"/>
            <!-- Sad Mouth -->
            <path d="M42 55 Q50 50 58 55" fill="none" stroke="#ff3366" stroke-width="2.5" stroke-linecap="round"/>
            <!-- Crashing ball / Broken wickets -->
            <line x1="8" y1="20" x2="22" y2="35" stroke="#ff3366" stroke-width="2" stroke-linecap="round"/>
            <line x1="22" y1="20" x2="8" y2="35" stroke="#ff3366" stroke-width="2" stroke-linecap="round"/>
        </svg>
    `
};

// --- Initialization & Bootstrapping ---

document.addEventListener('DOMContentLoaded', () => {
    // Load config from settings
    applyStoredConfig();
    updateGlobalDashboardHUD();
    
    // Bind Event Listeners
    bindEvents();
});

function applyStoredConfig() {
    // Set API Key
    if (db.config.geminiKey) {
        elements.geminiApiKeyInput.value = db.config.geminiKey;
        isGeminiActive = true;
        updateGeminiStatusUI(true, "Gemini Flash Live Connection Active");
    } else {
        isGeminiActive = false;
        updateGeminiStatusUI(false, "Using Local Offline Decision Tree");
    }

    // Set Sound
    sound.setEnabled(db.config.soundSFX);
    elements.soundSfxEnable.checked = db.config.soundSFX;

    // Set Firebase sync checkbox and section
    elements.firebaseSyncEnable.checked = db.config.firebaseSync;
    if (db.config.firebaseSync) {
        elements.firebaseCredentialsInputs.style.display = 'block';
        if (db.config.firebaseCredentials) {
            elements.fbApiKey.value = db.config.firebaseCredentials.apiKey || "";
            elements.fbAuthDomain.value = db.config.firebaseCredentials.authDomain || "";
            elements.fbProjectId.value = db.config.firebaseCredentials.projectId || "";
            elements.fbAppId.value = db.config.firebaseCredentials.appId || "";
        }
    } else {
        elements.firebaseCredentialsInputs.style.display = 'none';
    }
}

// --- Dynamic Screen Navigation ---

function showScreen(screenId) {
    sound.playClick();
    
    // Hide active screens, show targeted screen
    elements.screens.forEach(scr => {
        scr.classList.remove('active');
    });
    
    const target = document.getElementById(screenId);
    if (target) {
        target.classList.add('active');
        currentScreen = screenId;
    }
    
    // Custom triggers based on views
    if (screenId === 'screen-landing') {
        updateGlobalDashboardHUD();
    } else if (screenId === 'screen-leaderboard') {
        renderLeaderboard();
        renderAnalyticsCharts();
    }
}

// --- HUD Stats Controller ---

async function updateGlobalDashboardHUD() {
    const stats = await db.getStats();
    
    // Set landing page numbers
    elements.landingStatTotal.textContent = stats.totalGames;
    const winRate = stats.totalGames > 0 ? Math.round((stats.aiWins / stats.totalGames) * 100) : 0;
    elements.landingStatWinrate.textContent = `${winRate}%`;
    
    const leaderboard = await db.getLeaderboard();
    const bestStreak = leaderboard.length > 0 ? leaderboard[0].bestStreak : 0;
    elements.landingStatStreak.textContent = bestStreak;
    
    // Update head streak
    if (streakCount > 0) {
        elements.headerStreakContainer.style.display = 'flex';
        elements.headerStreakVal.textContent = streakCount;
    } else {
        elements.headerStreakContainer.style.display = 'none';
    }
}

// --- Gameplay Action Logic ---

async function startGame() {
    playerName = elements.playerNameInput.value.trim();
    if (!playerName) return;

    sound.playChime();
    
    // Reset Gameplay states
    questionCount = 0;
    questionHistory = [];
    gameSeconds = 0;
    
    // Reset AI Engine state
    ai.startSession(activeCategory);
    
    // Render setup
    elements.hudQuestionNumber.textContent = `1 / 15`;
    elements.questionProgressBar.style.width = `6.67%`;
    elements.btnUndo.disabled = true;
    elements.historyCount.textContent = "0";
    elements.historyListContainer.innerHTML = `<div class="empty-history">No queries recorded yet.</div>`;
    
    // Start game duration timer
    startTimer();
    
    // Switch to gameplay view
    showScreen('screen-gameplay');
    
    // Pull first question
    await fetchNextQuestion();
}

function startTimer() {
    if (timerInterval) clearInterval(timerInterval);
    elements.hudGameTimer.textContent = "00:00";
    
    timerInterval = setInterval(() => {
        gameSeconds++;
        const mins = String(Math.floor(gameSeconds / 60)).padStart(2, '0');
        const secs = String(gameSeconds % 60).padStart(2, '0');
        elements.hudGameTimer.textContent = `${mins}:${secs}`;
        
        // Dynamic panic state if timer exceeds 90s
        if (gameSeconds > 90 && currentAkiResponse && currentAkiResponse.mood !== 'Panicked' && !currentAkiResponse.readyToGuess) {
            currentAkiResponse.mood = 'Panicked';
            updateAkiAesthetics('Panicked', currentAkiResponse.question);
        }
    }, 1000);
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

// Fetch Next Question from AI Engine (Live or Local Offline)
async function fetchNextQuestion() {
    // Show AI thinking state
    elements.akiQuestionText.innerHTML = `<span class="loading-dots">Aki is reading the cricket pitch...<span>`;
    updateAkiAesthetics('Pensive');

    if (isGeminiActive && db.config.geminiKey) {
        try {
            const res = await ai.getNextGeminiQuestion(db.config.geminiKey, activeCategory, questionHistory, questionCount);
            handleAIResponse(res);
            return;
        } catch (e) {
            console.warn("Gemini connection error, auto-routing to Offline Engine.", e);
        }
    }
    
    // Fallback Offline tree engine
    const res = ai.getNextOfflineQuestion(activeCategory);
    handleAIResponse(res);
}

function handleAIResponse(res) {
    currentAkiResponse = res;
    
    // If AI is ready to make a guess
    if (res.readyToGuess) {
        stopTimer();
        goToGuessScreen(res.guess, res.confidence);
        return;
    }
    
    // Normal question state
    questionCount++;
    elements.hudQuestionNumber.textContent = `${questionCount} / 15`;
    elements.questionProgressBar.style.width = `${(questionCount / 15) * 100}%`;
    
    updateAkiAesthetics(res.mood || 'Pensive', res.question);
}

function updateAkiAesthetics(mood, text = "") {
    if (text) {
        elements.akiQuestionText.textContent = text;
    }
    
    // Inject respective mood SVG
    const svgContent = AKI_SVGS[mood] || AKI_SVGS.Pensive;
    elements.akiSvgWrapper.innerHTML = svgContent;
    
    // Modify CSS class glow on container card
    elements.akiCharacterBox.classList.remove('glow-green', 'glow-gold', 'glow-red', 'glow-cyan');
    if (mood === 'Cocky') elements.akiCharacterBox.classList.add('glow-gold');
    else if (mood === 'Panicked') elements.akiCharacterBox.classList.add('glow-red');
    else if (mood === 'Triumphant') elements.akiCharacterBox.classList.add('glow-green');
    else elements.akiCharacterBox.classList.add('glow-cyan');
}

// --- Submit Answer & Update Deciders ---

async function submitAnswer(answer) {
    if (!currentAkiResponse) return;
    
    sound.playClick();
    
    // Record history
    const historyItem = {
        question: currentAkiResponse.question,
        answer: answer,
        tag: currentAkiResponse.tag
    };
    questionHistory.push(historyItem);
    
    // Enable undo
    elements.btnUndo.disabled = false;
    
    // Apply parameters locally if in offline mode
    if (!isGeminiActive || !db.config.geminiKey) {
        ai.applyAnswerToOfflinePool(answer, currentAkiResponse.tag);
    }
    
    // Update history drawer UI
    elements.historyCount.textContent = questionHistory.length;
    renderHistoryDrawer();
    
    // Check if max question limit (15) has been reached
    if (questionCount >= 15) {
        stopTimer();
        
        // Forced final guess
        let finalGuess = null;
        if (!isGeminiActive || !db.config.geminiKey) {
            // Offline Guess
            finalGuess = ai.activePool[0] || OFFLINE_DATABASE[activeCategory][0];
        } else {
            // Live final guess query
            elements.akiQuestionText.innerHTML = `<span class="loading-dots">Calculating final match projection...</span>`;
            try {
                const res = await ai.getNextGeminiQuestion(db.config.geminiKey, activeCategory, questionHistory, questionCount);
                finalGuess = res.guess || OFFLINE_DATABASE[activeCategory][0];
            } catch (e) {
                finalGuess = OFFLINE_DATABASE[activeCategory][0];
            }
        }
        
        goToGuessScreen(finalGuess, 50);
        return;
    }
    
    // Continue gameplay cycle
    await fetchNextQuestion();
}

function undoLastAnswer() {
    if (questionHistory.length === 0) return;
    
    sound.playClick();
    
    // Pop last item
    questionHistory.pop();
    questionCount = Math.max(0, questionCount - 2); // Decrement count by 2 because fetchNextQuestion will increment by 1
    
    // Re-initialize decision tree pool to rebuild filter bounds offline
    if (!isGeminiActive || !db.config.geminiKey) {
        ai.startSession(activeCategory);
        questionHistory.forEach(h => {
            ai.applyAnswerToOfflinePool(h.answer, h.tag);
            questionCount++;
        });
    } else {
        questionCount = questionHistory.length;
    }
    
    // Reset HUDs
    elements.btnUndo.disabled = questionHistory.length === 0;
    elements.historyCount.textContent = questionHistory.length;
    renderHistoryDrawer();
    
    // Re-trigger question loading
    fetchNextQuestion();
}

// --- History Drawer Rendering ---

function renderHistoryDrawer() {
    if (questionHistory.length === 0) {
        elements.historyListContainer.innerHTML = `<div class="empty-history">No queries recorded yet.</div>`;
        return;
    }
    
    elements.historyListContainer.innerHTML = "";
    questionHistory.forEach((h, idx) => {
        const item = document.createElement('div');
        item.className = 'history-item';
        
        const ansName = h.answer.toUpperCase().replace("-", " ");
        let ansClass = h.answer;
        
        item.innerHTML = `
            <div class="hist-q">Q${idx + 1}: ${h.question}</div>
            <div class="hist-a">
                <span>Response:</span>
                <span class="hist-a-val ${ansClass}">${ansName}</span>
            </div>
        `;
        elements.historyListContainer.appendChild(item);
    });
}

// --- Guess Screen Controls ---

function goToGuessScreen(guess, confidence) {
    showScreen('screen-guessing');
    
    // Pre-reveal styling reset (Unflipped)
    elements.guessCard3D.classList.remove('flipped');
    elements.guessFeedbackActions.style.display = 'none';
    elements.btnRevealGuess.style.display = 'block';
    
    // Set guess specifications
    elements.guessCardCategory.textContent = activeCategory.toUpperCase();
    elements.guessCardEmoji.textContent = guess.emoji || "🏏";
    elements.guessCardName.textContent = guess.name || "Unknown Cricket Icon";
    elements.guessCardDesc.textContent = guess.description || "A cricket element that is stored deep inside the history vaults.";
    elements.guessCardConfidence.textContent = `${confidence || 85}%`;
    elements.guessCardQCount.textContent = questionCount;
    
    // Keep active guess reference globally
    elements.guessCard3D.dataset.guessName = guess.name;
    elements.guessCard3D.dataset.guessDesc = guess.description;
    elements.guessCard3D.dataset.guessEmoji = guess.emoji;
}

function revealGuess() {
    sound.playClick();
    
    // Stop any click noise, start stadium drumroll synthesis!
    sound.startDrumroll();
    
    elements.btnRevealGuess.style.display = 'none';
    
    // Dynamic timed card spin reveal
    setTimeout(() => {
        sound.stopDrumroll();
        sound.playChime();
        elements.guessCard3D.classList.add('flipped');
        
        // Delay action feedback show slightly
        setTimeout(() => {
            elements.guessFeedbackActions.style.display = 'block';
        }, 600);
    }, 1800);
}

// --- Game Over Scorecards ---

async function handleGuessFeedback(isCorrect) {
    // Play sound fanfares
    if (isCorrect) {
        sound.playWin();
        streakCount++;
    } else {
        sound.playLoss();
        streakCount = 0;
    }
    
    // Record results in local storage & cloud Firestore
    const currentTimerVal = elements.hudGameTimer.textContent;
    const finalScore = {
        winner: isCorrect ? 'ai' : 'player',
        category: activeCategory,
        questionsCount: questionCount,
        duration: currentTimerVal,
        timestamp: Date.now()
    };
    
    // Record statistics and player leaderboard entries
    await db.recordGameResult(finalScore);
    await db.recordPlayerScore(playerName, streakCount, !isCorrect);
    
    // Render Game Over aesthetics
    showScreen('screen-gameover');
    
    const cardName = elements.guessCard3D.dataset.guessName;
    elements.gameoverAkiSvg.innerHTML = isCorrect ? AKI_SVGS.Triumphant : AKI_SVGS.Defeated;
    
    const containerHeader = document.querySelector('.gameover-header');
    containerHeader.classList.remove('won', 'lost');
    
    if (isCorrect) {
        containerHeader.classList.add('won');
        elements.gameoverResultTitle.textContent = "AI VICTORY";
        elements.gameoverDialogue.textContent = `Haha! My digital cricket network is flawless! I easily deciphered that you were thinking of: "${cardName}"!`;
        elements.learningContainer.style.display = 'none';
    } else {
        containerHeader.classList.add('lost');
        elements.gameoverResultTitle.textContent = "PLAYER VICTORY";
        elements.gameoverDialogue.textContent = `Aargh! My databases failed to spot the boundary! You beat me! What in the world were you thinking of?`;
        
        // Show AI learning form panel
        elements.learningContainer.style.display = 'block';
        elements.correctEntityName.value = "";
        elements.correctEntityDesc.value = "";
    }
    
    // Set scorecard numbers
    elements.summaryPlayerName.textContent = playerName;
    elements.summaryCategory.textContent = activeCategory;
    elements.summaryQuestions.textContent = `${questionCount} / 15`;
    elements.summaryDuration.textContent = currentTimerVal;
    elements.summaryMood.textContent = isCorrect ? "Triumphant" : "Defeated";
    elements.summaryStreak.textContent = `${streakCount} 🔥`;
    
    // Refresh landing dashboard HUD stats
    updateGlobalDashboardHUD();
}

async function submitKnowledge() {
    const correctName = elements.correctEntityName.value.trim();
    const correctDesc = elements.correctEntityDesc.value.trim();
    
    if (!correctName || !correctDesc) return;
    
    sound.playChime();
    
    const entry = {
        name: correctName,
        description: correctDesc,
        category: activeCategory,
        questionHistory: questionHistory
    };
    
    await db.recordLearningEntry(entry);
    
    elements.learningContainer.innerHTML = `
        <div style="text-align: center; color: var(--neon-green); padding: 10px;">
            <h4>🏆 Cricket Knowledge Injected!</h4>
            <p style="margin-top: 4px; font-size: 0.75rem;">Aki has added "${correctName}" to his central memory tree. I will not lose next time!</p>
        </div>
    `;
}

// --- Leaderboard & Analytics SVG Rendering ---

async function renderLeaderboard() {
    elements.leaderboardBody.innerHTML = "<tr><td colspan='5' style='text-align:center;'>Scanning standings...</td></tr>";
    
    const board = await db.getLeaderboard();
    elements.leaderboardBody.innerHTML = "";
    
    if (board.length === 0) {
        elements.leaderboardBody.innerHTML = "<tr><td colspan='5' style='text-align:center;'>No standings recorded yet. Be the first!</td></tr>";
        return;
    }
    
    board.forEach((player, idx) => {
        const row = document.createElement('tr');
        const rank = idx + 1;
        
        row.innerHTML = `
            <td><span class="rank-glow rank-${rank}">${rank}</span></td>
            <td><strong>${player.name}</strong></td>
            <td><span style="color:var(--gold); font-weight:700;">${player.bestStreak} 🔥</span></td>
            <td><span style="color:var(--neon-green);">${player.gamesWon}</span></td>
            <td><span style="color:var(--neon-red);">${player.gamesLost}</span></td>
        `;
        elements.leaderboardBody.appendChild(row);
    });
}

async function renderAnalyticsCharts() {
    const stats = await db.getStats();
    
    // Set numbers
    elements.globalTotalMatches.textContent = stats.totalGames;
    elements.globalAvgQuestions.textContent = stats.avgQuestions;
    elements.globalLearningRecords.textContent = db.getLearningCount();

    // 1. Render Pie/Donut Chart for AI Win Ratio
    const aiWins = stats.aiWins;
    const playerWins = stats.playerWins;
    const total = stats.totalGames;
    
    if (total === 0) {
        elements.chartWinRate.innerHTML = `<div style="font-size:0.8rem; color:var(--text-secondary);">No match records. Play a game first!</div>`;
        elements.chartCategories.innerHTML = `<div style="font-size:0.8rem; color:var(--text-secondary);">No match records. Play a game first!</div>`;
        return;
    }

    const aiPercent = Math.round((aiWins / total) * 100);
    const playerPercent = 100 - aiPercent;
    
    // Calculate circular stroke offset
    const radius = 35;
    const circ = 2 * Math.PI * radius; // ~219.9
    const aiOffset = circ - (aiWins / total) * circ;

    elements.chartWinRate.innerHTML = `
        <svg viewBox="0 0 100 100" width="120" height="120">
            <!-- Background track -->
            <circle cx="50" cy="50" r="${radius}" fill="none" stroke="rgba(255,51,102,0.2)" stroke-width="12"/>
            <!-- AI Win segment (Cyan) -->
            <circle cx="50" cy="50" r="${radius}" fill="none" stroke="var(--neon-cyan)" stroke-width="12"
                    stroke-dasharray="${circ}" stroke-dashoffset="${aiOffset}"
                    transform="rotate(-90 50 50)" stroke-linecap="round" style="filter: drop-shadow(0 0 4px var(--neon-cyan-glow))"/>
            <!-- Center Text -->
            <text x="50" y="47" font-family="'Orbitron', sans-serif" font-weight="700" font-size="12" fill="var(--neon-cyan)" text-anchor="middle">${aiPercent}%</text>
            <text x="50" y="60" font-family="sans-serif" font-size="6" fill="var(--text-secondary)" text-anchor="middle">AI Accuracy</text>
        </svg>
        <div class="legend" style="margin-left: 16px; font-size: 0.75rem; display:flex; flex-direction:column; gap:4px;">
            <div style="display:flex; align-items:center; gap:6px;"><span style="display:inline-block; width:10px; height:10px; border-radius:50%; background:var(--neon-cyan);"></span> AI Wins: ${aiWins}</div>
            <div style="display:flex; align-items:center; gap:6px;"><span style="display:inline-block; width:10px; height:10px; border-radius:50%; background:var(--neon-red);"></span> Player Wins: ${playerWins}</div>
        </div>
    `;

    // 2. Render Bar Chart for category distributions
    const cats = stats.categoryBreakdown || { Player: 0, Team: 0, Scenario: 0 };
    const maxVal = Math.max(1, cats.Player, cats.Team, cats.Scenario);

    const wP = (cats.Player / maxVal) * 80;
    const wT = (cats.Team / maxVal) * 80;
    const wS = (cats.Scenario / maxVal) * 80;

    elements.chartCategories.innerHTML = `
        <div style="width:100%; display:flex; flex-direction:column; gap:12px; font-size:0.75rem;">
            <!-- Player Bar -->
            <div>
                <div style="display:flex; justify-content:space-between; margin-bottom:4px;"><span>🏏 IPL Players</span><strong>${cats.Player}</strong></div>
                <div style="background:rgba(255,255,255,0.05); height:8px; border-radius:4px; overflow:hidden;">
                    <div style="width:${wP}%; height:100%; background:var(--neon-green); border-radius:4px; box-shadow:0 0 6px var(--neon-green-glow)"></div>
                </div>
            </div>
            <!-- Team Bar -->
            <div>
                <div style="display:flex; justify-content:space-between; margin-bottom:4px;"><span>🛡️ IPL Teams</span><strong>${cats.Team}</strong></div>
                <div style="background:rgba(255,255,255,0.05); height:8px; border-radius:4px; overflow:hidden;">
                    <div style="width:${wT}%; height:100%; background:var(--neon-cyan); border-radius:4px; box-shadow:0 0 6px var(--neon-cyan-glow)"></div>
                </div>
            </div>
            <!-- Scenario Bar -->
            <div>
                <div style="display:flex; justify-content:space-between; margin-bottom:4px;"><span>⚡ Match Scenarios</span><strong>${cats.Scenario}</strong></div>
                <div style="background:rgba(255,255,255,0.05); height:8px; border-radius:4px; overflow:hidden;">
                    <div style="width:${wS}%; height:100%; background:var(--gold); border-radius:4px; box-shadow:0 0 6px var(--gold-glow)"></div>
                </div>
            </div>
        </div>
    `;
}

// --- Settings & Modal Toggles ---

function saveConfigurations() {
    sound.playClick();
    
    const key = elements.geminiApiKeyInput.value.trim();
    const syncEnabled = elements.firebaseSyncEnable.checked;
    const sfxEnabled = elements.soundSfxEnable.checked;
    
    let fbCreds = null;
    if (syncEnabled) {
        fbCreds = {
            apiKey: elements.fbApiKey.value.trim(),
            authDomain: elements.fbAuthDomain.value.trim(),
            projectId: elements.fbProjectId.value.trim(),
            appId: elements.fbAppId.value.trim()
        };
    }

    db.saveConfig({
        geminiKey: key,
        firebaseSync: syncEnabled,
        firebaseCredentials: fbCreds,
        soundSFX: sfxEnabled
    });

    isGeminiActive = !!key;
    updateGeminiStatusUI(isGeminiActive, key ? "Gemini Flash Live Connection Active" : "Using Local Offline Decision Tree");
    sound.setEnabled(sfxEnabled);

    // Hide Modal
    elements.modalSettings.classList.remove('active');
}

async function testGeminiAPIKey() {
    sound.playClick();
    const key = elements.geminiApiKeyInput.value.trim();
    if (!key) {
        alert("Please enter a Gemini API Key first.");
        return;
    }

    elements.btnTestGemini.textContent = "Testing...";
    elements.btnTestGemini.disabled = true;

    try {
        const testHistory = [{ question: "Is the entity a player?", answer: "yes" }];
        const testResponse = await ai.getNextGeminiQuestion(key, "Player", testHistory, 1);
        if (testResponse) {
            elements.geminiStatusDot.className = "status-indicator status-success";
            elements.geminiStatusText.textContent = "Key Verified: Gemini 1.5 Flash Connected!";
            alert("Success! The Gemini Flash connection test was successful.");
        }
    } catch (e) {
        elements.geminiStatusDot.className = "status-indicator status-error";
        elements.geminiStatusText.textContent = "Key Error: Connection failed.";
        alert("Error: Failed to connect to Gemini API. Please check your key or internet access.");
    } finally {
        elements.btnTestGemini.textContent = "Test API Key";
        elements.btnTestGemini.disabled = false;
    }
}

function updateGeminiStatusUI(isActive, message) {
    if (isActive) {
        elements.geminiStatusDot.className = "status-indicator status-success";
        elements.geminiStatusText.textContent = message;
    } else {
        elements.geminiStatusDot.className = "status-indicator status-offline";
        elements.geminiStatusText.textContent = message;
    }
}

// --- Bind Event Listeners ---

function bindEvents() {
    // 1. Landing View Controls
    elements.categoryBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            sound.playClick();
            elements.categoryBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeCategory = btn.dataset.category;
        });
    });

    elements.btnStartGame.addEventListener('click', (e) => {
        const name = elements.playerNameInput.value.trim();
        if (name) {
            startGame();
        }
    });

    // 2. Answer Grid responses
    document.getElementById('btn-yes').addEventListener('click', () => submitAnswer('yes'));
    document.getElementById('btn-no').addEventListener('click', () => submitAnswer('no'));
    document.getElementById('btn-p-yes').addEventListener('click', () => submitAnswer('probably-yes'));
    document.getElementById('btn-p-no').addEventListener('click', () => submitAnswer('probably-no'));
    document.getElementById('btn-idk').addEventListener('click', () => submitAnswer('dont-know'));
    
    elements.btnUndo.addEventListener('click', undoLastAnswer);

    // 3. History drawer toggles
    elements.btnToggleHistory.addEventListener('click', () => {
        sound.playClick();
        elements.historyDrawer.classList.add('open');
        elements.historyOverlay.style.display = 'block';
        setTimeout(() => elements.historyOverlay.style.opacity = '1', 10);
    });

    const closeHistory = () => {
        sound.playClick();
        elements.historyDrawer.classList.remove('open');
        elements.historyOverlay.style.opacity = '0';
        setTimeout(() => elements.historyOverlay.style.display = 'none', 300);
    };
    elements.btnCloseHistory.addEventListener('click', closeHistory);
    elements.historyOverlay.addEventListener('click', closeHistory);

    // 4. Guess Screen reveal & responses
    elements.btnRevealGuess.addEventListener('click', revealGuess);
    elements.btnGuessCorrect.addEventListener('click', () => handleGuessFeedback(true));
    elements.btnGuessWrong.addEventListener('click', () => handleGuessFeedback(false));

    // 5. Game Over resets
    elements.btnRestart.addEventListener('click', () => showScreen('screen-landing'));
    elements.btnSummaryLeaderboard.addEventListener('click', () => showScreen('screen-leaderboard'));
    elements.btnSubmitKnowledge.addEventListener('click', submitKnowledge);

    // 6. Settings Modal toggles
    elements.btnShowSettings.addEventListener('click', () => {
        sound.playClick();
        applyStoredConfig(); // Load stored settings
        elements.modalSettings.classList.add('active');
    });

    const closeSettings = () => {
        sound.playClick();
        elements.modalSettings.classList.remove('active');
    };
    elements.btnCloseSettings.addEventListener('click', closeSettings);
    
    elements.btnToggleGeminiKey.addEventListener('click', () => {
        sound.playClick();
        const type = elements.geminiApiKeyInput.type === 'password' ? 'text' : 'password';
        elements.geminiApiKeyInput.type = type;
        elements.btnToggleGeminiKey.textContent = type === 'password' ? 'SHOW' : 'HIDE';
    });

    elements.firebaseSyncEnable.addEventListener('change', (e) => {
        elements.firebaseCredentialsInputs.style.display = e.target.checked ? 'block' : 'none';
    });

    elements.btnTestGemini.addEventListener('click', testGeminiAPIKey);
    elements.btnSaveSettings.addEventListener('click', saveConfigurations);

    // 7. Leaderboard Screen controls
    elements.btnShowLeaderboard.addEventListener('click', () => showScreen('screen-leaderboard'));
    elements.btnLeaderboardBack.addEventListener('click', () => showScreen('screen-landing'));
    elements.btnHome.addEventListener('click', () => showScreen('screen-landing'));

    // 8. Standings tabs
    elements.tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            sound.playClick();
            elements.tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            elements.tabContents.forEach(cont => {
                cont.classList.remove('active');
            });
            document.getElementById(btn.dataset.tab).classList.add('active');
        });
    });
}
