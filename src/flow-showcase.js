/**
 * Water-flow nominee showcase — Grammy-style “bloom → frame → cycle → bloom”
 * Prototype: Record Of The Year only.
 */

export const FLOW_SHOWCASE_IDS = new Set(["record-of-the-year"]);

const EASE_FLOW = "cubic-bezier(0.22, 1, 0.36, 1)";
const EASE_SOFT = "cubic-bezier(0.16, 0.84, 0.22, 1)";
const DWELL_MS = 3400;
const CROSS_MS = 1200;
const OPEN_MS = 2000;
const CLOSE_MS = 1500;

let flowToken = 0;
let unbindFlow = null;

function pad(n) {
  return String(n).padStart(2, "0");
}

function wait(ms, token) {
  return new Promise((resolve) => {
    window.setTimeout(() => resolve(token === flowToken), ms);
  });
}

function animateEl(el, keyframes, options) {
  return new Promise((resolve) => {
    if (!el) {
      resolve(false);
      return;
    }
    const anim = el.animate(keyframes, options);
    anim.finished
      .then(() => {
        try {
          anim.commitStyles();
        } catch {
          /* ignore */
        }
        anim.cancel();
        resolve(true);
      })
      .catch(() => resolve(false));
  });
}

function bloomSvg() {
  const petals = Array.from({ length: 8 }, (_, i) => {
    const rot = i * 45;
    return `<g class="flow-petal-arm" transform="rotate(${rot})" style="--petal-i:${i}">
        <ellipse class="flow-petal" cx="0" cy="-42" rx="18" ry="46" />
      </g>`;
  }).join("");
  return `
    <svg class="flow-bloom-svg" viewBox="-90 -90 180 180" aria-hidden="true">
      <defs>
        <linearGradient id="flowBloomStroke" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="rgba(255,232,196,0.95)" />
          <stop offset="55%" stop-color="rgba(232,186,120,0.85)" />
          <stop offset="100%" stop-color="rgba(180,120,70,0.55)" />
        </linearGradient>
        <radialGradient id="flowBloomFill" cx="50%" cy="45%" r="65%">
          <stop offset="0%" stop-color="rgba(255,236,210,0.22)" />
          <stop offset="70%" stop-color="rgba(120,70,40,0.08)" />
          <stop offset="100%" stop-color="rgba(0,0,0,0)" />
        </radialGradient>
      </defs>
      <g class="flow-bloom-spin" fill="url(#flowBloomFill)" stroke="url(#flowBloomStroke)" stroke-width="1.35">
        ${petals}
        <circle class="flow-bloom-core" cx="0" cy="0" r="16" />
      </g>
    </svg>`;
}

export function usesFlowShowcase(id) {
  return FLOW_SHOWCASE_IDS.has(id);
}

