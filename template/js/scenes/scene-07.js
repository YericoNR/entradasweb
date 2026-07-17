export function renderScene07({ config }) {
  return `
    <section class="scene">
      <div class="scene__inner map-panel">
        <div>
          <p class="scene__eyebrow">Ubicación</p>
          <h2 class="scene__title">${config.event.location.name}</h2>
          <p class="scene__copy">${config.event.location.address}</p>
          <div class="cta-row">
            <a class="btn" data-location-link target="_blank" rel="noreferrer">Ver ubicación</a>
          </div>
        </div>
        <img src="${config.visuals.gallery.mapPreview}" alt="Vista previa del lugar del evento">
      </div>
    </section>
  `;
}
