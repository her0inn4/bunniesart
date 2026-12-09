// Модуль умной подгрузки изображений и видеофайлов
const MediaLoader = {
  findImage(candidates, onSuccess, onFail) {
    let i = 0;
    function tryNext() {
      if (i >= candidates.length) {
        if (onFail) onFail();
        return;
      }
      const img = new Image();
      const src = candidates[i++];
      img.onload = () => onSuccess(src);
      img.onerror = tryNext;
      img.src = src;
    }
    tryNext();
  },

  loadVideo(videoElement, containerElement, shortNum) {
    containerElement.classList.add("hidden");
    videoElement.pause();
    videoElement.removeAttribute("src");
    videoElement.load();

    const candidates = [`media/media${shortNum}.mp4`, `media/media${shortNum}.webm`];
    let idx = 0;

    function tryNext() {
      if (idx >= candidates.length) {
        containerElement.classList.add("hidden");
        return;
      }
      videoElement.src = candidates[idx++];
    }

    videoElement.onloadeddata = () => {
      containerElement.classList.remove("hidden");
      videoElement.play().catch(() => {});
    };

    videoElement.onerror = tryNext;
    tryNext();
  },

  stopVideo(videoElement, containerElement) {
    videoElement.pause();
    containerElement.classList.add("hidden");
  }
};
