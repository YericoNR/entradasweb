export function initCountdowns(targetDateTime) {
  const countdownElement = document.querySelector("[data-countdown]");
  if (!countdownElement) {
    return;
  }

  const target = new Date(targetDateTime).getTime();

  function update() {
    const difference = Math.max(target - Date.now(), 0);
    const days = Math.floor(difference / (1000 * 60 * 60 * 24));
    const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((difference / (1000 * 60)) % 60);
    const seconds = Math.floor((difference / 1000) % 60);

    countdownElement.querySelectorAll("[data-unit]").forEach((node) => {
      const unit = node.getAttribute("data-unit");
      const value = { days, hours, minutes, seconds }[unit];
      node.textContent = String(value).padStart(2, "0");
    });
  }

  update();
  window.setInterval(update, 1000);
}
