export function renderScene03({ config }) {
  return `
    <section class="scene scene--centered" style="--scene-background: url('${config.visuals.backgrounds.paper}')">
      <div class="scene__inner">
        <p class="scene__eyebrow">Con gratitud</p>
        <p class="scene__copy">${config.story.hostMessage}</p>
      </div>
    </section>
  `;
}
