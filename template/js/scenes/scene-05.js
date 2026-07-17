export function renderScene05({ config }) {
  return `
    <section class="scene scene--centered" style="--scene-background: url('${config.visuals.backgrounds.fog}')">
      <div class="scene__inner">
        <p class="scene__eyebrow">Cuenta regresiva</p>
        <h2 class="scene__title">${config.countdown.title}</h2>
        <div class="countdown" data-countdown>
          ${["days", "hours", "minutes", "seconds"].map((unit) => `
            <div class="countdown__item">
              <span class="countdown__value" data-unit="${unit}">00</span>
              <span class="countdown__label">${config.countdown.labels[unit]}</span>
            </div>
          `).join("")}
        </div>
      </div>
    </section>
  `;
}
