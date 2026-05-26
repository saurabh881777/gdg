/* ==========================================================================
   AKI-CRICKET - SYNTHETIC AUDIO ENGINE (WEB AUDIO API)
   Generates futuristic sound effects dynamically inside the browser.
   ========================================================================== */

class SoundEngine {
    constructor() {
        this.ctx = null;
        this.enabled = true;
        this.drumrollInterval = null;
    }

    init() {
        if (this.ctx) return;
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioCtx();
        } catch (e) {
            console.warn("Web Audio API is not supported in this browser.", e);
            this.enabled = false;
        }
    }

    setEnabled(val) {
        this.enabled = !!val;
        if (this.enabled && this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    resume() {
        if (this.enabled && this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    // --- Synthesizers ---

    // Generic button click
    playClick() {
        this.init();
        if (!this.enabled || !this.ctx) return;
        this.resume();

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(150, this.ctx.currentTime + 0.08);

        gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.08);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.09);
    }

    // Question advance chime
    playChime() {
        this.init();
        if (!this.enabled || !this.ctx) return;
        this.resume();

        const now = this.ctx.currentTime;
        
        // Twin oscillators for a rich digital chime
        const playTone = (freq, delay, duration, volume) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now + delay);
            osc.frequency.exponentialRampToValueAtTime(freq * 1.5, now + delay + duration);
            
            gain.gain.setValueAtTime(volume, now + delay);
            gain.gain.exponentialRampToValueAtTime(0.001, now + delay + duration);
            
            osc.start(now + delay);
            osc.stop(now + delay + duration + 0.02);
        };

        playTone(440, 0, 0.15, 0.08);
        playTone(660, 0.08, 0.2, 0.06);
    }

    // Guess card drumroll / dramatic tension
    startDrumroll() {
        this.init();
        if (!this.enabled || !this.ctx) return;
        this.resume();

        if (this.drumrollInterval) return;

        const now = this.ctx.currentTime;

        // Periodic low-frequency stadium rumble synthesizer
        this.drumrollInterval = setInterval(() => {
            if (!this.ctx) return;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            
            osc.type = 'triangle';
            // Mimic pitch drift of a drumbeat
            const baseFreq = 50 + Math.random() * 15;
            osc.frequency.setValueAtTime(baseFreq, this.ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(30, this.ctx.currentTime + 0.18);
            
            gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.18);
            
            osc.start();
            osc.stop(this.ctx.currentTime + 0.2);
        }, 120);
    }

    stopDrumroll() {
        if (this.drumrollInterval) {
            clearInterval(this.drumrollInterval);
            this.drumrollInterval = null;
        }
    }

    // Triumphant win fanfare
    playWin() {
        this.init();
        if (!this.enabled || !this.ctx) return;
        this.resume();

        const now = this.ctx.currentTime;
        const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5 major chord

        notes.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + (idx * 0.12));
            
            gain.gain.setValueAtTime(0.08, now + (idx * 0.12));
            gain.gain.exponentialRampToValueAtTime(0.001, now + (idx * 0.12) + 0.6);
            
            osc.start(now + (idx * 0.12));
            osc.stop(now + (idx * 0.12) + 0.62);
        });
    }

    // Disappointed loss fanfare
    playLoss() {
        this.init();
        if (!this.enabled || !this.ctx) return;
        this.resume();

        const now = this.ctx.currentTime;
        const notes = [311.13, 293.66, 277.18, 220.00]; // Eb4, D4, Db4, A3 minor/sad descending progression

        notes.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now + (idx * 0.15));
            
            gain.gain.setValueAtTime(0.08, now + (idx * 0.15));
            gain.gain.exponentialRampToValueAtTime(0.001, now + (idx * 0.15) + 0.5);
            
            osc.start(now + (idx * 0.15));
            osc.stop(now + (idx * 0.15) + 0.52);
        });
    }
}

export const sound = new SoundEngine();
