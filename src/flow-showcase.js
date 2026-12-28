/**
 * Water-flow nominee showcase — background field ripples → soft fade into frame.
 * Prototype: Record Of The Year only.
 */

export const FLOW_SHOWCASE_IDS = new Set(["record-of-the-year"]);

const EASE_FLOW = "cubic-bezier(0.22, 1, 0.36, 1)";
const EASE_SOFT = "cubic-bezier(0.16, 0.84, 0.22, 1)";
const DWELL_MS = 3400;
const CLIP_DWELL_MS = 9000;
const CROSS_MS = 1200;
const BREATHE_MS = 2200;
const OPEN_MS = 1600;
const CLOSE_MS = 1200;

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

function youtubeEmbedUrl(clip) {
  const id = encodeURIComponent(clip.id || "");
  const start = Math.max(0, Math.floor(Number(clip.start) || 0));
  const params = new URLSearchParams({
    autoplay: "1",
    mute: "1",
    controls: "0",
    modestbranding: "1",
    playsinline: "1",
    rel: "0",
    iv_load_policy: "3",
    fs: "0",
    disablekb: "1",
    start: String(start),
  });
  return `https://www.youtube-nocookie.com/embed/${id}?${params.toString()}`;
}

function bilibiliEmbedUrl(clip) {
  const bvid = encodeURIComponent(clip.bvid || clip.id || "");
  const start = Math.max(0, Math.floor(Number(clip.start) || 0));
  return `https://player.bilibili.com/player.html?isOutside=true&bvid=${bvid}&autoplay=1&muted=1&danmaku=0&t=${start}&high_quality=1&poster=0`;
}

function clipEmbedUrl(clip) {
  if (!clip) return "";
  if (clip.provider === "bilibili") return bilibiliEmbedUrl(clip);
  if (clip.provider === "youtube") return youtubeEmbedUrl(clip);
  return "";
}

function dwellForItem(item) {
  const seconds = Number(item?.clip?.seconds);
  if (Number.isFinite(seconds) && seconds > 0) {
    return Math.min(10000, Math.max(DWELL_MS, Math.round(seconds * 1000)));
  }
  return item?.clip ? CLIP_DWELL_MS : DWELL_MS;
}

