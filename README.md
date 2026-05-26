# 🏏 Aki-Cricket | The AI Cricket Akinator

Aki-Cricket is a premium, addictive, conversational guessing game. Think of an iconic IPL player, a legendary IPL team, or a historic match scenario, and Aki—the digital cricket oracle—will guess it in exactly 15 Yes/No questions!

Built with stunning **Stadium Dark Mode Aesthetics**, high-fidelity glassmorphism, responsive data visualizations, and client-side synthesized acoustics.

---

## ⚡ Key Features

* **Dynamic Question Engine**: Uses **Google Gemini 1.5 Flash** (via Google AI Studio) to analyze previous response histories and mathematically narrow down the target possibilities with highly strategic, non-repetitive questions.
* **Expressive AI Moods**: Aki changes his emotional state in real time based on the confidence level and question index:
  * 🧠 **Pensive**: Strategizing and analyzing the pitch.
  * 😎 **Cocky**: Getting confident and teasing the player when close to a guess.
  * 😰 **Panicked**: Sweating and getting anxious when running out of questions.
  * 🏆 **Triumphant**: Celebrating a correct guess with a trophy.
  * 😵 **Defeated**: Expressing shock and frustration upon a wrong guess.
* **Smart Offline Fallback**: Features a mathematically rigorous **Offline Decision-Tree Engine** pre-seeded with 100+ legendary IPL players, teams, and historic scenarios.
* **Synthetic sound effects**: Uses the browser's native **Web Audio API** to synthesize space-age UI clicks, tension-building drumrolls, and celebratory fanfares dynamically—no external audio files required!
* **Global Analytics & Standing boards**: Keep track of streaks and games played with beautiful interactive **SVG charts** (Donut Win Rate charts and Category Distribution bars).
* **AI Learning Core**: If you beat Aki, you can teach him what you were thinking of. He will log this and expand his memory bank for future rounds.
* **Firebase Cloud Sync**: Easily toggle on cloud sync in the settings to automatically store high-score leaderboards and sessions in a real **Firebase Firestore** database.

---

## 🛠️ Technology Stack

1. **Structure**: Semantic HTML5 markup
2. **Styling**: Vanilla CSS3 (Custom properties, grid, flexbox, keyframe animations, 3D card flips)
3. **Logic**: Modern Modular ES6+ JavaScript
4. **AI integration**: Google Gemini 1.5 Flash API (Client-side HTTPS)
5. **Database**: LocalStorage base + dynamic Firebase Firestore sync capabilities
6. **Audio**: Web Audio API Synthesizer

---

## 🚀 How to Run Locally

1. Clone this repository or download the files.
2. Open `index.html` in any web browser.
3. Play instantly using the offline decision engine!
4. To enable live Gemini AI:
   - Click the **Gear (Settings)** icon in the header.
   - Enter your **Google Gemini API Key** and click **Apply Configuration**.

---

## 🛡️ License

This project is open-source and available under the [MIT License](LICENSE).
