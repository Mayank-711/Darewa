/**
 * =============================================
 * DARE GAME - COLLEGE CLUB EDITION
 * Vanilla JavaScript Implementation
 * =============================================
 * 
 * Features:
 * - Loads dares from external dares.txt file
 * - 45 clickable cards with random dare assignments
 * - Modal popup for displaying dares
 * - Shuffle functionality
 * - Mobile responsive
 * =============================================
 */

// ============================================
// CONFIGURATION
// ============================================
const TOTAL_CARDS = 45;  // Total number of cards to display

// ============================================
// DOM ELEMENTS
// ============================================
const gameGrid = document.getElementById('gameGrid');
const modal = document.getElementById('modal');
const dareText = document.getElementById('dareText');
const closeBtn = document.getElementById('closeBtn');
const pickAnotherBtn = document.getElementById('pickAnotherBtn');
const shuffleBtn = document.getElementById('shuffleBtn');
const loadingOverlay = document.getElementById('loadingOverlay');

// ============================================
// GAME STATE
// ============================================
let allDares = [];          // Original list of all dares from file
let shuffledDares = [];     // Currently shuffled dares assigned to cards
let currentCardIndex = -1;  // Currently selected card index

// Card icons for visual variety
const cardIcons = ['🎲', '🎯', '🎪', '🎭', '🎨', '🎤', '🎬', '🎮', '🎵', '🎸', '🏆', '⭐', '💫', '🔥', '💥'];

// ============================================
// INITIALIZATION
// ============================================

/**
 * Initialize the game when DOM is loaded
 */
document.addEventListener('DOMContentLoaded', () => {
    initGame();
});

/**
 * Main initialization function
 * Loads dares and sets up the game
 */
async function initGame() {
    showLoading(true);
    
    try {
        // Load dares from external file
        await loadDares();
        
        // Validate we have enough dares
        if (!validateDares()) {
            return;
        }
        
        // Shuffle and assign dares to cards
        shuffleDares();
        
        // Create the game grid
        createCards();
        
        // Setup event listeners
        setupEventListeners();
        
    } catch (error) {
        console.error('Error initializing game:', error);
        alert('Error loading the game. Please make sure dares.txt exists in the same folder.');
    } finally {
        showLoading(false);
    }
}

// ============================================
// DATA LOADING
// ============================================

/**
 * Fetch and parse dares from the dares.txt file
 */
async function loadDares() {
    try {
        const response = await fetch('dares.txt');
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const text = await response.text();
        
        // Parse dares - split by newline and filter empty lines
        allDares = text
            .split('\n')
            .map(dare => dare.trim())
            .filter(dare => dare.length > 0);
        
        console.log(`Loaded ${allDares.length} dares from dares.txt`);
        
    } catch (error) {
        console.error('Error loading dares:', error);
        throw error;
    }
}

/**
 * Validate that we have enough dares for the game
 * @returns {boolean} True if valid, false otherwise
 */
function validateDares() {
    if (allDares.length < TOTAL_CARDS) {
        alert(`⚠️ Not enough dares!\n\nFound: ${allDares.length} dares\nRequired: ${TOTAL_CARDS} dares\n\nPlease add more dares to dares.txt file.`);
        showLoading(false);
        return false;
    }
    return true;
}

// ============================================
// GAME LOGIC
// ============================================

/**
 * Shuffle the dares array using Fisher-Yates algorithm
 * Ensures random distribution of dares across cards
 */
function shuffleDares() {
    // Create a copy of all dares
    let daresPool = [...allDares];
    
    // Fisher-Yates shuffle algorithm
    for (let i = daresPool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [daresPool[i], daresPool[j]] = [daresPool[j], daresPool[i]];
    }
    
    // Take only the first TOTAL_CARDS dares (ensures no duplicates)
    shuffledDares = daresPool.slice(0, TOTAL_CARDS);
    
    console.log('Dares shuffled and assigned to cards');
}

/**
 * Create all card elements in the grid
 */
function createCards() {
    // Clear existing cards
    gameGrid.innerHTML = '';
    
    // Create each card
    for (let i = 0; i < TOTAL_CARDS; i++) {
        const card = createCardElement(i);
        gameGrid.appendChild(card);
    }
}

/**
 * Create a single card element
 * @param {number} index - The card index (0-44)
 * @returns {HTMLElement} The card element
 */
function createCardElement(index) {
    const card = document.createElement('div');
    card.className = 'card';
    card.dataset.index = index;
    
    // Add staggered animation delay for entrance effect
    card.style.animationDelay = `${index * 0.03}s`;
    
    // Card number (1-45)
    const numberSpan = document.createElement('span');
    numberSpan.className = 'card-number';
    numberSpan.textContent = index + 1;
    
    // Random icon for visual variety
    const iconSpan = document.createElement('span');
    iconSpan.className = 'card-icon';
    iconSpan.textContent = cardIcons[index % cardIcons.length];
    
    card.appendChild(numberSpan);
    card.appendChild(iconSpan);
    
    // Add click event
    card.addEventListener('click', () => handleCardClick(index));
    
    return card;
}

