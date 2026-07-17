import { loadExperienceConfig } from "./modules/config-loader.js";
import { SceneRegistry } from "./modules/scene-registry.js";
import { startParticleSystems } from "./modules/visual-effects.js";
import { createAudioController } from "./modules/audio-controller.js";
import { initCountdowns } from "./modules/countdown.js";

const loaderElement = document.querySelector("#loader");
const experienceElement = document.querySelector("#experience");

async function bootstrap() {
  try {
    const experienceConfig = await loadExperienceConfig();
    document.title = experienceConfig.site.title;

    const audioController = createAudioController(experienceConfig.audio);
    const sceneRegistry = new SceneRegistry(experienceConfig, audioController);
    experienceElement.innerHTML = sceneRegistry.render();
    experienceElement.hidden = false;

    initInteractions(audioController, experienceConfig);
    initCountdowns(experienceConfig.event.dateTime);
    startParticleSystems();

    window.requestAnimationFrame(() => {
      loaderElement.classList.add("is-hidden");
    });
  } catch (error) {
    console.error(error);
    experienceElement.hidden = false;
    experienceElement.innerHTML = `
      <section class="scene scene--centered">
        <div class="scene__inner">
          <p class="scene__eyebrow">Estado</p>
          <h1 class="scene__title">Invitación no disponible</h1>
          <div class="status-box">
            <p class="scene__copy">No fue posible cargar <code>invite.json</code> ni la configuración necesaria.</p>
            <p class="scene__meta">Si abriste esta carpeta como archivo local y tu navegador bloqueó la lectura, usa el dato embebido generado por el panel o súbela tal cual al hosting.</p>
          </div>
        </div>
      </section>
    `;
    loaderElement.classList.add("is-hidden");
  }
}

function initInteractions(audioController, experienceConfig) {
  const sealButton = document.querySelector("[data-seal-trigger]");
  if (sealButton) {
    sealButton.addEventListener("click", async () => {
      sealButton.disabled = true;
      globalThis.gsap?.to(sealButton, {
        scale: 0.72,
        opacity: 0,
        rotate: -8,
        duration: 0.55,
        onComplete: () => sealButton.classList.add("hidden"),
      });
      if ("vibrate" in navigator) {
        navigator.vibrate?.([50, 20, 80]);
      }
      await audioController.playSealSequence();
      const status = document.querySelector("[data-seal-status]");
      status?.classList.remove("hidden");
      if (status && globalThis.gsap) {
        globalThis.gsap.fromTo(status, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8 });
      }
      document.querySelector("#scene-02")?.scrollIntoView({ behavior: "smooth" });
    }, { once: true });
  }

  document.querySelectorAll("[data-location-link]").forEach((anchor) => {
    anchor.setAttribute("href", experienceConfig.event.location.mapUrl);
  });

  if (globalThis.gsap) {
    globalThis.gsap.fromTo(".loader__enso", { scale: 0.92 }, { scale: 1.08, duration: 1.1, yoyo: true, repeat: -1, ease: "sine.inOut" });
    globalThis.gsap.utils.toArray(".scene__inner").forEach((card, index) => {
      globalThis.gsap.fromTo(card, {
        opacity: 0,
        y: 48,
        filter: "blur(12px)",
      }, {
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
        duration: 1.1,
        delay: Math.min(index * 0.06, 0.5),
        ease: "power3.out",
        scrollTrigger: undefined,
      });
    });
  }
}

bootstrap();
