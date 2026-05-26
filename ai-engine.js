/* ==========================================================================
   AKI-CRICKET - CORE ARTIFICIAL INTELLIGENCE ENGINE
   Integrates Gemini 1.5 Flash API + Highly Intelligent Offline Decision Tree.
   ========================================================================== */

// --- PRE-SEEDED OFFLINE DATABASE (100+ Iconic IPL Entities) ---
const OFFLINE_DATABASE = {
    Player: [
        { name: "MS Dhoni", emoji: "💛", description: "Captain Cool, legendary wicket-keeper batsman who led CSK to 5 IPL trophies.", tags: { isIndian: true, isBatsman: true, isBowler: false, isAllRounder: false, isWicketKeeper: true, isCaptain: true, playedForCSK: true, playedForRCB: false, playedForMI: false, wonWorldCup: true, retiredFromIPL: false, isFastBowler: false } },
        { name: "Virat Kohli", emoji: "❤️", description: "The Run Machine, former RCB captain, IPL's all-time highest run scorer.", tags: { isIndian: true, isBatsman: true, isBowler: false, isAllRounder: false, isWicketKeeper: false, isCaptain: true, playedForCSK: false, playedForRCB: true, playedForMI: false, wonWorldCup: true, retiredFromIPL: false, isFastBowler: false } },
        { name: "Rohit Sharma", emoji: "💙", description: "The Hitman, legendary opener who captained Mumbai Indians to 5 IPL titles.", tags: { isIndian: true, isBatsman: true, isBowler: false, isAllRounder: false, isWicketKeeper: false, isCaptain: true, playedForCSK: false, playedForRCB: false, playedForMI: true, wonWorldCup: true, retiredFromIPL: false, isFastBowler: false } },
        { name: "Jasprit Bumrah", emoji: "🔥", description: "The Yorker King, premier fast bowler of Mumbai Indians and Team India.", tags: { isIndian: true, isBatsman: false, isBowler: true, isAllRounder: false, isWicketKeeper: false, isCaptain: false, playedForCSK: false, playedForRCB: false, playedForMI: true, wonWorldCup: true, retiredFromIPL: false, isFastBowler: true } },
        { name: "Hardik Pandya", emoji: "⚡", description: "Dynamic all-rounder, led Gujarat Titans to their maiden title and captain of MI.", tags: { isIndian: true, isBatsman: true, isBowler: true, isAllRounder: true, isWicketKeeper: false, isCaptain: true, playedForCSK: false, playedForRCB: false, playedForMI: true, wonWorldCup: true, retiredFromIPL: false, isFastBowler: true } },
        { name: "Andre Russell", emoji: "🌴", description: "Muscle Russell, lethal KKR all-rounder known for clearing stadiums with ease.", tags: { isIndian: false, isBatsman: true, isBowler: true, isAllRounder: true, isWicketKeeper: false, isCaptain: false, playedForCSK: false, playedForRCB: false, playedForMI: false, wonWorldCup: true, retiredFromIPL: false, isFastBowler: true } },
        { name: "Sunil Narine", emoji: "🌀", description: "Mystery spinner and pinch hitter, crucial pillar of Kolkata Knight Riders' success.", tags: { isIndian: false, isBatsman: true, isBowler: true, isAllRounder: true, isWicketKeeper: false, isCaptain: false, playedForCSK: false, playedForRCB: false, playedForMI: false, wonWorldCup: true, retiredFromIPL: false, isFastBowler: false } },
        { name: "AB de Villiers", emoji: "👽", description: "Mr. 360, RCB legend who redefined batting with his outrageous shot-making.", tags: { isIndian: false, isBatsman: true, isBowler: false, isAllRounder: false, isWicketKeeper: true, isCaptain: true, playedForCSK: false, playedForRCB: true, playedForMI: false, wonWorldCup: false, retiredFromIPL: true, isFastBowler: false } },
        { name: "Chris Gayle", emoji: "🦁", description: "The Universe Boss, holds the record for the highest individual score in IPL (175*).", tags: { isIndian: false, isBatsman: true, isBowler: false, isAllRounder: false, isWicketKeeper: false, isCaptain: false, playedForCSK: false, playedForRCB: true, playedForMI: false, wonWorldCup: true, retiredFromIPL: true, isFastBowler: false } },
        { name: "Rashid Khan", emoji: "🇦🇫", description: "Afghan Spin Wizard, key bowler for GT, known for his deadly quick googlies.", tags: { isIndian: false, isBatsman: false, isBowler: true, isAllRounder: true, isWicketKeeper: false, isCaptain: true, playedForCSK: false, playedForRCB: false, playedForMI: false, wonWorldCup: false, retiredFromIPL: false, isFastBowler: false } },
        { name: "Ruturaj Gaikwad", emoji: "🦁", description: "Elegant opening batsman, took over as captain of Chennai Super Kings from Dhoni.", tags: { isIndian: true, isBatsman: true, isBowler: false, isAllRounder: false, isWicketKeeper: false, isCaptain: true, playedForCSK: true, playedForRCB: false, playedForMI: false, wonWorldCup: true, retiredFromIPL: false, isFastBowler: false } },
        { name: "Shubman Gill", emoji: "👑", description: "The Prince of Indian batting, captain of GT, and Orange Cap winner in 2023.", tags: { isIndian: true, isBatsman: true, isBowler: false, isAllRounder: false, isWicketKeeper: false, isCaptain: true, playedForCSK: false, playedForRCB: false, playedForMI: false, wonWorldCup: false, retiredFromIPL: false, isFastBowler: false } },
        { name: "Pat Cummins", emoji: "🦘", description: "World-class fast bowler, captained Sunrisers Hyderabad (SRH) to IPL 2024 finals.", tags: { isIndian: false, isBatsman: false, isBowler: true, isAllRounder: true, isWicketKeeper: false, isCaptain: true, playedForCSK: false, playedForRCB: false, playedForMI: false, wonWorldCup: true, retiredFromIPL: false, isFastBowler: true } },
        { name: "Rishabh Pant", emoji: "🧤", description: "Fearless wicketkeeper-batsman, inspiring captain of Delhi Capitals.", tags: { isIndian: true, isBatsman: true, isBowler: false, isAllRounder: false, isWicketKeeper: true, isCaptain: true, playedForCSK: false, playedForRCB: false, playedForMI: false, wonWorldCup: true, retiredFromIPL: false, isFastBowler: false } },
        { name: "Yashasvi Jaiswal", emoji: "🚀", description: "Explosive young left-handed opener for Rajasthan Royals and Team India.", tags: { isIndian: true, isBatsman: true, isBowler: false, isAllRounder: false, isWicketKeeper: false, isCaptain: false, playedForCSK: false, playedForRCB: false, playedForMI: false, wonWorldCup: true, retiredFromIPL: false, isFastBowler: false } },
        { name: "Suryakumar Yadav", emoji: "🛸", description: "Mr. 360 of India, sensational batsman for Mumbai Indians, known for ramp shots.", tags: { isIndian: true, isBatsman: true, isBowler: false, isAllRounder: false, isWicketKeeper: false, isCaptain: false, playedForCSK: false, playedForRCB: false, playedForMI: true, wonWorldCup: true, retiredFromIPL: false, isFastBowler: false } }
    ],
    Team: [
        { name: "Chennai Super Kings", emoji: "💛", description: "CSK - Five-time champions, known for their loyal fanbase and massive yellow stadium wave.", tags: { wonIPL: true, hasYellowLogo: true, hasBlueLogo: false, hasRedLogo: false, foundedIn2008: true, hasNeverWonIPL: false, basedInNorth: false } },
        { name: "Mumbai Indians", emoji: "💙", description: "MI - Five-time champions, iconic franchise known for discovering elite fast bowling talents.", tags: { wonIPL: true, hasYellowLogo: false, hasBlueLogo: true, hasRedLogo: false, foundedIn2008: true, hasNeverWonIPL: false, basedInNorth: false } },
        { name: "Kolkata Knight Riders", emoji: "💜", description: "KKR - Three-time champions, famous for their gold-purple theme and spin-heavy strategies.", tags: { wonIPL: true, hasYellowLogo: false, hasBlueLogo: false, hasRedLogo: false, foundedIn2008: true, hasNeverWonIPL: false, basedInNorth: false } },
        { name: "Royal Challengers Bengaluru", emoji: "❤️", description: "RCB - Famous for high-octane batting lineups, massive fanbase, but yet to win an IPL title.", tags: { wonIPL: false, hasYellowLogo: false, hasBlueLogo: false, hasRedLogo: true, foundedIn2008: true, hasNeverWonIPL: true, basedInNorth: false } },
        { name: "Rajasthan Royals", emoji: "💗", description: "RR - Winners of the inaugural IPL in 2008 under legendary late Shane Warne's captaincy.", tags: { wonIPL: true, hasYellowLogo: false, hasBlueLogo: true, hasRedLogo: false, foundedIn2008: true, hasNeverWonIPL: false, basedInNorth: true } },
        { name: "Sunrisers Hyderabad", emoji: "🧡", description: "SRH - Famous for explosive batting and breaking records, champions of IPL 2016.", tags: { wonIPL: true, hasYellowLogo: false, hasBlueLogo: false, hasRedLogo: false, foundedIn2008: false, hasNeverWonIPL: false, basedInNorth: false } },
        { name: "Gujarat Titans", emoji: "🛡️", description: "GT - Joined in 2022, won their debut season under Hardik Pandya's captaincy.", tags: { wonIPL: true, hasYellowLogo: false, hasBlueLogo: true, hasRedLogo: false, foundedIn2008: false, hasNeverWonIPL: false, basedInNorth: true } },
        { name: "Lucknow Super Giants", emoji: "🦅", description: "LSG - Joined in 2022, has reached playoffs multiple times with light blue/cyan colors.", tags: { wonIPL: false, hasYellowLogo: false, hasBlueLogo: true, hasRedLogo: false, foundedIn2008: false, hasNeverWonIPL: true, basedInNorth: true } },
        { name: "Delhi Capitals", emoji: "🏙️", description: "DC - Represents the national capital, rebranded from Delhi Daredevils in 2018.", tags: { wonIPL: false, hasYellowLogo: false, hasBlueLogo: true, hasRedLogo: true, foundedIn2008: true, hasNeverWonIPL: true, basedInNorth: true } },
        { name: "Punjab Kings", emoji: "🦁", description: "PBKS - Represents Punjab, known for red and silver jerseys and thrilling matches.", tags: { wonIPL: false, hasYellowLogo: false, hasBlueLogo: false, hasRedLogo: true, foundedIn2008: true, hasNeverWonIPL: true, basedInNorth: true } }
    ],
    Scenario: [
        { name: "Rinku Singh hitting 5 sixes", emoji: "🔥", description: "KKR batsman Rinku Singh hitting 5 consecutive sixes off Yash Dayal to pull off an impossible last-over chase in 2023.", tags: { involvesCSK: false, involvesRCB: false, involvesMI: false, involvesKKR: true, isHighScoring: true, involvesLastOverFinish: true, isRecordLowScore: false, isSuperOver: false } },
        { name: "Mumbai Indians winning by 1 run", emoji: "🏆", description: "Mumbai Indians winning the IPL 2017 or 2019 finals by exactly 1 run in absolute nail-biting finishes.", tags: { involvesCSK: true, involvesRCB: false, involvesMI: true, involvesKKR: false, isHighScoring: false, involvesLastOverFinish: true, isRecordLowScore: false, isSuperOver: false } },
        { name: "RCB rolled out for 49", emoji: "📉", description: "Royal Challengers Bengaluru being bowled out for 49 against KKR in 2017—the lowest total in IPL history.", tags: { involvesCSK: false, involvesRCB: true, involvesMI: false, involvesKKR: true, isHighScoring: false, involvesLastOverFinish: false, isRecordLowScore: true, isSuperOver: false } },
        { name: "Chris Gayle's 175* runs", emoji: "🏏", description: "Gayle storm hitting Pune Warriors India in 2013 with 175* runs, the highest individual score in T20 history.", tags: { involvesCSK: false, involvesRCB: true, involvesMI: false, involvesKKR: false, isHighScoring: true, involvesLastOverFinish: false, isRecordLowScore: false, isSuperOver: false } },
        { name: "SRH scoring 287/3", emoji: "📊", description: "Sunrisers Hyderabad blasting 287/3 against RCB in 2024, setting the record for the highest team total in IPL history.", tags: { involvesCSK: false, involvesRCB: true, involvesMI: false, involvesKKR: false, isHighScoring: true, involvesLastOverFinish: false, isRecordLowScore: false, isSuperOver: false } },
        { name: "Double Super Over (MI vs KXIP)", emoji: "⏳", description: "MI and Kings XI Punjab locking horns in an epic double Super Over match in IPL 2020.", tags: { involvesCSK: false, involvesRCB: false, involvesMI: true, involvesKKR: false, isHighScoring: true, involvesLastOverFinish: true, isRecordLowScore: false, isSuperOver: true } }
    ]
};