/**
 * Handle card click event
 * @param {number} index - The clicked card index
 */
function handleCardClick(index) {
    // Store current card index
    currentCardIndex = index;
    
    // Add click animation to card
    const card = document.querySelector(`.card[data-index="${index}"]`);
    card.classList.add('clicked');
    setTimeout(() => card.classList.remove('clicked'), 300);
    
    // Show the dare in modal
    showDare(index);
    
    // Play click sound (optional - uncomment if you add sound)
    // playClickSound();
}

/**
 * Display the dare in the modal
 * @param {number} index - The card index
 */
function showDare(index) {
    // Get the dare for this card
    const dare = shuffledDares[index];
    
    // Update modal content
    dareText.textContent = dare;
    
    // Show modal with animation
    modal.classList.add('active');
    
    // Prevent body scroll when modal is open
    document.body.style.overflow = 'hidden';
}

/**
 * Close the modal
 */
function closeModal() {
    modal.classList.remove('active');
    
    // Re-enable body scroll
    document.body.style.overflow = '';
    
    // Reset current card index
    currentCardIndex = -1;
}

/**
 * Pick another dare for the current card
 * Useful when someone refuses their dare
 */
function pickAnotherDare() {
    if (currentCardIndex === -1) return;
    
    // Get a random dare that's not currently assigned to any card
    const availableDares = allDares.filter(dare => !shuffledDares.includes(dare));
    
    if (availableDares.length === 0) {
        // If all dares are used, just pick a random one from the pool
        const randomIndex = Math.floor(Math.random() * allDares.length);
        shuffledDares[currentCardIndex] = allDares[randomIndex];
    } else {
        // Pick a random available dare
        const randomIndex = Math.floor(Math.random() * availableDares.length);
        shuffledDares[currentCardIndex] = availableDares[randomIndex];
    }
    
    // Update the displayed dare
    dareText.textContent = shuffledDares[currentCardIndex];
    
    // Add a little animation to the text
    dareText.style.animation = 'none';
    dareText.offsetHeight; // Trigger reflow
    dareText.style.animation = 'bounceIn 0.5s ease';
}

/**
 * Shuffle all dares and reassign to cards
 */
function shuffleAllDares() {
    // Add shake animation to grid
    gameGrid.classList.add('shake');
    
    // Shuffle dares
    shuffleDares();
    
    // Recreate cards with new assignments
    setTimeout(() => {
        createCards();
        gameGrid.classList.remove('shake');
    }, 500);
    
    // Add visual feedback to button
    shuffleBtn.style.transform = 'scale(0.95)';
    setTimeout(() => {
        shuffleBtn.style.transform = '';
    }, 150);
    
    console.log('All dares reshuffled!');
}

// ============================================
// EVENT LISTENERS
// ============================================

/**
 * Setup all event listeners
 */
function setupEventListeners() {
    // Close button in modal
    closeBtn.addEventListener('click', closeModal);
    
    // Pick another dare button
    pickAnotherBtn.addEventListener('click', pickAnotherDare);
    
    // Shuffle button
    shuffleBtn.addEventListener('click', shuffleAllDares);
    
    // Close modal when clicking outside content
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });
    
    // Close modal with Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeModal();
        }
    });
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Show or hide the loading overlay
 * @param {boolean} show - Whether to show the overlay
 */
function showLoading(show) {
    if (show) {
        loadingOverlay.classList.add('active');
    } else {
        loadingOverlay.classList.remove('active');
    }
}

/**
 * Optional: Play a click sound effect
 * Uncomment and add a sound file to use
 */
// function playClickSound() {
//     const audio = new Audio('click.mp3');
//     audio.volume = 0.3;
//     audio.play().catch(() => {}); // Ignore errors if audio can't play
// }

// ============================================
// OPTIONAL: KEYBOARD NAVIGATION
// ============================================

/**
 * Allow keyboard navigation for accessibility
 */
document.addEventListener('keydown', (e) => {
    // Only if modal is not open
    if (modal.classList.contains('active')) return;
    
    // Number keys 1-9 to select cards 1-9
    if (e.key >= '1' && e.key <= '9') {
        const cardIndex = parseInt(e.key) - 1;
        if (cardIndex < TOTAL_CARDS) {
            handleCardClick(cardIndex);
        }
    }
    
    // 'S' key to shuffle
    if (e.key.toLowerCase() === 's') {
        shuffleAllDares();
    }
});

// ============================================
// CONSOLE WELCOME MESSAGE
// ============================================
console.log(`
╔═══════════════════════════════════════╗
║     🎲 DARE GAME - COLLEGE EDITION    ║
║                                       ║
║   Press 'S' to shuffle dares          ║
║   Press 1-9 to select cards 1-9       ║
║   Press 'Esc' to close modal          ║
╚═══════════════════════════════════════╝
`);
