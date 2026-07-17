export function renderScene02({ config }) {
  return `
    <section id="scene-02" class="scene scene--centered" style="--scene-background: url('${config.visuals.backgrounds.silk}')">
      <div class="scene__inner">
        <p class="scene__eyebrow">${config.event.badge}</p>
        <h2 class="scene__title">${config.event.title}</h2>
        <p class="scene__script">${config.event.celebrant}</p>
      </div>
    </section>
  `;
}