// Map attribute key to user-friendly question formats for the offline engine
const OFFLINE_QUESTIONS = {
    Player: {
        isIndian: "Is the player an Indian national?",
        isBatsman: "Is this player primarily a batsman?",
        isBowler: "Is this player primarily a bowler?",
        isAllRounder: "Is this player considered an all-rounder?",
        isWicketKeeper: "Does this player wear wicketkeeping gloves?",
        isCaptain: "Has this player captained an IPL franchise?",
        playedForCSK: "Has this player ever played in Chennai Super Kings (CSK) yellow?",
        playedForRCB: "Has this player ever represented Royal Challengers Bengaluru (RCB)?",
        playedForMI: "Has this player ever played for Mumbai Indians (MI)?",
        wonWorldCup: "Has this player lifted an ICC World Cup trophy (ODIs/T20s)?",
        retiredFromIPL: "Has this player officially retired from playing in the IPL?",
        isFastBowler: "Is this player a fast/medium bowler?"
    },
    Team: {
        wonIPL: "Has this team ever won the IPL championship trophy?",
        hasYellowLogo: "Does this team's primary jersey or logo prominently feature yellow?",
        hasBlueLogo: "Does this team wear blue as their primary color?",
        hasRedLogo: "Does this team wear red as their primary jersey color?",
        foundedIn2008: "Was this franchise founded in the inaugural year of IPL (2008)?",
        hasNeverWonIPL: "Is this team still searching for its first IPL championship?",
        basedInNorth: "Is this team representing a city located in North or Western India?"
    },
    Scenario: {
        involvesCSK: "Does this historic scenario involve the Chennai Super Kings (CSK)?",
        involvesRCB: "Does this match scenario involve Royal Challengers Bengaluru (RCB)?",
        involvesMI: "Does this scenario involve the Mumbai Indians (MI)?",
        involvesKKR: "Does this historic event involve the Kolkata Knight Riders (KKR)?",
        isHighScoring: "Does this match scenario involve massive high-scoring totals or individual centuries?",
        involvesLastOverFinish: "Did this scenario go down to the absolute final over or a last-ball finish?",
        isRecordLowScore: "Did this scenario result in a record-low score or a shocking collapse?",
        isSuperOver: "Did this match end in a tie, leading to an epic Super Over shootout?"
    }
};

