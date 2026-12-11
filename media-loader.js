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
    containerElement.classList.remove("hidden");
    videoElement.pause();

    const candidates = [`media/media${shortNum}.mp4`, `media/media${shortNum}.webm`];
    let idx = 0;

    function tryNext() {
      if (idx >= candidates.length) return;
      videoElement.src = candidates[idx++];
      videoElement.load();
    }

    videoElement.oncanplay = () => {
      videoElement.play().catch(() => {});
    };

    videoElement.onerror = tryNext;
    tryNext();
  },

  stopVideo(videoElement) {
    videoElement.pause();
  }
};
