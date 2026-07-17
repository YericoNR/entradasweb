export function renderScene09({ config }) {
  return `
    <section class="scene scene--centered">
      <div class="scene__inner">
        <div class="gift-envelope"></div>
        <p class="scene__eyebrow">Regalos</p>
        <h2 class="scene__title">${config.gifts.title}</h2>
        <p class="scene__copy">${config.gifts.message}</p>
      </div>
    </section>
  `;
}
