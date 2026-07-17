export function renderScene01({ config }) {
  return `
    <section id="scene-01" class="scene scene--centered" style="--scene-background: url('${config.visuals.backgrounds.opening}')">
      <div class="scene__inner">
        <p class="scene__eyebrow">Experiencia privada</p>
        <p class="scene__script">${config.invite.saludo}</p>
        <h1 class="scene__title glow-sweep">${config.invite.nombre}</h1>
        <p class="scene__subtitle">Invitación válida para ${config.invite.personas} personas.</p>
        <div class="cta-row">
          <button class="seal-button float-soft" data-seal-trigger type="button">
            <span>Romper sello</span>
          </button>
        </div>
        <p class="invitation-pill hidden" data-seal-status>El pergamino se ha abierto.</p>
      </div>
    </section>
  `;
}