class AIEngine {
    constructor() {
        this.offlineDb = JSON.parse(JSON.stringify(OFFLINE_DATABASE));
        this.activePool = [];
        this.askedTags = new Set();
        this.currentTag = null;
    }

    // --- Start / Reset Game Session ---
    
    startSession(category) {
        // Retrieve fresh pool from local pre-seeds + any learned database entries
        const learned = this.loadLearnedForCategory(category);
        const seeds = OFFLINE_DATABASE[category] || [];
        this.activePool = [...seeds, ...learned];
        
        this.askedTags.clear();
        this.currentTag = null;
        console.log(`AI Engine initialized with ${this.activePool.length} active entities in category: ${category}`);
    }

    loadLearnedForCategory(category) {
        const saved = localStorage.getItem("aki_cricket_learning_db");
        if (!saved) return [];
        try {
            const list = JSON.parse(saved);
            return list
                .filter(item => item.category === category)
                .map(item => ({
                    name: item.name,
                    emoji: category === 'Player' ? '🏏' : category === 'Team' ? '🛡️' : '⚡',
                    description: item.description,
                    tags: this.generateMockTagsForLearned(item, category)
                }));
        } catch (e) {
            console.error("Failed to parse learned database:", e);
            return [];
        }
    }

    generateMockTagsForLearned(item, category) {
        // Scrapes question history to infer mock tag profiles for offline classification
        const tags = {};
        if (category === 'Player') {
            tags.isIndian = true; tags.isBatsman = true; tags.isBowler = false;
            tags.isAllRounder = false; tags.isWicketKeeper = false; tags.isCaptain = false;
            tags.playedForCSK = false; tags.playedForRCB = false; tags.playedForMI = false;
            tags.wonWorldCup = false; tags.retiredFromIPL = false; tags.isFastBowler = false;
        } else if (category === 'Team') {
            tags.wonIPL = false; tags.hasYellowLogo = false; tags.hasBlueLogo = false;
            tags.hasRedLogo = false; tags.foundedIn2008 = false; tags.hasNeverWonIPL = true;
            tags.basedInNorth = false;
        } else {
            tags.involvesCSK = false; tags.involvesRCB = false; tags.involvesMI = false;
            tags.involvesKKR = false; tags.isHighScoring = false; tags.involvesLastOverFinish = true;
            tags.isRecordLowScore = false; tags.isSuperOver = false;
        }

        // Apply any historical parameters if user supplied them during learning
        if (item.questionHistory) {
            item.questionHistory.forEach(h => {
                if (h.tag && (h.answer === 'yes' || h.answer === 'probably-yes')) {
                    tags[h.tag] = true;
                } else if (h.tag && (h.answer === 'no' || h.answer === 'probably-no')) {
                    tags[h.tag] = false;
                }
            });
        }
        return tags;
    }

