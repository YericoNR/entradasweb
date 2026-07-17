export function renderScene04({ config }) {
  return `
    <section class="scene">
      <div class="scene__inner portrait-frame">
        <img src="${config.visuals.gallery.hero}" alt="Retrato principal de ${config.event.celebrant}">
        <div>
          <p class="scene__eyebrow">Retrato</p>
          <h2 class="scene__title">${config.gallery.title}</h2>
          <p class="scene__copy">${config.gallery.description}</p>
        </div>
      </div>
    </section>
  `;
}
