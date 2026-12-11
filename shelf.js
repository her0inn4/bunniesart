let currentIndex = 0;
let isAnimating = false;
let openBoxTimer = null;

const shelf = document.getElementById("shelf");
const modal = document.getElementById("modal");
const bgLayers = [
  document.getElementById("dynamicBgA"),
  document.getElementById("dynamicBgB")
];
let activeBgIdx = 0;

const modalVideo = document.getElementById("modalVideo");
const videoTile = document.getElementById("videoTile");
const spoilerBar = document.getElementById("spoilerBar");
const impressionText = document.getElementById("impressionText");
const revealBtn = document.getElementById("revealBtn");
const physicalDisc = document.getElementById("physicalDisc");
const closedBoxStage = document.getElementById("closedBoxStage");
const closedBoxFront = document.getElementById("closedBoxFront");
const closedFallbackTitle = document.getElementById("closedFallbackTitle");

shelf.innerHTML = "";
function clearHoverBackground() {
  bgLayers.forEach(layer => layer.classList.remove("active"));
}

function setHoverBackground(index) {
  const f = films[index];
  const shortNum = index + 1;
  MediaLoader.findImage(
    [`media/bg${shortNum}.jpg`, `media/bg${shortNum}.jpeg`, `media/bg${shortNum}.png`, `media/${f.num}.jpg`],
    (src) => {
      const nextIdx = 1 - activeBgIdx;
      bgLayers[nextIdx].style.backgroundImage = `url('${src}')`;
      bgLayers[nextIdx].classList.add("active");
      bgLayers[activeBgIdx].classList.remove("active");
      activeBgIdx = nextIdx;
    },
    () => clearHoverBackground()
  );
}


films.forEach((film, index) => {
  const shortNum = index + 1;
  const spine = document.createElement("div");
  spine.className = "dvd-spine";
  if (film.height) spine.style.height = `${film.height}px`;
  spine.style.background = `linear-gradient(180deg, #13151b 0%, ${film.color} 32%, #101217 100%)`;
  spine.style.color = film.text;

  spine.innerHTML = `
    <div class="spine-dvd-cap">
      <span class="dvd-logo-top">DVD</span>
      <span class="dvd-logo-sub">VIDEO</span>
    </div>
    <div class="spine-thumb" style="background-color: ${film.color}"></div>
    <span class="spine-cat">CV-${film.num}</span>
    <span class="spine-title">${film.title}</span>
    <div class="spine-bottom-cap">
      <span class="spine-year">${film.year}</span>
      <span class="spine-studio">EDITION</span>
    </div>
  `;

  const thumbEl = spine.querySelector(".spine-thumb");
  MediaLoader.findImage(
    [`media/poster${film.num}.jpg`, `media/poster${film.num}.png`,`media/poster${film.num}.jpeg`, `media/bg${shortNum}.jpg`],
    (src) => { thumbEl.style.backgroundImage = `url('${src}')`; }
  );

  spine.addEventListener("mouseenter", () => {
    if (!isAnimating && !modal.classList.contains("active")) setHoverBackground(index);
  });
  spine.addEventListener("mouseleave", () => {
    if (!isAnimating && !modal.classList.contains("active")) clearHoverBackground();
  });
  spine.addEventListener("click", () => pullAndOpenFilm(index));
  shelf.appendChild(spine);
});
function pullAndOpenFilm(index) {
  if (isAnimating) return;
  isAnimating = true;

  const f = films[index];
  const spines = shelf.querySelectorAll(".dvd-spine");
  shelf.classList.add("pulling");
  spines.forEach((el, i) => el.classList.toggle("is-pulling", i === index));

  setHoverBackground(index);

  closedBoxFront.classList.remove("has-poster");
  closedBoxFront.style.backgroundImage = `linear-gradient(145deg, ${f.color} 0%, #0d0f14 100%)`;
  closedFallbackTitle.textContent = f.title;

  MediaLoader.findImage(
    [`media/poster${f.num}.jpg`,  `media/poster${f.num}.jpeg`, `media/poster${f.num}.png`],
    (src) => {
      closedBoxFront.style.backgroundImage = `url('${src}')`;
      closedBoxFront.classList.add("has-poster");
    }
  );

  const finishOpening = () => {
    clearTimeout(openBoxTimer);
    closedBoxStage.onclick = null;
    closedBoxStage.classList.remove("active");
    openFilm(index);

    setTimeout(() => {
      shelf.classList.remove("pulling");
      spines.forEach((el) => el.classList.remove("is-pulling"));
      isAnimating = false;
    }, 300);
  };

  setTimeout(() => {
    closedBoxStage.classList.add("active");
    closedBoxStage.onclick = finishOpening;
    openBoxTimer = setTimeout(finishOpening, 1600);
  }, 350);
}

