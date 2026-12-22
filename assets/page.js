const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Videos play only while they are on screen. */

const hero = $(".hero-video video");
const pause = $(".pause");
let heroPaused = calm;

const visible = new Set();
const update = (video) => {
  const wanted = visible.has(video) && !document.hidden && !(video === hero ? heroPaused : calm);
  if (wanted) video.play().catch(() => {});
  else video.pause();
};
const watcher = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    isIntersecting ? visible.add(target) : visible.delete(target);
    // Wait a moment, so a fast scroll does not start every video on the way.
    setTimeout(() => update(target), 200);
  }
}, { threshold: 0.25 });
$$("video").forEach((video) => watcher.observe(video));
document.addEventListener("visibilitychange", () => $$("video").forEach(update));

const showPause = () => {
  pause.classList.toggle("paused", heroPaused);
  pause.setAttribute("aria-label", heroPaused ? "Play the video" : "Pause the video");
};
pause.addEventListener("click", () => {
  heroPaused = !heroPaused;
  showPause();
  update(hero);
});
showPause();

/* Load and decode the pictures while the page is idle, so a fast scroll does not wait for them. */

addEventListener("load", async () => {
  for (const image of $$('img[loading="lazy"]')) {
    await new Promise((next) => (window.requestIdleCallback ?? setTimeout)(next));
    image.loading = "eager";
    await image.decode().catch(() => {});
  }
});

/* The game loads on the first click, in place. */

const canvas = $("#unity-canvas");
const frame = $(".frame");
const build = "play/Build/webout";

// Unity takes the wheel and the keyboard from the whole page. The game only needs R, so give the rest back.
addEventListener("wheel", (e) => {
  if (e.target === canvas && !document.fullscreenElement) e.stopPropagation();
}, { capture: true, passive: true });
for (const type of ["keydown", "keyup", "keypress"]) {
  addEventListener(type, (e) => {
    if (document.activeElement !== canvas || e.code !== "KeyR") e.stopImmediatePropagation();
  }, true);
}

function startGame() {
  if (frame.dataset.state) return;
  frame.dataset.state = "loading";
  $("#play").scrollIntoView({ block: "start" });
  const bar = $(".bar span");
  const fail = (error) => {
    console.error(error);
    frame.dataset.state = "failed";
    $(".loading p").textContent = document.createElement("canvas").getContext("webgl2")
      ? "The game did not load."
      : "This browser cannot run the game. Try desktop Chrome.";
  };

  const script = document.createElement("script");
  script.src = `${build}.loader.js`;
  script.onerror = fail;
  script.onload = () => createUnityInstance(canvas, {
    dataUrl: `${build}.data.unityweb`,
    frameworkUrl: `${build}.framework.js.unityweb`,
    codeUrl: `${build}.wasm.unityweb`,
    companyName: "Vlad Frolov",
    productName: "Azulon Task",
    productVersion: "1.0",
    devicePixelRatio: Math.min(devicePixelRatio, 1.5),
    autoSyncPersistentDataPath: true,
    showBanner: (message, type) => { if (type === "error") fail(message); },
  }, (progress) => {
    bar.style.width = `${Math.round(progress * 100)}%`;
  }).then(({ Module }) => {
    // The game takes most of the page's time, so it stops while it is off screen.
    let running = true;
    new IntersectionObserver((entries) => {
      const wanted = entries.at(-1).isIntersecting;
      if (wanted === running) return;
      running = wanted;
      wanted ? Module.resumeMainLoop() : Module.pauseMainLoop();
    }).observe(frame);
    frame.dataset.state = "ready";
    canvas.focus({ preventScroll: true });
  }).catch(fail);
  document.body.append(script);
}

$$("[data-play]").forEach((button) => button.addEventListener("click", startGame));
canvas.addEventListener("pointerdown", () => canvas.focus({ preventScroll: true }));
canvas.addEventListener("contextmenu", (e) => e.preventDefault());
$(".retry").addEventListener("click", () => location.reload());
$(".full").addEventListener("click", () => {
  frame.requestFullscreen?.();
  startGame();
});

/* Item filter */

const chips = $$(".chips button");
chips.forEach((chip) => chip.addEventListener("click", () => {
  chips.forEach((other) => other.setAttribute("aria-pressed", other === chip));
  const wanted = chip.dataset.show;
  $$(".item").forEach((item) => {
    item.classList.toggle("off", wanted !== "" && !item.dataset.tags.split(" ").includes(wanted));
  });
}));

/* Keep item tooltips inside the screen. */

const keepInside = (e) => {
  const item = e.target.closest(".item");
  if (!item) return;
  const tip = item.querySelector(".tip");
  const box = item.getBoundingClientRect();
  const center = box.left + box.width / 2;
  const half = tip.offsetWidth / 2 + 8;
  const right = document.documentElement.clientWidth;
  const shift = Math.max(half - center, 0) + Math.min(right - half - center, 0);
  tip.style.setProperty("--shift", `${shift}px`);
};
$(".pile").addEventListener("pointerover", keepInside);
$(".pile").addEventListener("focusin", keepInside);