function esc(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function flowShowcaseMarkup(pack, { title, prev, next, packsLen, idx, editionTitle }) {
  const list = pack.nominees || [];
  const slides = list
    .map(
      (item, i) => `
      <article class="flow-slide" data-flow-i="${i}" aria-hidden="${i === 0 ? "false" : "true"}">
        <div class="flow-slide-media">
          <img src="${esc(item.cover)}" alt="${esc(`${item.artist} — ${item.work}`)}" loading="${i < 2 ? "eager" : "lazy"}" draggable="false" />
          <div class="flow-slide-sheen" aria-hidden="true"></div>
        </div>
      </article>`
    )
    .join("");

  const dots = list
    .map(
      (_, i) =>
        `<button type="button" class="flow-dot${i === 0 ? " is-active" : ""}" data-flow-goto="${i}" aria-label="Nominee ${i + 1}"></button>`
    )
    .join("");

  return `
    <nav class="bmc-show-nav" aria-label="Nominated showcase">
      <a class="bmc-show-home" href="#/">← 开场</a>
      <div class="bmc-show-step">
        ${
          prev
            ? `<a class="bmc-show-prev" href="#/award/show/${encodeURIComponent(prev.id)}">← 上一项</a>`
            : `<span class="bmc-show-prev is-disabled" aria-disabled="true">← 上一项</span>`
        }
        <p class="bmc-show-progress">
          <span class="bmc-show-index">${pad(idx + 1)} / ${pad(packsLen)}</span>
          <span class="bmc-show-name">${esc(pack.zh)}</span>
          <span class="bmc-show-en">${esc(pack.en)}</span>
        </p>
        ${
          next
            ? `<a class="bmc-show-next" href="#/award/show/${encodeURIComponent(next.id)}">下一项 →</a>`
            : `<a class="bmc-show-next" href="#/">完成 ↑</a>`
        }
      </div>
    </nav>
    <main class="show-page is-flow-showcase" data-flow-count="${list.length}">
      <header class="show-title flow-title">
        <p class="show-kicker">${esc(editionTitle)} ‣ ${esc(pack.year)}</p>
        <h1 class="show-en">
          <span class="show-en-top">${esc(title.top)}</span>
          ${title.rest ? `<span class="show-en-rest">${esc(title.rest)}</span>` : ""}
        </h1>
        <p class="show-zh">${esc(pack.zh)}</p>
        <p class="show-status">${esc(pack.status)} · FLOW PROTOTYPE</p>
      </header>

      <section class="flow-stage" aria-label="${esc(pack.en)} flow showcase">
        <div class="flow-bloom is-alive" aria-hidden="true">
          ${bloomSvg()}
        </div>

        <div class="flow-frame" aria-hidden="true">
          <div class="flow-frame-rim"></div>
          <div class="flow-frame-caustic" aria-hidden="true"></div>
          <div class="flow-viewport">
            <div class="flow-track">
              ${slides}
            </div>
          </div>
        </div>

        <div class="flow-meta" aria-live="polite">
          <p class="flow-index"><span data-flow-index>01</span> / ${pad(list.length)}</p>
          <p class="flow-artist" data-flow-artist>${esc(list[0]?.artist || "")}</p>
          <p class="flow-work" data-flow-work>${esc(list[0]?.work || "")}</p>
        </div>

        <div class="flow-dots" role="tablist" aria-label="Nominees">
          ${dots}
        </div>

        <div class="flow-controls">
          <button type="button" class="flow-btn" data-flow-replay>Replay</button>
          <button type="button" class="flow-btn" data-flow-toggle>Pause</button>
        </div>
      </section>
    </main>
  `;
}

function setMeta(root, list, i) {
  const item = list[i];
  if (!item) return;
  const indexEl = root.querySelector("[data-flow-index]");
  const artistEl = root.querySelector("[data-flow-artist]");
  const workEl = root.querySelector("[data-flow-work]");
  if (indexEl) indexEl.textContent = pad(i + 1);
  if (artistEl) artistEl.textContent = item.artist;
  if (workEl) workEl.textContent = item.work;
  root.querySelectorAll(".flow-dot").forEach((dot, di) => {
    dot.classList.toggle("is-active", di === i);
  });
  root.querySelectorAll(".flow-slide").forEach((slide, si) => {
    slide.setAttribute("aria-hidden", si === i ? "false" : "true");
  });
}

export function stopFlowShowcase() {
  flowToken += 1;
  if (typeof unbindFlow === "function") {
    unbindFlow();
    unbindFlow = null;
  }
}

export function bindFlowShowcase(opts = {}) {
  stopFlowShowcase();

  const root = document.querySelector(".show-page.is-flow-showcase");
  if (!root) return null;

  const stage = root.querySelector(".flow-stage");
  const bloom = root.querySelector(".flow-bloom");
  const frame = root.querySelector(".flow-frame");
  const slides = [...root.querySelectorAll(".flow-slide")];
  const toggleBtn = root.querySelector("[data-flow-toggle]");
  const replayBtn = root.querySelector("[data-flow-replay]");
  const list = opts.nominees || [];
  if (!stage || !slides.length || !list.length) return null;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let paused = false;
  let index = 0;
  const token = ++flowToken;

  const field = opts.field;
  field?.setMode?.(1);

  slides.forEach((slide, i) => {
    slide.style.opacity = i === 0 ? "0" : "0";
    slide.style.transform = "translate3d(-18%, 0, 0) scale(0.96)";
    slide.style.zIndex = "0";
  });
  if (frame) {
    frame.style.opacity = "0";
    frame.style.transform = "scale(0.72) rotate(-8deg)";
    frame.setAttribute("aria-hidden", "true");
  }
  if (bloom) {
    bloom.style.opacity = "1";
    bloom.style.transform = "scale(1)";
    bloom.classList.add("is-alive");
  }

  const openFrame = async () => {
    if (reduced) {
      if (bloom) {
        bloom.style.opacity = "0";
        bloom.classList.remove("is-alive");
      }
      if (frame) {
        frame.style.opacity = "1";
        frame.style.transform = "none";
        frame.setAttribute("aria-hidden", "false");
      }
      return true;
    }
    const jobs = [];
    if (bloom) {
      jobs.push(
        animateEl(
          bloom,
          [
            { opacity: 1, transform: "scale(1) rotate(0deg)" },
            { opacity: 0.2, transform: "scale(1.55) rotate(48deg)", offset: 0.55 },
            { opacity: 0, transform: "scale(1.9) rotate(72deg)" },
          ],
          { duration: OPEN_MS, easing: EASE_SOFT, fill: "forwards" }
        )
      );
    }
    if (frame) {
      frame.setAttribute("aria-hidden", "false");
      jobs.push(
        animateEl(
          frame,
          [
            { opacity: 0, transform: "scale(0.72) rotate(-8deg)" },
            { opacity: 1, transform: "scale(1) rotate(0deg)" },
          ],
          { duration: OPEN_MS, easing: EASE_FLOW, fill: "forwards" }
        )
      );
    }
    await Promise.all(jobs);
    bloom?.classList.remove("is-alive");
    return token === flowToken;
  };

  const closeFrame = async () => {
    if (reduced) {
      if (frame) {
        frame.style.opacity = "0";
        frame.setAttribute("aria-hidden", "true");
      }
      if (bloom) {
        bloom.style.opacity = "1";
        bloom.classList.add("is-alive");
      }
      return true;
    }
    const jobs = [];
    if (frame) {
      jobs.push(
        animateEl(
          frame,
          [
            { opacity: 1, transform: "scale(1) rotate(0deg)" },
            { opacity: 0, transform: "scale(0.78) rotate(10deg)" },
          ],
          { duration: CLOSE_MS, easing: EASE_SOFT, fill: "forwards" }
        )
      );
    }
    if (bloom) {
      bloom.classList.add("is-alive");
      jobs.push(
        animateEl(
          bloom,
          [
            { opacity: 0, transform: "scale(1.7) rotate(60deg)" },
            { opacity: 1, transform: "scale(1) rotate(0deg)" },
          ],
          { duration: CLOSE_MS, easing: EASE_FLOW, fill: "forwards" }
        )
      );
    }
    await Promise.all(jobs);
    frame?.setAttribute("aria-hidden", "true");
    return token === flowToken;
  };

  const showSlide = async (i, { entering = true } = {}) => {
    const slide = slides[i];
    if (!slide) return false;
    setMeta(root, list, i);
    slide.style.zIndex = "2";
    if (reduced) {
      slides.forEach((s, si) => {
        s.style.opacity = si === i ? "1" : "0";
        s.style.transform = "none";
      });
      return true;
    }
    if (entering) {
      await animateEl(
        slide,
        [
          { opacity: 0, transform: "translate3d(-22%, 0, 0) scale(0.94)" },
          { opacity: 1, transform: "translate3d(0, 0, 0) scale(1)" },
        ],
        { duration: CROSS_MS, easing: EASE_FLOW, fill: "forwards" }
      );
    } else {
      slide.style.opacity = "1";
      slide.style.transform = "translate3d(0, 0, 0) scale(1)";
    }
    return token === flowToken;
  };

  const exitSlide = async (i) => {
    const slide = slides[i];
    if (!slide) return false;
    if (reduced) {
      slide.style.opacity = "0";
      return true;
    }
    slide.style.zIndex = "1";
    await animateEl(
      slide,
      [
        { opacity: 1, transform: "translate3d(0, 0, 0) scale(1)" },
        { opacity: 0, transform: "translate3d(24%, 0, 0) scale(0.96)" },
      ],
      { duration: CROSS_MS, easing: EASE_SOFT, fill: "forwards" }
    );
    return token === flowToken;
  };

  const waitWhilePaused = async () => {
    while (paused && token === flowToken) {
      if (!(await wait(120, token))) return false;
    }
    return token === flowToken;
  };

  const runSequence = async (startAt = 0) => {
    index = startAt;
    stage.classList.add("is-running");
    stage.classList.remove("is-done");
    if (toggleBtn) toggleBtn.textContent = "Pause";

    if (!(await openFrame())) return;
    if (!(await showSlide(index))) return;

    for (let i = index; i < slides.length; i++) {
      if (!(await waitWhilePaused())) return;
      if (!(await wait(DWELL_MS, token))) return;
      if (!(await waitWhilePaused())) return;
      if (i >= slides.length - 1) break;

      const next = i + 1;
      const exitP = exitSlide(i);
      const enterP = (async () => {
        if (!(await wait(180, token))) return false;
        return showSlide(next);
      })();
      const [okExit, okEnter] = await Promise.all([exitP, enterP]);
      if (!okExit || !okEnter) return;
      index = next;
    }

    if (!(await wait(900, token))) return;
    slides.forEach((s) => {
      s.style.opacity = "0";
    });
    if (!(await closeFrame())) return;
    stage.classList.remove("is-running");
    stage.classList.add("is-done");
    if (toggleBtn) toggleBtn.textContent = "Play";
    field?.setMode?.(0);
  };

  const onToggle = () => {
    if (stage.classList.contains("is-done")) {
      paused = false;
      runSequence(0);
      return;
    }
    paused = !paused;
    stage.classList.toggle("is-paused", paused);
    if (toggleBtn) toggleBtn.textContent = paused ? "Play" : "Pause";
  };

  const onReplay = () => {
    paused = false;
    stage.classList.remove("is-paused", "is-done");
    stopFlowShowcase();
    bindFlowShowcase(opts);
  };

  const onGoto = (e) => {
    const btn = e.target.closest("[data-flow-goto]");
    if (!btn) return;
    const i = Number(btn.dataset.flowGoto);
    if (!Number.isFinite(i) || i < 0 || i >= slides.length) return;
    paused = true;
    stage.classList.add("is-paused");
    if (toggleBtn) toggleBtn.textContent = "Play";
    slides.forEach((s, si) => {
      s.style.opacity = si === i ? "1" : "0";
      s.style.transform = "translate3d(0, 0, 0) scale(1)";
      s.style.zIndex = si === i ? "2" : "0";
    });
    if (frame) {
      frame.style.opacity = "1";
      frame.style.transform = "none";
      frame.setAttribute("aria-hidden", "false");
    }
    if (bloom) {
      bloom.style.opacity = "0";
      bloom.classList.remove("is-alive");
    }
    index = i;
    setMeta(root, list, i);
  };

  toggleBtn?.addEventListener("click", onToggle);
  replayBtn?.addEventListener("click", onReplay);
  root.querySelector(".flow-dots")?.addEventListener("click", onGoto);

  unbindFlow = () => {
    toggleBtn?.removeEventListener("click", onToggle);
    replayBtn?.removeEventListener("click", onReplay);
    root.querySelector(".flow-dots")?.removeEventListener("click", onGoto);
    field?.setMode?.(0);
  };

  // Hold the bloom briefly so the flower→frame morph reads clearly.
  window.setTimeout(() => {
    if (token !== flowToken) return;
    runSequence(0);
  }, reduced ? 80 : 1100);

  return unbindFlow;
}
