export function startParticleSystems() {
  startCanvasSystem(document.querySelector("#particles-canvas"), {
    count: 40,
    color: "rgba(212, 175, 55, 0.65)",
    radius: [1, 3],
    speed: [0.1, 0.45],
  });

  startCanvasSystem(document.querySelector("#petals-canvas"), {
    count: 18,
    color: "rgba(255, 183, 197, 0.55)",
    radius: [4, 10],
    speed: [0.35, 0.9],
  });
}

function startCanvasSystem(canvas, options) {
  if (!canvas) {
    return;
  }

  const context = canvas.getContext("2d");
  const particles = [];

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function randomBetween(min, max) {
    return Math.random() * (max - min) + min;
  }

  function createParticle() {
    return {
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      radius: randomBetween(...options.radius),
      speed: randomBetween(...options.speed),
      drift: randomBetween(-0.3, 0.3),
    };
  }

  function draw() {
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = options.color;

    particles.forEach((particle) => {
      particle.y += particle.speed;
      particle.x += particle.drift;

      if (particle.y > canvas.height + particle.radius) {
        Object.assign(particle, createParticle(), { y: -particle.radius });
      }

      context.beginPath();
      context.ellipse(particle.x, particle.y, particle.radius, particle.radius * 0.75, 0, 0, Math.PI * 2);
      context.fill();
    });

    window.requestAnimationFrame(draw);
  }

  resize();
  particles.push(...Array.from({ length: options.count }, createParticle));
  window.addEventListener("resize", resize);
  draw();
}
