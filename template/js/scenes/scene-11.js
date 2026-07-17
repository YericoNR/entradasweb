export function renderScene11({ config }) {
  return `
    <section class="scene scene--centered" style="--scene-background: url('${config.visuals.backgrounds.finale}')">
      <div class="scene__inner">
        <p class="scene__eyebrow">Cierre</p>
        <h2 class="scene__title">${config.closing.title}</h2>
        <p class="scene__copy">${config.closing.message}</p>
      </div>
    </section>
  `;
}
