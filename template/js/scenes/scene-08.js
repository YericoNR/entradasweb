export function renderScene08({ config }) {
  return `
    <section class="scene">
      <div class="scene__inner card-grid">
        <div>
          <p class="scene__eyebrow">Dress code</p>
          <h2 class="scene__title">${config.dressCode.title}</h2>
          <p class="scene__copy">${config.dressCode.description}</p>
        </div>
        <img src="${config.visuals.gallery.dressCode}" alt="Ilustración de vestimenta sugerida">
      </div>
    </section>
  `;
}
