const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(pointer: fine)").matches;

const SELECTORS = [
  ".vf-hero-copy > *",
  ".vf-hero-side > *",
  ".vf-intro-content > *",
  ".vf-section-head > *",
  ".vf-op-card",
  ".vf-process-layout > *",
  ".vf-steps > div",
  ".vf-footer-main > *",
  ".vf-inner > *",
  ".vf-sub-list > button",
  ".vf-project",
  ".vf-form-shell > *"
];

let observer;
let mutationObserver;

function addProgressBar() {
  if (document.querySelector(".vf-scroll-progress")) return;
  const bar = document.createElement("div");
  bar.className = "vf-scroll-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);

  let ticking = false;
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const progress = max > 0 ? window.scrollY / max : 0;
    bar.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
    ticking = false;
  };
  window.addEventListener("scroll", () => {
    if (!ticking) {
      window.requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });
  update();
}

function observeElements(root = document) {
  if (reduceMotion || !observer) return;
  SELECTORS.forEach(selector => {
    root.querySelectorAll(selector).forEach((element, index) => {
      if (element.dataset.motionObserved) return;
      element.dataset.motionObserved = "true";
      element.classList.add("vf-reveal");
      element.style.setProperty("--reveal-delay", `${Math.min(index % 6, 5) * 75}ms`);
      observer.observe(element);
    });
  });
}

function addPointerDepth() {
  if (!finePointer || reduceMotion) return;
  document.querySelectorAll(".vf-op-card, .vf-project").forEach(card => {
    if (card.dataset.depthReady) return;
    card.dataset.depthReady = "true";
    card.addEventListener("pointermove", event => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.setProperty("--pointer-x", `${x * 18}px`);
      card.style.setProperty("--pointer-y", `${y * 18}px`);
    });
    card.addEventListener("pointerleave", () => {
      card.style.setProperty("--pointer-x", "0px");
      card.style.setProperty("--pointer-y", "0px");
    });
  });
}

function initMotion() {
  addProgressBar();
  if (!reduceMotion && "IntersectionObserver" in window) {
    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -36px 0px" });
  }

  const refresh = () => {
    observeElements();
    addPointerDepth();
  };

  refresh();
  mutationObserver = new MutationObserver(refresh);
  mutationObserver.observe(document.getElementById("root"), {
    childList: true,
    subtree: true
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initMotion, { once: true });
} else {
  initMotion();
}
