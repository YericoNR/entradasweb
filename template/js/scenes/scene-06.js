export function renderScene06({ config }) {
  return `
    <section class="scene scene--centered" style="--scene-background: url('${config.visuals.backgrounds.parchment}')">
      <div class="scene__inner">
        <p class="scene__eyebrow">Fecha</p>
        <h2 class="scene__title">${config.event.dateDisplay}</h2>
        <p class="scene__subtitle">${config.event.timeDisplay}</p>
      </div>
    </section>
  `;
}
