export function createAudioController(audioConfig) {
  const music = document.querySelector("#bg-music");
  const seal = document.querySelector("#sfx-seal");
  const paper = document.querySelector("#sfx-paper");
  const scroll = document.querySelector("#sfx-scroll");

  music.src = audioConfig.music;
  seal.src = audioConfig.sfxSeal;
  paper.src = audioConfig.sfxPaper;
  scroll.src = audioConfig.sfxTransition;

  return {
    async playSealSequence() {
      await playSafe(seal);
      await playSafe(paper);
      music.volume = 0.72;
      await playSafe(music);
    },
    async playTransition() {
      await playSafe(scroll);
    },
  };
}

async function playSafe(element) {
  if (!element?.src) {
    return;
  }

  try {
    element.currentTime = 0;
    await element.play();
  } catch {
    // Silencia errores de autoplay y mantiene la experiencia funcional.
  }
}
