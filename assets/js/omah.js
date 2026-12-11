(function () {
    "use strict";

    const CORRECT_PASSCODE = "1507";
    const gateScreen = document.getElementById('gate-screen');
    const magContainer = document.getElementById('magazine-container');
    const passInput = document.getElementById('passcode');
    const unlockBtn = document.getElementById('unlock-btn');
    const errorMsg = document.getElementById('error-msg');

    const funnyErrors = ["Haba!! 😂", "Chai!! 🤦🏾‍♂️", "Oh chim!! 🙆🏾‍♀️", "Try again jor! 👀", "Na wa o! 🤣", "Who goes there?! 🛑"];

    function fireConfetti(opts) {
        if (typeof window.confetti === "function") {
            window.confetti(opts);
        }
    }

    function checkPasscode() {
        if (passInput.value === CORRECT_PASSCODE) {
            gateScreen.classList.add('unlocked');
            magContainer.classList.add('active');
            fireConfetti({ particleCount: 200, spread: 100, origin: { y: 0.6 }, colors: ['#D4AF37', '#ffffff'] });
            setTimeout(() => triggerEffects(0), 1000);
        } else {
            const randomError = funnyErrors[Math.floor(Math.random() * funnyErrors.length)];
            errorMsg.innerText = randomError;
            errorMsg.style.opacity = '1';
            passInput.value = '';
            setTimeout(() => errorMsg.style.opacity = '0', 2000);
        }
    }

    unlockBtn.addEventListener('click', checkPasscode);
    passInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') checkPasscode(); });

    const track = document.getElementById('slider-container');
    const counter = document.getElementById('counter');
    const burstLayer = document.getElementById('burst-layer');
    const slides = document.querySelectorAll('.page');
    const totalSlides = slides.length;
    let currentIndex = 0;

    const allPhrases = [
        "Hey Omah! ✨", "Hey Queen Omah! 👑", "Wonderful! 💖", "Masterpiece! 🎉",
        "Absolute Perfection! 🌹", "Happy Birthday! 🎂", "Flawless! 😍", "Gorgeous! 💫",
        "Breathtaking! 🌟", "Brilliant! 🥂", "Stunning! 👑", "Royalty! ✨",
        "So Beautiful! 🌸", "Incredible! 💖", "Unstoppable! 🚀", "Phenomenal! 🌟",
        "A True Gem! 💎", "Exceptional! 🥇", "Magnificent! 👑", "Radiant! ☀️",
        "Pure Gold! 🏆", "Limitless! 🌠", "A Queen! 👑", "Spectacular! 🎉",
        "Fabulous! 💃", "One of a Kind! 🦋", "Graceful! 🦢", "Exquisite! ✨",
        "Dazzling! 💫", "Captivating! 🌹", "Unforgettable! 💖", "Inspiring! 🌟",
        "Iconic! 👑", "Simply The Best! 🏆", "So Elegant! 🥂", "Divine! ✨",
        "A Blessing! 🙏", "Extraordinary! 🌠", "A Work of Art! 🎨", "Glorious! ☀️",
        "Fierce! 🦁", "Lovely! 🌸", "A Star! ⭐", "Magic! 🪄", "Perfection! 💯",
        "A True Masterpiece! 🖼️", "We Love You! ❤️", "Cheers to You! 🥂",
        "Shine Bright! ✨", "Happy Birthday Queen! 🎂"
    ];

    let availablePhrases = [...allPhrases];
    const emojis = ["🎂", "🎈", "✨", "🎉", "💖", "🍰", "👑", "🍾"];

    function triggerEffects(index) {
        if (index > 0 && (index % 4 === 0 || index === totalSlides - 2)) {
            fireConfetti({ particleCount: 150, spread: 80, origin: { y: 0.6 }, colors: ['#D4AF37', '#ffffff', '#ff6b6b'] });
        }

        if (index > 0) {
            if (availablePhrases.length === 0) {
                availablePhrases = [...allPhrases];
            }

            const randomIndex = Math.floor(Math.random() * availablePhrases.length);
            const phrase = availablePhrases.splice(randomIndex, 1)[0];

            const burst = document.createElement('div');
            burst.className = 'burst-text burst-anim';
            burst.innerText = phrase;
            burstLayer.appendChild(burst);
            setTimeout(() => burst.remove(), 2500);
        }

        if (index > 0) {
            for (let i = 0; i < 4; i++) {
                setTimeout(() => {
                    const floatEl = document.createElement('div');
                    floatEl.className = 'floating-emoji';
                    floatEl.innerText = emojis[Math.floor(Math.random() * emojis.length)];
                    floatEl.style.left = Math.random() * 80 + 10 + 'vw';
                    floatEl.style.animationDuration = (3 + Math.random() * 3) + 's';
                    burstLayer.appendChild(floatEl);
                    setTimeout(() => floatEl.remove(), 5000);
                }, i * 400);
            }
        }
    }

    function updateSlider() {
        track.style.transform = `translateX(-${currentIndex * 100}vw)`;
        counter.innerText = `${currentIndex + 1} / ${totalSlides}`;
        triggerEffects(currentIndex);
    }

    counter.innerText = `1 / ${totalSlides}`;

    let startX = 0;
    let isDragging = false;

    track.addEventListener('touchstart', (e) => {
        startX = e.touches[0].clientX;
        isDragging = true;
        track.style.transition = 'none';
    }, { passive: true });

    track.addEventListener('touchmove', (e) => {
        if (!isDragging) return;
        const diffX = e.touches[0].clientX - startX;
        let dragPx = diffX;
        if (currentIndex === 0 && diffX > 0) dragPx *= 0.2;
        if (currentIndex === totalSlides - 1 && diffX < 0) dragPx *= 0.2;
        track.style.transform = `translateX(${-currentIndex * window.innerWidth + dragPx}px)`;
    }, { passive: true });

    track.addEventListener('touchend', (e) => {
        if (!isDragging) return;
        isDragging = false;
        track.style.transition = 'transform 0.5s cubic-bezier(0.25, 1, 0.5, 1)';
        const diffX = e.changedTouches[0].clientX - startX;
        if (diffX < -40 && currentIndex < totalSlides - 1) currentIndex++;
        else if (diffX > 40 && currentIndex > 0) currentIndex--;
        updateSlider();
    });

    window.addEventListener('keydown', (e) => {
        if (!gateScreen.classList.contains('unlocked')) return;
        if (e.key === 'ArrowRight' && currentIndex < totalSlides - 1) { currentIndex++; updateSlider(); }
        else if (e.key === 'ArrowLeft' && currentIndex > 0) { currentIndex--; updateSlider(); }
    });
})();
