// ============================================ //
// script.js - ALL INTERACTIVE LOGIC            //
// ============================================ //

// ============================================ //
// 1. SLIDESHOW CONTROLLER                      //
// ============================================ //

let currentSlide = 1;
const totalSlides = 8;

const indicator = document.getElementById('slide-indicator');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const dotsContainer = document.getElementById('dots-container');

// Build dot indicators
for (let i = 1; i <= totalSlides; i++) {
    const dot = document.createElement('div');
    dot.classList.add('dot');
    if (i === 1) dot.classList.add('active');
    dot.dataset.slide = i;
    dot.addEventListener('click', () => jumpToSlide(i));
    dotsContainer.appendChild(dot);
}

const dots = document.querySelectorAll('.dot');

function updateSlideUI() {
    // Toggle slide visibility
    document.querySelectorAll('.slide').forEach(s => s.classList.remove('active'));
    document.getElementById(`slide-${currentSlide}`).classList.add('active');

    // Toggle dot active states
    dots.forEach((d, idx) => {
        d.classList.toggle('active', idx + 1 === currentSlide);
    });

    // Button states
    prevBtn.disabled = currentSlide === 1;
    nextBtn.disabled = currentSlide === totalSlides;

    // Update counter
    indicator.textContent = `Slide ${currentSlide} of ${totalSlides}`;
}

function nextSlide() {
    if (currentSlide < totalSlides) {
        currentSlide++;
        updateSlideUI();
    }
}

function prevSlide() {
    if (currentSlide > 1) {
        currentSlide--;
        updateSlideUI();
    }
}

function jumpToSlide(n) {
    if (n >= 1 && n <= totalSlides) {
        currentSlide = n;
        updateSlideUI();
    }
}

// Keyboard navigation
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') nextSlide();
    if (e.key === 'ArrowLeft') prevSlide();
});

// ============================================ //
// 2. LIVE SIMULATOR (client-side demo)        //
// ============================================ //

// Emotion keyword lists for demonstration
const positiveKeywords = [
    'good', 'love', 'amazing', 'brilliant', 'smile', 'happy',
    'best', 'great', 'excellent', 'enjoyed', 'wonderful', 'awesome'
];
const negativeKeywords = [
    'bad', 'terrible', 'boring', 'waste', 'disappointing', 'awful',
    'unwatchable', 'poor', 'disaster', 'hate', 'worst', 'dreadful'
];
const stopwordsList = [
    'i', 'the', 'a', 'an', 'this', 'was', 'is', 'it', 'and',
    'or', 'to', 'so', 'of', 'in', 'that', 'have', 'for', 'on'
];

function runSimulator() {
    const rawText = document.getElementById('sim-input').value.trim();
    const outBox = document.getElementById('sim-output');

    if (!rawText) {
        outBox.style.display = 'block';
        outBox.innerHTML = "<span style='color:#EF4444;'>[ERROR] Please type a sentence first!</span>";
        return;
    }

    // ----- 1. Clean text (mimics Python clean_text) -----
    let lower = rawText.toLowerCase();
    let cleared = lower.replace(/[^a-zA-Z\s]/g, '');
    let words = cleared.split(/\s+/);
    let filtered = words.filter(w => !stopwordsList.includes(w));
    let cleanText = filtered.join(' ');

    // ----- 2. Naive scoring (simulated probability) -----
    let posScore = 0.5;
    let negScore = 0.5;

    filtered.forEach(word => {
        if (positiveKeywords.includes(word)) posScore += 0.8;
        if (negativeKeywords.includes(word)) negScore += 0.8;
    });

    const total = posScore + negScore;
    const finalPos = posScore / total;
    const finalNeg = negScore / total;

    let sentiment = 'POSITIVE';
    let confidence = finalPos;

    if (finalNeg > finalPos) {
        sentiment = 'NEGATIVE';
        confidence = finalNeg;
    }

    // Fallback for exact tie (rare)
    if (finalPos === finalNeg) {
        sentiment = Math.random() > 0.5 ? 'POSITIVE' : 'NEGATIVE';
        confidence = 0.61;
    }

    // ----- 3. Render output -----
    const badgeClass = sentiment === 'POSITIVE' ? 'badge-pos' : 'badge-neg';
    outBox.style.display = 'block';
    outBox.innerHTML = `
        <strong>INPUT:</strong> "${rawText}"<br>
        <strong>CLEAN TEXT:</strong> "${cleanText}"<br>
        <strong>---</strong><br>
        <strong>PREDICTION:</strong>
        <span class="badge ${badgeClass}">${sentiment}</span><br>
        <strong>CONFIDENCE:</strong> ${(confidence * 100).toFixed(1)}%
    `;
}

// Allow Enter key on input field to trigger simulation
document.getElementById('sim-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') runSimulator();
});