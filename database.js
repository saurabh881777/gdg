/* ==========================================================================
   AKI-CRICKET - DATA MANAGEMENT & CLOUD SYNC LAYER
   Handles LocalStorage persistence and dynamic Firebase Firestore sync.
   ========================================================================== */

class DatabaseLayer {
    constructor() {
        this.firebaseApp = null;
        this.db = null;
        this.config = this.loadConfig();
        this.localStats = this.loadLocalStats();
        this.localLeaderboard = this.loadLocalLeaderboard();
        this.localLearningDb = this.loadLocalLearningDb();
        
        // Dynamically initialize Firebase if configured
        if (this.config.firebaseSync && this.config.firebaseCredentials) {
            this.initFirebase();
        }
    }

    // --- Configurations & Settings ---

    loadConfig() {
        const defaultSettings = {
            geminiKey: "",
            firebaseSync: false,
            firebaseCredentials: null,
            soundSFX: true
        };
        const saved = localStorage.getItem("aki_cricket_settings");
        return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
    }

    saveConfig(newConfig) {
        this.config = { ...this.config, ...newConfig };
        localStorage.setItem("aki_cricket_settings", JSON.stringify(this.config));
        
        if (this.config.firebaseSync && this.config.firebaseCredentials) {
            this.initFirebase();
        } else {
            this.firebaseApp = null;
            this.db = null;
        }
    }

    // --- Dynamic Firebase Loader ---
    
    async initFirebase() {
        if (this.db) return true;
        const creds = this.config.firebaseCredentials;
        if (!creds || !creds.apiKey || !creds.projectId) return false;

        try {
            // Load Firebase Core & Firestore via CDN dynamically
            if (!window.firebase) {
                await this.loadCDN("https://www.gstatic.com/firebasejs/9.22.1/firebase-app-compat.js");
                await this.loadCDN("https://www.gstatic.com/firebasejs/9.22.1/firebase-firestore-compat.js");
            }

            if (window.firebase) {
                // Check if already initialized to prevent duplicate app errors
                if (!window.firebase.apps.length) {
                    this.firebaseApp = window.firebase.initializeApp(creds);
                } else {
                    this.firebaseApp = window.firebase.app();
                }
                this.db = this.firebaseApp.firestore();
                console.log("Firebase Firestore successfully initialized and synced.");
                return true;
            }
        } catch (e) {
            console.error("Firebase dynamic initialization failed. Falling back to local storage.", e);
        }
        return false;
    }

    loadCDN(url) {
        return new Promise((resolve, reject) => {
            const script = document.createElement("script");
            script.src = url;
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }

    // --- Stats Management ---

    loadLocalStats() {
        const defaultStats = {
            totalGames: 0,
            aiWins: 0,
            playerWins: 0,
            avgQuestions: 0,
            totalQuestions: 0,
            categoryBreakdown: {
                Player: 0,
                Team: 0,
                Scenario: 0
            }
        };
        const saved = localStorage.getItem("aki_cricket_stats");
        return saved ? { ...defaultStats, ...JSON.parse(saved) } : defaultStats;
    }

    async getStats() {
        if (this.db) {
            try {
                const doc = await this.db.collection("analytics").doc("global_stats").get();
                if (doc.exists) {
                    return doc.data();
                }
            } catch (e) {
                console.warn("Error reading global stats from Firestore, reading local:", e);
            }
        }
        return this.localStats;
    }

    async recordGameResult(result) {
        // result: { winner: 'ai'|'player', category: 'Player'|'Team'|'Scenario', questionsCount: number, duration: string }
        
        // Update local memory
        this.localStats.totalGames += 1;
        if (result.winner === 'ai') {
            this.localStats.aiWins += 1;
        } else {
            this.localStats.playerWins += 1;
        }
        
        this.localStats.totalQuestions += result.questionsCount;
        this.localStats.avgQuestions = parseFloat((this.localStats.totalQuestions / this.localStats.totalGames).toFixed(1));
        
        if (!this.localStats.categoryBreakdown[result.category]) {
            this.localStats.categoryBreakdown[result.category] = 0;
        }
        this.localStats.categoryBreakdown[result.category] += 1;

        localStorage.setItem("aki_cricket_stats", JSON.stringify(this.localStats));

        // Sync to cloud if online
        if (this.db) {
            try {
                await this.db.collection("analytics").doc("global_stats").set(this.localStats);
                
                // Save session record
                await this.db.collection("sessions").add({
                    ...result,
                    timestamp: window.firebase.firestore.FieldValue.serverTimestamp()
                });
            } catch (e) {
                console.error("Firestore stats sync failed:", e);
            }
        }
    }

    // --- Leaderboards Management ---

    loadLocalLeaderboard() {
        const saved = localStorage.getItem("aki_cricket_leaderboard");
        return saved ? JSON.parse(saved) : [];
    }

    async getLeaderboard() {
        if (this.db) {
            try {
                const snapshot = await this.db.collection("leaderboard")
                    .orderBy("bestStreak", "desc")
                    .limit(10)
                    .get();
                
                const list = [];
                snapshot.forEach(doc => {
                    list.push(doc.data());
                });
                if (list.length > 0) return list;
            } catch (e) {
                console.warn("Firestore leaderboard read failed, falling back:", e);
            }
        }
        // Return local, sorted by streak descending
        return this.localLeaderboard.sort((a, b) => b.bestStreak - a.bestStreak).slice(0, 10);
    }

    async recordPlayerScore(name, currentStreak, wonGame) {
        let record = this.localLeaderboard.find(p => p.name.toLowerCase() === name.toLowerCase());
        
        if (!record) {
            record = {
                name: name,
                bestStreak: currentStreak,
                gamesWon: wonGame ? 1 : 0,
                gamesLost: wonGame ? 0 : 1
            };
            this.localLeaderboard.push(record);
        } else {
            record.gamesWon += wonGame ? 1 : 0;
            record.gamesLost += wonGame ? 0 : 1;
            if (currentStreak > record.bestStreak) {
                record.bestStreak = currentStreak;
            }
        }

        localStorage.setItem("aki_cricket_leaderboard", JSON.stringify(this.localLeaderboard));

        // Sync to cloud
        if (this.db) {
            try {
                await this.db.collection("leaderboard").doc(name.toLowerCase()).set(record);
            } catch (e) {
                console.error("Firestore leaderboard sync failed:", e);
            }
        }
    }

    // --- Learning Database Management ---

    loadLocalLearningDb() {
        const saved = localStorage.getItem("aki_cricket_learning_db");
        return saved ? JSON.parse(saved) : [];
    }

    async recordLearningEntry(entry) {
        // entry: { name: string, description: string, category: string, questionHistory: Array }
        this.localLearningDb.push({
            ...entry,
            timestamp: Date.now()
        });
        localStorage.setItem("aki_cricket_learning_db", JSON.stringify(this.localLearningDb));

        if (this.db) {
            try {
                await this.db.collection("learning_bank").add({
                    ...entry,
                    timestamp: window.firebase.firestore.FieldValue.serverTimestamp()
                });
            } catch (e) {
                console.error("Firestore learning data sync failed:", e);
            }
        }
    }

    getLearningCount() {
        return this.localLearningDb.length;
    }
}

export const db = new DatabaseLayer();