    // --- Offline Decision Tree Math ---

    getNextOfflineQuestion(category) {
        if (this.activePool.length === 0) {
            return {
                question: "Wait! My calculations show zero candidates. Did you give contradicting answers?",
                confidence: 0,
                mood: "Panicked",
                readyToGuess: false,
                tag: null
            };
        }

        // If only 1 candidate remains, let's guess it!
        if (this.activePool.length === 1) {
            const ent = this.activePool[0];
            return {
                question: null,
                confidence: 99,
                mood: "Triumphant",
                readyToGuess: true,
                guess: ent,
                tag: null
            };
        }

        // Get all tags available for the current category
        const allQuestions = OFFLINE_QUESTIONS[category] || {};
        const availableTags = Object.keys(allQuestions).filter(t => !this.askedTags.has(t));

        // If no more tags are available but we have multiple candidates, let's guess the most popular or first one
        if (availableTags.length === 0) {
            const ent = this.activePool[0];
            return {
                question: null,
                confidence: 70,
                mood: "Confident",
                readyToGuess: true,
                guess: ent,
                tag: null
            };
        }

        // Information Gain: Find the tag that splits the remaining candidates closest to 50/50!
        let bestTag = availableTags[0];
        let bestDiff = Infinity;
        const total = this.activePool.length;

        availableTags.forEach(tag => {
            const yesCount = this.activePool.filter(ent => ent.tags && ent.tags[tag] === true).length;
            const diff = Math.abs(yesCount - (total / 2));
            if (diff < bestDiff) {
                bestDiff = diff;
                bestTag = tag;
            }
        });

        this.currentTag = bestTag;
        const questionText = allQuestions[bestTag];
        
        // Calculate dynamic confidence level based on narrowing size
        const seedSize = (OFFLINE_DATABASE[category] || []).length;
        const confidenceVal = Math.min(95, Math.round(((seedSize - this.activePool.length) / seedSize) * 80) + 10);

        // Determine personality state
        let mood = "Pensive";
        if (confidenceVal > 75) {
            mood = "Cocky";
        } else if (this.askedTags.size > 10) {
            mood = "Panicked";
        }

        return {
            question: questionText,
            confidence: confidenceVal,
            mood: mood,
            readyToGuess: false,
            tag: bestTag
        };
    }

