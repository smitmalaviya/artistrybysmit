// slideshow homepage 

const carousel = document.getElementById("artCarousel");
const cards = Array.from(carousel.querySelectorAll(".home-art-card"));

let currentIndex = 0;
let isMoving = false;

const AUTO_DELAY = 1500;
const TRANSITION_TIME = 550;

let autoTimer;
let resumeTimer;

function renderCards() {
  const total = cards.length;

  cards.forEach((card, i) => {
    card.removeAttribute("data-position");

    const distance = (i - currentIndex + total) % total;

    if (distance === 0) {
      card.dataset.position = "active";
    } else if (distance === 1) {
      card.dataset.position = "right";
    } else if (distance === total - 1) {
      card.dataset.position = "left";
    } else {
      card.dataset.position = "hidden";
    }
  });
}

function moveArtwork(direction) {
  if (isMoving || cards.length < 2) return;

  isMoving = true;

  const currentCard = cards[currentIndex];

  // Make a temporary copy of the outgoing artwork
  const outgoing = currentCard.cloneNode(true);

  outgoing.classList.add("departure");
  outgoing.removeAttribute("data-position");
  outgoing.setAttribute("aria-hidden", "true");
  outgoing.removeAttribute("href");

  carousel.appendChild(outgoing);

  // Move to the next or previous artwork
  currentIndex =
    (currentIndex + direction + cards.length) % cards.length;

  renderCards();

  // Animate the outgoing artwork
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      outgoing.classList.add(
        direction === 1 ? "leave-left" : "leave-right"
      );
    });
  });

  setTimeout(() => {
    outgoing.remove();
    isMoving = false;
  }, TRANSITION_TIME);
}

// Automatic slideshow
function startAutoplay() {
  clearInterval(autoTimer);

  autoTimer = setInterval(() => {
    if (!isMoving) {
      moveArtwork(1);
    }
  }, AUTO_DELAY);
}

function pauseAutoplay() {
  clearInterval(autoTimer);
}

function resumeAutoplay() {
  clearTimeout(resumeTimer);

  resumeTimer = setTimeout(() => {
    startAutoplay();
  }, 3000);
}

// Pause when mouse is over the carousel
carousel.addEventListener("mouseenter", pauseAutoplay);
carousel.addEventListener("mouseleave", startAutoplay);

// Mouse and touch swipe
let startX = 0;
let currentX = 0;
let isDragging = false;
let hasDragged = false;

carousel.addEventListener("pointerdown", (e) => {
  if (isMoving) return;

  startX = e.clientX;
  currentX = startX;
  isDragging = true;
  hasDragged = false;

  carousel.setPointerCapture(e.pointerId);
  pauseAutoplay();
});

carousel.addEventListener("pointermove", (e) => {
  if (!isDragging) return;

  currentX = e.clientX;

  const distance = currentX - startX;

  if (Math.abs(distance) > 5) {
    hasDragged = true;
  }

  const activeCard = cards[currentIndex];

  if (hasDragged && activeCard) {
    activeCard.style.transition = "none";
    activeCard.style.transform =
      `translate(calc(-50% + ${distance}px), -50%)`;
  }
});

carousel.addEventListener("pointerup", () => {
  if (!isDragging) return;

  const distance = currentX - startX;

  isDragging = false;

  const activeCard = cards[currentIndex];

  if (activeCard) {
    activeCard.style.transition = "";
    activeCard.style.transform = "";
  }

  if (Math.abs(distance) > 60) {
    moveArtwork(distance < 0 ? 1 : -1);
  }

  if (hasDragged) {
    carousel.dataset.swiped = "true";

    setTimeout(() => {
      delete carousel.dataset.swiped;
    }, 100);
  }

  resumeAutoplay();
});

carousel.addEventListener("pointercancel", () => {
  isDragging = false;

  const activeCard = cards[currentIndex];

  if (activeCard) {
    activeCard.style.transition = "";
    activeCard.style.transform = "";
  }

  resumeAutoplay();
});

// Prevent accidental navigation after dragging
carousel.addEventListener("click", (e) => {
  if (carousel.dataset.swiped === "true") {
    e.preventDefault();
    e.stopPropagation();
  }
}, true);

// Prevent browser's native image dragging
carousel.addEventListener("dragstart", (e) => {
  e.preventDefault();
});

// Start
renderCards();
startAutoplay();