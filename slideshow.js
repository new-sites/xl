(() => {
  const carousel = document.querySelector(".hero");
  const images = [...carousel.querySelectorAll(".hero-media img")];
  const dots = [...carousel.querySelectorAll(".slide-dots button")];
  const controls = carousel.querySelector(".carousel-controls");
  const pauseButton = controls.querySelector(".slide-pause");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const animationOptions = { duration: 650, easing: "cubic-bezier(.22, .61, .36, 1)", fill: "both" };

  let active = 0;
  let requested = 0;
  let paused = reducedMotion.matches;
  let timer;
  let transition;

  function finishTransition() {
    if (!transition) return;
    const { outgoing, animations } = transition;
    transition = null;
    outgoing.hidden = true;
    animations.forEach((animation) => animation.cancel());
  }

  async function select(index, direction) {
    const nextIndex = (index + images.length) % images.length;
    const selection = ++requested;
    if (nextIndex === active) return;

    const incoming = images[nextIndex];
    if (!incoming.complete) {
      try {
        await incoming.decode();
      } catch {
        return;
      }
      if (selection !== requested) return;
    }
    if (!incoming.naturalWidth) return;

    finishTransition();
    const outgoing = images[active];
    active = nextIndex;
    incoming.hidden = false;
    dots.forEach((button, position) => button.setAttribute("aria-pressed", String(position === active)));

    if (reducedMotion.matches || typeof incoming.animate !== "function") {
      outgoing.hidden = true;
      return;
    }

    const offset = direction * 100;
    const animations = [
      outgoing.animate([{ transform: "translateX(0)" }, { transform: `translateX(${-offset}%)` }], animationOptions),
      incoming.animate([{ transform: `translateX(${offset}%)` }, { transform: "translateX(0)" }], animationOptions),
    ];
    const currentTransition = { outgoing, animations };
    transition = currentTransition;
    try {
      await animations[1].finished;
    } catch {
      // Another selection or a motion preference change can end the animation.
    } finally {
      if (transition === currentTransition) finishTransition();
    }
  }

  function syncPlayback() {
    clearInterval(timer);
    pauseButton.textContent = paused ? "Resume slideshow" : "Pause slideshow";
    if (!paused && !document.hidden) {
      timer = setInterval(() => {
        if (!carousel.querySelector(":focus-visible")) select(active + 1, 1);
      }, 3000);
    }
  }

  async function selectManually(index, direction, control) {
    if (control.getAttribute("aria-busy") === "true") return;
    control.setAttribute("aria-busy", "true");
    syncPlayback();
    try {
      await select(index, direction);
    } finally {
      control.removeAttribute("aria-busy");
    }
  }

  dots.forEach((button, index) => {
    button.addEventListener("click", () => {
      const forward = (index - active + images.length) % images.length;
      selectManually(index, forward <= images.length / 2 ? 1 : -1, button);
    });
  });
  controls.querySelector('[data-slide="previous"]').addEventListener("click", (event) => selectManually(active - 1, -1, event.currentTarget));
  controls.querySelector('[data-slide="next"]').addEventListener("click", (event) => selectManually(active + 1, 1, event.currentTarget));
  pauseButton.addEventListener("click", () => {
    paused = !paused;
    syncPlayback();
  });
  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches) {
      paused = true;
      finishTransition();
    }
    syncPlayback();
  });
  document.addEventListener("visibilitychange", syncPlayback);

  controls.hidden = false;
  syncPlayback();
})();
