// Simple sound effects generator using Web Audio API
export class SoundManager {
    private audioContext: AudioContext;

    constructor() {
        this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    }

    // Play synthesized sound effect
    playSound(type: 'grind' | 'steam' | 'pour' | 'ding' | 'whoosh' | 'victory') {
        const now = this.audioContext.currentTime;

        switch (type) {
            case 'grind':
                this.playGrindSound(now);
                break;
            case 'steam':
                this.playSteamSound(now);
                break;
            case 'pour':
                this.playPourSound(now);
                break;
            case 'ding':
                this.playDingSound(now);
                break;
            case 'whoosh':
                this.playWhooshSound(now);
                break;
            case 'victory':
                this.playVictorySound(now);
                break;
        }
    }

    private playGrindSound(startTime: number) {
        // Coffee grinding sound - white noise with filter
        const bufferSize = this.audioContext.sampleRate * 0.8;
        const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
        const data = buffer.getChannelData(0);

        // Generate noise
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const source = this.audioContext.createBufferSource();
        source.buffer = buffer;

        const filter = this.audioContext.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 400;
        filter.Q.value = 2;

        const gainNode = this.audioContext.createGain();
        gainNode.gain.setValueAtTime(0.15, startTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.8);

        source.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        source.start(startTime);
        source.stop(startTime + 0.8);
    }

    private playSteamSound(startTime: number) {
        // Steam/hissing sound
        const bufferSize = this.audioContext.sampleRate * 1.5;
        const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
        const data = buffer.getChannelData(0);

        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const source = this.audioContext.createBufferSource();
        source.buffer = buffer;

        const filter = this.audioContext.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = 2000;

        const gainNode = this.audioContext.createGain();
        gainNode.gain.setValueAtTime(0.1, startTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 1.5);

        source.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        source.start(startTime);
        source.stop(startTime + 1.5);
    }

    private playPourSound(startTime: number) {
        // Pouring liquid sound
        const oscillator = this.audioContext.createOscillator();
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(200, startTime);
        oscillator.frequency.exponentialRampToValueAtTime(150, startTime + 0.5);

        const gainNode = this.audioContext.createGain();
        gainNode.gain.setValueAtTime(0.05, startTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.5);

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.start(startTime);
        oscillator.stop(startTime + 0.5);
    }

    private playDingSound(startTime: number) {
        // Success ding sound
        const oscillator = this.audioContext.createOscillator();
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(800, startTime);
        oscillator.frequency.exponentialRampToValueAtTime(1200, startTime + 0.1);

        const gainNode = this.audioContext.createGain();
        gainNode.gain.setValueAtTime(0.2, startTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.3);

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.start(startTime);
        oscillator.stop(startTime + 0.3);
    }

    private playWhooshSound(startTime: number) {
        // Pickup/drop sound
        const oscillator = this.audioContext.createOscillator();
        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(300, startTime);
        oscillator.frequency.exponentialRampToValueAtTime(100, startTime + 0.1);

        const gainNode = this.audioContext.createGain();
        gainNode.gain.setValueAtTime(0.1, startTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.1);

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.start(startTime);
        oscillator.stop(startTime + 0.1);
    }

    private playVictorySound(startTime: number) {
        // Victory jingle - happy ascending melody
        const notes = [
            { freq: 523.25, time: 0 },      // C5
            { freq: 659.25, time: 0.15 },   // E5
            { freq: 783.99, time: 0.3 },    // G5
            { freq: 1046.50, time: 0.45 },  // C6
        ];

        notes.forEach(note => {
            const oscillator = this.audioContext.createOscillator();
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(note.freq, startTime + note.time);

            const gainNode = this.audioContext.createGain();
            gainNode.gain.setValueAtTime(0, startTime + note.time);
            gainNode.gain.linearRampToValueAtTime(0.2, startTime + note.time + 0.02);
            gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + note.time + 0.3);

            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);

            oscillator.start(startTime + note.time);
            oscillator.stop(startTime + note.time + 0.3);
        });
    }
}