export function flowShowcaseMarkup(pack, { title, prev, next, packsLen, idx, editionTitle }) {
  const list = pack.nominees || [];
  const slides = list
    .map((item, i) => {
      const clip = item.clip;
      const hasClip = Boolean(clip && (clip.id || clip.bvid));
      const provider = clip?.provider || "";
      return `
      <article class="flow-slide${hasClip ? " has-clip" : ""}" data-flow-i="${i}" aria-hidden="${i === 0 ? "false" : "true"}"${
        hasClip
          ? ` data-clip-provider="${esc(provider)}" data-clip-id="${esc(clip.id || clip.bvid || "")}" data-clip-start="${esc(String(clip.start || 0))}" data-clip-seconds="${esc(String(clip.seconds || 9))}"`
          : ""
      }>
        <div class="flow-slide-media">
          <img class="flow-slide-poster" src="${esc(item.cover)}" alt="${esc(`${item.artist} — ${item.work}`)}" loading="${i < 2 ? "eager" : "lazy"}" draggable="false" />
          ${hasClip ? `<div class="flow-slide-clip" aria-hidden="true"></div>` : ""}
          <div class="flow-slide-sheen" aria-hidden="true"></div>
          <div class="flow-slide-veil" aria-hidden="true"></div>
        </div>
      </article>`;
    })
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
    <main class="show-page is-flow-showcase is-fullbleed" data-flow-count="${list.length}">
      <section class="flow-stage" aria-label="${esc(pack.en)} flow showcase">
        <div class="flow-frame" aria-hidden="true">
          <div class="flow-viewport">
            <div class="flow-track">
              ${slides}
            </div>
          </div>
          <div class="flow-scrim flow-scrim-top" aria-hidden="true"></div>
          <div class="flow-scrim flow-scrim-bottom" aria-hidden="true"></div>
        </div>

        <div class="flow-meta" aria-live="polite">
          <p class="flow-kicker">${esc(editionTitle)} ‣ ${esc(pack.year)}</p>
          <h1 class="flow-award">
            <span class="flow-award-en">${esc(pack.en)}</span>
            <span class="flow-award-zh">${esc(pack.zh)}</span>
          </h1>
          <p class="flow-status">${esc(pack.status)}</p>
          <p class="flow-index"><span data-flow-index>01</span> / ${pad(list.length)}</p>
          <p class="flow-work" data-flow-work>${esc(list[0]?.work || "")}</p>
          <p class="flow-artist" data-flow-artist>${esc(list[0]?.artist || "")}</p>
        </div>

        <div class="flow-chrome">
          <div class="flow-dots" role="tablist" aria-label="Nominees">
            ${dots}
          </div>
          <div class="flow-controls">
            <button type="button" class="flow-btn" data-flow-replay>Replay</button>
            <button type="button" class="flow-btn" data-flow-toggle>Pause</button>
          </div>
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
  const frame = root.querySelector(".flow-frame");
  const meta = root.querySelector(".flow-meta");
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
  stage.classList.add("is-breathing");

  const clearSlideClip = (slide) => {
    if (!slide) return;
    const slot = slide.querySelector(".flow-slide-clip");
    if (slot) slot.replaceChildren();
    slide.classList.remove("is-clip-playing");
  };

  const clearAllClips = () => {
    slides.forEach(clearSlideClip);
  };

  const mountSlideClip = (slide, item) => {
    if (!slide || !item?.clip) return;
    const slot = slide.querySelector(".flow-slide-clip");
    const url = clipEmbedUrl(item.clip);
    if (!slot || !url) return;
    clearSlideClip(slide);
    const iframe = document.createElement("iframe");
    iframe.className = "flow-clip-frame";
    iframe.src = url;
    iframe.allow =
      "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    iframe.allowFullscreen = false;
    iframe.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
    iframe.title = `${item.artist} clip`;
    slot.appendChild(iframe);
    slide.classList.add("is-clip-playing");
  };

  slides.forEach((slide) => {
    slide.style.opacity = "0";
    slide.style.transform = "translate3d(-12%, 0, 0)";
    slide.style.zIndex = "0";
  });
  if (meta) {
    meta.style.opacity = "0";
    meta.style.transform = "translate3d(0, 10px, 0)";
  }
  if (frame) {
    frame.style.opacity = "0";
    frame.style.transform = "scale(1)";
    frame.setAttribute("aria-hidden", "true");
  }

  const openFrame = async () => {
    if (reduced) {
      if (frame) {
        frame.style.opacity = "1";
        frame.style.transform = "none";
        frame.setAttribute("aria-hidden", "false");
      }
      if (meta) {
        meta.style.opacity = "1";
        meta.style.transform = "none";
      }
      stage.classList.remove("is-breathing");
      return true;
    }

    // Let the WebGL field ripples read first, then soft-fade the frame in.
    field?.setMode?.(1);
    stage.classList.add("is-breathing");
    if (!(await wait(BREATHE_MS, token))) return false;

    frame?.setAttribute("aria-hidden", "false");
    stage.classList.remove("is-breathing");
    stage.classList.add("is-revealing");

    await animateEl(
      frame,
      [
        { opacity: 0, filter: "blur(14px)", transform: "scale(1.02)" },
        { opacity: 1, filter: "blur(0px)", transform: "scale(1)" },
      ],
      { duration: OPEN_MS, easing: EASE_SOFT, fill: "forwards" }
    );

    stage.classList.remove("is-revealing");
    field?.setMode?.(0.42);
    return token === flowToken;
  };

  const closeFrame = async () => {
    if (reduced) {
      if (frame) {
        frame.style.opacity = "0";
        frame.setAttribute("aria-hidden", "true");
      }
      field?.setMode?.(1);
      stage.classList.add("is-breathing");
      return true;
    }

    field?.setMode?.(1);
    stage.classList.add("is-breathing");
    const jobs = [];
    if (meta) {
      jobs.push(
        animateEl(
          meta,
          [
            { opacity: 1, transform: "translate3d(0, 0, 0)" },
            { opacity: 0, transform: "translate3d(0, 8px, 0)" },
          ],
          { duration: 480, easing: EASE_SOFT, fill: "forwards" }
        )
      );
    }
    if (frame) {
      jobs.push(
        animateEl(
          frame,
          [
            { opacity: 1, filter: "blur(0px)", transform: "scale(1)" },
            { opacity: 0, filter: "blur(8px)", transform: "scale(1.01)" },
          ],
          { duration: CLOSE_MS, easing: EASE_SOFT, fill: "forwards" }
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
    mountSlideClip(slide, list[i]);
    if (reduced) {
      slides.forEach((s, si) => {
        s.style.opacity = si === i ? "1" : "0";
        s.style.transform = "none";
      });
      if (meta) {
        meta.style.opacity = "1";
        meta.style.transform = "none";
      }
      return true;
    }
    const jobs = [];
    if (entering) {
      jobs.push(
        animateEl(
          slide,
          [
            { opacity: 0, transform: "translate3d(-14%, 0, 0)" },
            { opacity: 1, transform: "translate3d(0, 0, 0)" },
          ],
          { duration: CROSS_MS, easing: EASE_FLOW, fill: "forwards" }
        )
      );
      if (meta) {
        jobs.push(
          animateEl(
            meta,
            [
              { opacity: 0, transform: "translate3d(0, 10px, 0)" },
              { opacity: 1, transform: "translate3d(0, 0, 0)" },
            ],
            { duration: CROSS_MS, easing: EASE_FLOW, fill: "forwards" }
          )
        );
      }
    } else {
      slide.style.opacity = "1";
      slide.style.transform = "translate3d(0, 0, 0)";
      if (meta) {
        meta.style.opacity = "1";
        meta.style.transform = "translate3d(0, 0, 0)";
      }
    }
    await Promise.all(jobs);
    return token === flowToken;
  };

  const exitSlide = async (i) => {
    const slide = slides[i];
    if (!slide) return false;
    if (reduced) {
      clearSlideClip(slide);
      slide.style.opacity = "0";
      return true;
    }
    slide.style.zIndex = "1";
    await animateEl(
      slide,
      [
        { opacity: 1, transform: "translate3d(0, 0, 0)" },
        { opacity: 0, transform: "translate3d(14%, 0, 0)" },
      ],
      { duration: CROSS_MS, easing: EASE_SOFT, fill: "forwards" }
    );
    clearSlideClip(slide);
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
      if (!(await wait(dwellForItem(list[i]), token))) return;
      if (!(await waitWhilePaused())) return;
      if (i >= slides.length - 1) break;

      const next = i + 1;
      const exitP = exitSlide(i);
      const enterP = (async () => {
        if (!(await wait(160, token))) return false;
        return showSlide(next);
      })();
      const [okExit, okEnter] = await Promise.all([exitP, enterP]);
      if (!okExit || !okEnter) return;
      index = next;
    }

    if (!(await wait(900, token))) return;
    clearAllClips();
    slides.forEach((s) => {
      s.style.opacity = "0";
    });
    if (!(await closeFrame())) return;
    stage.classList.remove("is-running");
    stage.classList.add("is-done");
    if (toggleBtn) toggleBtn.textContent = "Play";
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
    stage.classList.remove("is-breathing", "is-revealing");
    if (toggleBtn) toggleBtn.textContent = "Play";
    clearAllClips();
    slides.forEach((s, si) => {
      s.style.opacity = si === i ? "1" : "0";
      s.style.transform = "translate3d(0, 0, 0)";
      s.style.zIndex = si === i ? "2" : "0";
    });
    if (frame) {
      frame.style.opacity = "1";
      frame.style.filter = "none";
      frame.style.transform = "none";
      frame.setAttribute("aria-hidden", "false");
    }
    if (meta) {
      meta.style.opacity = "1";
      meta.style.transform = "none";
    }
    field?.setMode?.(0.42);
    index = i;
    setMeta(root, list, i);
    mountSlideClip(slides[i], list[i]);
  };

  toggleBtn?.addEventListener("click", onToggle);
  replayBtn?.addEventListener("click", onReplay);
  root.querySelector(".flow-dots")?.addEventListener("click", onGoto);

  unbindFlow = () => {
    toggleBtn?.removeEventListener("click", onToggle);
    replayBtn?.removeEventListener("click", onReplay);
    root.querySelector(".flow-dots")?.removeEventListener("click", onGoto);
    clearAllClips();
    field?.setMode?.(0.15);
  };

  window.setTimeout(() => {
    if (token !== flowToken) return;
    runSequence(0);
  }, reduced ? 40 : 120);

  return unbindFlow;
}
