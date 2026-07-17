export function renderScene10({ config }) {
  return `
    <section class="scene">
      <div class="scene__inner final-art">
        <img src="${config.visuals.gallery.finale}" alt="Imagen final de la experiencia">
        <p class="scene__eyebrow">Versículo</p>
        <h2 class="scene__title">${config.blessing.title}</h2>
        <p class="scene__copy">${config.blessing.verse}</p>
      </div>
    </section>
  `;
}