revealBtn.addEventListener("click", () => {
  spoilerBar.classList.add("hidden");
  impressionText.classList.remove("collapsed");
});

document.getElementById("randomBtn").addEventListener("click", () => {
  pullAndOpenFilm(Math.floor(Math.random() * films.length));
});

function openFilm(index) {
  currentIndex = index;
  const f = films[index];
  const shortNum = index + 1;

  setHoverBackground(index);
  physicalDisc.style.backgroundImage = `radial-gradient(circle, ${f.color} 0%, #0e1015 100%)`;

  MediaLoader.findImage(
    [`media/poster${f.num}.jpg`, `media/poster${f.num}.jpeg`, `media/poster${f.num}.png`],
    (src) => { physicalDisc.style.backgroundImage = `url('${src}')`; }
  );

  MediaLoader.loadVideo(modalVideo, videoTile, shortNum);

  document.getElementById("cardWorld").textContent = f.world;
  document.getElementById("cardTitle").textContent = f.title;
  document.getElementById("cardMeta").textContent = f.meta;
  document.getElementById("cardVisual").textContent = f.visual;
  document.getElementById("cardWhy").textContent = f.why;

  const quoteEl = document.getElementById("cardQuote");
  if (f.quote) {
    quoteEl.textContent = f.quote;
    quoteEl.style.display = "block";
  } else {
    quoteEl.style.display = "none";
  }

  if (f.hasSpoilers) {
    spoilerBar.classList.remove("hidden");
    impressionText.classList.add("collapsed");
  } else {
    spoilerBar.classList.add("hidden");
    impressionText.classList.remove("collapsed");
  }

  const paletteBox = document.getElementById("cardPalette");
  paletteBox.innerHTML = "";
  f.palette.forEach(hex => {
    const item = document.createElement("div");
    item.className = "swatch";
    item.innerHTML = `<span class="swatch-dot" style="background:${hex}"></span><span>${hex}</span>`;
    paletteBox.appendChild(item);
  });

  modal.classList.add("active");
}

function closeFilm() {
  modal.classList.remove("active");
  closedBoxStage.classList.remove("active");
  MediaLoader.stopVideo(modalVideo, videoTile);
  clearHoverBackground();
}

function flipToFilm(newIndex) {
  modal.classList.remove("active");
  setTimeout(() => openFilm(newIndex), 250);
}

document.getElementById("closeModal").addEventListener("click", closeFilm);
document.getElementById("prevBtn").addEventListener("click", () => flipToFilm((currentIndex - 1 + films.length) % films.length));
document.getElementById("nextBtn").addEventListener("click", () => flipToFilm((currentIndex + 1) % films.length));
modal.addEventListener("click", (e) => { if (e.target === modal) closeFilm(); });
// Фоновая предзагрузка постеров при открытии страницы
window.addEventListener("load", () => {
  films.forEach((f) => {
    MediaLoader.findImage([`media/poster${f.num}.jpg`, `media/poster${f.num}.jpeg`, `media/poster${f.num}.png`], () => {});
  });
});
// Автоматическая реакция на касание и скольжение пальцем по полке (для смартфонов)
let lastTouchedIndex = -1;

function handleShelfTouch(e) {
  if (isAnimating || modal.classList.contains("active")) return;
  const touch = e.touches[0];
  if (!touch) return;

  // Определяем, над каким элементом сейчас находится палец
  const target = document.elementFromPoint(touch.clientX, touch.clientY);
  const spine = target ? target.closest(".dvd-spine") : null;

  if (spine) {
    const idx = Number(spine.dataset.index);
    if (idx !== lastTouchedIndex) {
      lastTouchedIndex = idx;
      shelf.querySelectorAll(".dvd-spine").forEach((el, i) => {
        el.classList.toggle("touch-hover", i === idx);
      });
      setHoverBackground(idx);
    }
  }
}

shelf.addEventListener("touchstart", handleShelfTouch, { passive: true });
shelf.addEventListener("touchmove", handleShelfTouch, { passive: true });
shelf.addEventListener("touchend", () => {
  lastTouchedIndex = -1;
  shelf.querySelectorAll(".dvd-spine").forEach((el) => el.classList.remove("touch-hover"));
});