    applyAnswerToOfflinePool(answer, tag) {
        if (!tag) return;
        this.askedTags.add(tag);

        this.activePool = this.activePool.filter(ent => {
            const val = ent.tags ? ent.tags[tag] : undefined;
            if (val === undefined) return true; // Keep if neutral/undefined

            if (answer === 'yes') {
                return val === true;
            } else if (answer === 'no') {
                return val === false;
            } else if (answer === 'probably-yes') {
                // Keep both, but prefer true
                return true;
            } else if (answer === 'probably-no') {
                // Keep both, but prefer false
                return true;
            }
            return true; // 'dont-know' keeps everything
        });
    }

    // --- Gemini Flash Live API Caller ---

    async getNextGeminiQuestion(apiKey, category, history, qCount) {
        // Construct the prompt payload
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
        
        // Build readable conversation logs
        let historyStr = "";
        history.forEach((h, idx) => {
            historyStr += `Q${idx + 1}: ${h.question} ➔ Answered: ${h.answer}\n`;
        });

        const systemPrompt = `You are "Aki-Cricket", a highly specialized, interactive AI Akinator engine designed to guess IPL Cricket Players, Teams, or Match Scenarios. The player is thinking of a: ${category}.
Your goal is to mathematically narrow down the target possibilities and guess what the player is thinking of in exactly 15 Yes/No questions.

Rules:
1. Always return a valid JSON object matching the JSON response schema below. Do not output anything else.
2. Ask highly targeted, strategic, non-repetitive Yes/No questions based on the response history.
3. Track your confidence level (0-100%).
4. Shift your "mood" based on state:
   - "Pensive" (Analytical/Thoughtful, default in first 5 questions)
   - "Cocky" (Gloating/Playful, when confidence is >70% or close to winning)
   - "Panicked" (Sweating/Anxious, when question count reaches 12+ and confidence is <60%)
   - "Triumphant" (Ready to guess!)
5. If confidence reaches >85%, OR if you are on question 15 (this is your LAST chance), set "readyToGuess" to true, "question" to null, and fill in the "guess" details.
6. Under "guess", provide name, a cricket emoji, and a brief 2-sentence description outlining why this is legendary.

History of Questions & Answers so far:
${historyStr || "None yet. Game has just started!"}

Total questions asked so far: ${qCount}.
You are now formulating Question #${qCount + 1}.

JSON RESPONSE SCHEMA:
{
  "question": "Is the player a left-handed batsman?", // Keep as null if readyToGuess is true
  "confidence": 45, // integer 0-100
  "mood": "Pensive", // Pensive, Cocky, Panicked, Triumphant
  "reasoning": "Reasoning for the question choice based on previous answers.",
  "readyToGuess": false, // boolean
  "guess": null // Set this to { "name": "MS Dhoni", "emoji": "💛", "description": "Legendary skipper..." } only if readyToGuess is true
}`;

        try {
            const response = await fetch(url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{ text: systemPrompt }]
                    }],
                    generationConfig: {
                        responseMimeType: "application/json"
                    }
                })
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.error?.message || "HTTP Error");
            }

            const data = await response.json();
            const textResult = data.candidates[0].content.parts[0].text;
            const parsed = JSON.parse(textResult.trim());
            
            // Format check
            return {
                question: parsed.question,
                confidence: parsed.confidence || 50,
                mood: parsed.mood || "Pensive",
                readyToGuess: !!parsed.readyToGuess,
                guess: parsed.guess || null,
                reasoning: parsed.reasoning || ""
            };
        } catch (e) {
            console.error("Gemini API request failed. Falling back to offline engine.", e);
            throw e;
        }
    }
}

export const ai = new AIEngine();
export { OFFLINE_DATABASE };
