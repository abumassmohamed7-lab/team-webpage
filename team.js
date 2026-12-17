document.addEventListener("DOMContentLoaded", () => {
  // 1. Smart image extension fallback so every image loads reliably
  const allImgs = document.querySelectorAll("img[data-fallbacks]");
  allImgs.forEach((img) => {
    const fallbacks = img.dataset.fallbacks
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    let idx = 0;

    img.addEventListener("error", () => {
      if (idx < fallbacks.length) {
        img.src = fallbacks[idx++];
      }
    });
  });

  // 2. 3D Orbital Ring Carousel for "OUR TEAM"
  const stage = document.getElementById("orbitalStage");
  const cards = Array.from(document.querySelectorAll(".orbit-card"));
  const dots = Array.from(document.querySelectorAll(".orbit-dot"));
  const prevBtn = document.getElementById("prevOrbitBtn");
  const nextBtn = document.getElementById("nextOrbitBtn");

  if (!stage || cards.length === 0) return;

  const total = cards.length;
  const stepAngle = (Math.PI * 2) / total;

  let currentAngle = 0;
  let targetAngle = 0;
  let isDragging = false;
  let dragStartX = 0;
  let dragStartAngle = 0;

  function getOrbitMetrics() {
    const width = stage.clientWidth;
    if (width < 560) {
      return { radiusX: width * 0.36, radiusZ: 90, minScale: 0.78 };
    }
    if (width < 960) {
      return { radiusX: width * 0.38, radiusZ: 120, minScale: 0.8 };
    }
    return { radiusX: Math.min(520, width * 0.39), radiusZ: 145, minScale: 0.82 };
  }

  function updateActiveIndicators(angle) {
    let closestIndex = 0;
    let bestDepth = -Infinity;

    for (let i = 0; i < total; i++) {
      const theta = angle + i * stepAngle;
      const depth = Math.cos(theta);
      if (depth > bestDepth) {
        bestDepth = depth;
        closestIndex = i;
      }
    }

    cards.forEach((card, i) => {
      card.classList.toggle("is-center", i === closestIndex);
    });

    dots.forEach((dot, i) => {
      dot.classList.toggle("is-selected", i === closestIndex);
    });
  }

  function renderOrbit() {
    currentAngle += (targetAngle - currentAngle) * 0.1;

    const { radiusX, radiusZ, minScale } = getOrbitMetrics();

    cards.forEach((card, i) => {
      const theta = currentAngle + i * stepAngle;
      const x = Math.sin(theta) * radiusX;
      const z = Math.cos(theta) * radiusZ;

      const normZ = (z + radiusZ) / (2 * radiusZ);
      const scale = minScale + normZ * (1.02 - minScale);
      const opacity = 0.72 + normZ * 0.28;
      const rotateY = (Math.sin(theta) * -26).toFixed(2);
      const zIndex = Math.round(normZ * 40) + 10;

      card.style.transform = `translate3d(${x.toFixed(1)}px, ${(1 - normZ) * 8}px, ${z.toFixed(1)}px) rotateY(${rotateY}deg) scale(${scale.toFixed(3)})`;
      card.style.opacity = opacity.toFixed(2);
      card.style.zIndex = zIndex;
    });

    updateActiveIndicators(currentAngle);
    requestAnimationFrame(renderOrbit);
  }

  function focusMember(index) {
    const desired = -index * stepAngle;
    const twoPi = Math.PI * 2;
    let diff = (desired - targetAngle) % twoPi;
    if (diff > Math.PI) diff -= twoPi;
    if (diff < -Math.PI) diff += twoPi;
    targetAngle += diff;
  }

  // Drag to rotate orbit
  stage.addEventListener("pointerdown", (e) => {
    isDragging = true;
    dragStartX = e.clientX;
    dragStartAngle = targetAngle;
  });

  window.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartX;
    targetAngle = dragStartAngle + dx * 0.008;
  });

  window.addEventListener("pointerup", () => {
    isDragging = false;
  });

  // Gentle cursor orbit control on desktop
  stage.addEventListener("mousemove", (e) => {
    if (isDragging || window.innerWidth <= 768) return;
    const rect = stage.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    targetAngle = -relX * 1.15;
  });

  // Click a card or press Enter/Space to bring it to front
  cards.forEach((card, idx) => {
    card.addEventListener("click", () => focusMember(idx));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        focusMember(idx);
      }
    });
  });

  // Prev / Next arrows
  prevBtn?.addEventListener("click", () => {
    targetAngle += stepAngle;
  });

  nextBtn?.addEventListener("click", () => {
    targetAngle -= stepAngle;
  });

  // Dot buttons
  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const targetIdx = Number(dot.dataset.target);
      if (!Number.isNaN(targetIdx)) {
        focusMember(targetIdx);
      }
    });
  });

  // Start centered on Shahd (index 0)
  focusMember(0);
  currentAngle = targetAngle;
  renderOrbit();
});