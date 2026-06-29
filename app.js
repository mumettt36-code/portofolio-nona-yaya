document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. PREMIUM CUSTOM CURSOR & GLOW TRACKER ---
    const cursorGlow = document.getElementById('cursorGlow');
    
    document.addEventListener('mousemove', (e) => {
        // Smooth cursor ambient glow tracking
        if (cursorGlow) {
            cursorGlow.style.left = `${e.clientX}px`;
            cursorGlow.style.top = `${e.clientY}px`;
        }
        
        // Dynamically rotate card backgrounds when mouse is near
        const cards = document.querySelectorAll('.manifestation-card');
        cards.forEach(card => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            // Check if mouse is hovering within bounds
            if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
                const bgGlow = card.querySelector('.card-bg-glow');
                if (bgGlow) {
                    bgGlow.style.left = `${x}px`;
                    bgGlow.style.top = `${y}px`;
                }
            }
        });
    });

    // --- 2. SCROLL REVEAL & NAVIGATION HIGHLIGHT ---
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');
    const revealElements = document.querySelectorAll('.reveal-on-scroll');

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(element => {
        revealObserver.observe(element);
    });

    // Active Navigation Highlight on Scroll
    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (pageYOffset >= (sectionTop - 200)) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });

    // --- 3. PREMIUM WEB AUDIO SYNTHESIZER ---
    let audioCtx = null;
    let synthOscillators = [];
    let synthGain = null;
    let audioEnabled = false;

    const audioBanner = document.getElementById('audioBanner');
    const btnEnableAudio = document.getElementById('btnEnableAudio');

    // Show banner after short delay to invite user interaction
    setTimeout(() => {
        if (!audioEnabled) {
            audioBanner.classList.remove('hidden');
        }
    }, 2500);

    btnEnableAudio.addEventListener('click', () => {
        initAudio();
        audioBanner.classList.add('hidden');
    });

    function initAudio() {
        if (audioCtx) return;
        try {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            synthGain = audioCtx.createGain();
            synthGain.gain.setValueAtTime(0, audioCtx.currentTime);
            
            // Low pass filter to keep sound warm, soft, and atmospheric
            const lowpass = audioCtx.createBiquadFilter();
            lowpass.type = 'lowpass';
            lowpass.frequency.setValueAtTime(450, audioCtx.currentTime);
            
            synthGain.connect(lowpass);
            lowpass.connect(audioCtx.destination);
            
            audioEnabled = true;
            console.log('Audio Context initialized successfully.');
        } catch (error) {
            console.error('Web Audio API not supported in this browser.', error);
        }
    }

    // Play luxurious ambient drone chords matching song vibes
    function playAmbientChord(trackIndex) {
        if (!audioEnabled || !audioCtx) return;
        
        // Stop any current running oscillators with a fade-out envelope
        stopAmbientChord();
        
        // Define beautiful ambient base notes (Hz) for each song to trigger
        // 0: Nina (.Feast) - Bold, deep minor 5th chord (F2, C3, G3)
        // 1: Taruh (Nadin Amizah) - Soft, comforting major 5th (Bb2, F3, D4)
        // 2: Semua Aku Dirayakan (Nadin Amizah) - Rich, celebrating major chord (Ab2, Eb3, C4)
        // 3: Sorai (Nadin Amizah) - Poetic, melancholic 5th chord (G2, D3, Bb3)
        const chordFrequencies = [
            [87.31, 130.81, 196.00], // F2, C3, G3
            [116.54, 174.61, 293.66], // Bb2, F3, D4
            [103.83, 155.56, 261.63], // Ab2, Eb3, C4
            [98.00, 146.83, 233.08]   // G2, D3, Bb3
        ];
        
        const frequencies = chordFrequencies[trackIndex] || chordFrequencies[0];
        
        // Resume context if suspended by browser security policy
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }

        // Set low master volume to maintain an atmosphere rather than a loud sound
        synthGain.gain.cancelScheduledValues(audioCtx.currentTime);
        synthGain.gain.setValueAtTime(synthGain.gain.value, audioCtx.currentTime);
        synthGain.gain.linearRampToValueAtTime(0.04, audioCtx.currentTime + 1.5); // Warm fade-in

        frequencies.forEach((freq) => {
            const osc = audioCtx.createOscillator();
            // Use triangle/sine waves for a cozy, non-harsh tone
            osc.type = 'triangle'; 
            osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
            
            // Add a tiny detune to create a lush chorus effect
            osc.detune.setValueAtTime((Math.random() - 0.5) * 8, audioCtx.currentTime);
            
            osc.connect(synthGain);
            osc.start();
            synthOscillators.push(osc);
        });
    }

    function stopAmbientChord() {
        if (!audioEnabled || !audioCtx) return;
        
        // Slow fade-out envelope
        synthGain.gain.cancelScheduledValues(audioCtx.currentTime);
        synthGain.gain.setValueAtTime(synthGain.gain.value, audioCtx.currentTime);
        synthGain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 1.0);
        
        // Schedule stopping of oscillators after fade-out
        const runningOscillators = [...synthOscillators];
        synthOscillators = [];
        
        setTimeout(() => {
            runningOscillators.forEach(osc => {
                try {
                    osc.stop();
                    osc.disconnect();
                } catch(e){}
            });
        }, 1200);
    }

    // --- 4. INTERACTIVE SPOTIFY VIBE CARD LOGIC ---
    const tracks = [
        { title: "Nina", artist: ".Feast", duration: "3:42", seconds: 222, cover: "linear-gradient(135deg, #1c1a27, #c87a53)" },
        { title: "Taruh", artist: "Nadin Amizah", duration: "4:12", seconds: 252, cover: "linear-gradient(135deg, #192723, #8fa89b)" },
        { title: "Semua Aku Dirayakan", artist: "Nadin Amizah", duration: "4:58", seconds: 298, cover: "linear-gradient(135deg, #27211a, #c5a880)" },
        { title: "Sorai", artist: "Nadin Amizah", duration: "4:24", seconds: 264, cover: "linear-gradient(135deg, #111, #444)" }
    ];

    let currentTrackIndex = 0;
    let isPlaying = false;
    let playbackSeconds = 0;
    let playbackInterval = null;
    let isShuffle = false;
    let isRepeat = false;

    // Elements
    const vinylRecord = document.getElementById('vinylRecord');
    const vinylLabel = document.getElementById('vinylLabel');
    const vinylTonearm = document.getElementById('vinylTonearm');
    const playerTitle = document.getElementById('playerTitle');
    const playerArtist = document.getElementById('playerArtist');
    const currentTimeEl = document.getElementById('currentTime');
    const durationTimeEl = document.getElementById('durationTime');
    const progressBarFill = document.getElementById('progressBarFill');
    const progressBarBg = document.getElementById('progressBarBg');
    
    // Control Buttons
    const btnPlay = document.getElementById('btnPlay');
    const playIcon = document.getElementById('playIcon');
    const pauseIcon = document.getElementById('pauseIcon');
    const btnNext = document.getElementById('btnNext');
    const btnPrev = document.getElementById('btnPrev');
    const btnShuffle = document.getElementById('btnShuffle');
    const btnRepeat = document.getElementById('btnRepeat');
    
    // Playlist Items
    const songItems = document.querySelectorAll('.song-item');

    // Initialize Card
    updatePlayerUI();

    // Event Listeners
    btnPlay.addEventListener('click', togglePlay);
    btnNext.addEventListener('click', playNext);
    btnPrev.addEventListener('click', playPrev);
    btnShuffle.addEventListener('click', toggleShuffle);
    btnRepeat.addEventListener('click', toggleRepeat);

    // Song List clicks
    songItems.forEach(item => {
        item.addEventListener('click', () => {
            const index = parseInt(item.getAttribute('data-index'));
            selectTrack(index);
        });
    });

    // Progress bar seeking
    progressBarBg.addEventListener('click', (e) => {
        const rect = progressBarBg.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const width = rect.width;
        const clickPercentage = clickX / width;
        
        const currentTrack = tracks[currentTrackIndex];
        playbackSeconds = Math.floor(clickPercentage * currentTrack.seconds);
        
        updateProgressUI();
        
        if (isPlaying) {
            // Re-trigger synth to match potential note shifts if needed, or keep playing
            if (audioEnabled) {
                // Quick envelope pulse on seek
                synthGain.gain.setValueAtTime(0.01, audioCtx.currentTime);
                synthGain.gain.linearRampToValueAtTime(0.04, audioCtx.currentTime + 0.3);
            }
        }
    });

    // Helper functions
    function selectTrack(index) {
        currentTrackIndex = index;
        playbackSeconds = 0;
        
        // Highlight active library element
        songItems.forEach(item => item.classList.remove('active'));
        songItems[index].classList.add('active');
        
        updatePlayerUI();
        
        if (isPlaying) {
            playAmbientChord(currentTrackIndex);
        }
    }

    function togglePlay() {
        if (isPlaying) {
            // Pause State
            isPlaying = false;
            vinylRecord.classList.remove('playing');
            playIcon.classList.remove('hidden');
            pauseIcon.classList.add('hidden');
            
            clearInterval(playbackInterval);
            stopAmbientChord();
        } else {
            // Play State
            isPlaying = true;
            vinylRecord.classList.add('playing');
            playIcon.classList.add('hidden');
            pauseIcon.classList.remove('hidden');
            
            // Trigger audio context activation on user gesture
            if (audioEnabled && audioCtx && audioCtx.state === 'suspended') {
                audioCtx.resume();
            }
            
            playAmbientChord(currentTrackIndex);
            
            playbackInterval = setInterval(() => {
                const currentTrack = tracks[currentTrackIndex];
                playbackSeconds++;
                
                if (playbackSeconds >= currentTrack.seconds) {
                    if (isRepeat) {
                        playbackSeconds = 0;
                    } else {
                        playNext();
                        return;
                    }
                }
                updateProgressUI();
            }, 1000);
        }
    }

    function playNext() {
        let nextIndex = currentTrackIndex + 1;
        
        if (isShuffle) {
            nextIndex = Math.floor(Math.random() * tracks.length);
        } else if (nextIndex >= tracks.length) {
            nextIndex = 0;
        }
        
        selectTrack(nextIndex);
    }

    function playPrev() {
        let prevIndex = currentTrackIndex - 1;
        
        if (prevIndex < 0) {
            prevIndex = tracks.length - 1;
        }
        
        selectTrack(prevIndex);
    }

    function toggleShuffle() {
        isShuffle = !isShuffle;
        btnShuffle.classList.toggle('active-control', isShuffle);
    }

    function toggleRepeat() {
        isRepeat = !isRepeat;
        btnRepeat.classList.toggle('active-control', isRepeat);
    }

    function updatePlayerUI() {
        const track = tracks[currentTrackIndex];
        
        playerTitle.textContent = track.title;
        playerArtist.textContent = track.artist;
        durationTimeEl.textContent = track.duration;
        
        // Update Vinyl Label cover art background
        vinylLabel.style.backgroundImage = track.cover;
        
        updateProgressUI();
    }

    function updateProgressUI() {
        const track = tracks[currentTrackIndex];
        const progressPercentage = (playbackSeconds / track.seconds) * 100;
        
        progressBarFill.style.width = `${progressPercentage}%`;
        currentTimeEl.textContent = formatTime(playbackSeconds);
    }

    function formatTime(secs) {
        const minutes = Math.floor(secs / 60);
        const seconds = secs % 60;
        return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
    }
});
