/**
 * Water-flow nominee showcase — background field ripples → soft fade into frame.
 * Used by every Sonic Luminous Award category with clip-backed nominees.
 */

import { getAwardPreview } from "./data/award-previews.js";

export const FLOW_SHOWCASE_IDS = new Set([
  "record-of-the-year",
  "album-of-the-year",
  "song-of-the-year",
  "artist-of-the-year",
  "best-new-artist",
  "best-pop-vocal-album",
  "best-arranged-album",
  "best-lyrical-album",
  "best-chinese-album",
  "best-dance-single",
  "best-memory-single",
  "best-rnb-single",
  "best-chinese-single",
  "best-intro-single",
  "best-outro-single",
  "best-vernal-single",
  "best-estival-single",
  "best-autumnal-single",
  "best-hibernal-single",
  "best-vocal-single",
  "best-single-performance",
  "best-live-performance",
  "best-music-cover",
]);

const EASE_FLOW = "cubic-bezier(0.22, 1, 0.36, 1)";
const EASE_SOFT = "cubic-bezier(0.16, 0.84, 0.22, 1)";
const EASE_CROSS = "cubic-bezier(0.4, 0, 0.2, 1)";
const DWELL_MS = 3400;
const CLIP_DWELL_MS = 9000;
const CROSS_MS = 260;
const FADE_OUT_MS = 280;
const GAP_MS = 0;
const BREATHE_MS = 2200;
const OPEN_MS = 1600;
const CLOSE_MS = 1200;

const PERFORMANCE_META_IDS = new Set([
  "best-single-performance",
  "best-live-performance",
]);

const ARTIST_NAME_IDS = new Set(["artist-of-the-year", "best-new-artist"]);

let flowToken = 0;
let unbindFlow = null;

function findWinner(list) {
  return (list || []).find((n) => n?.winner) || null;
}

function winnerDisplay(item, packId) {
  if (!item) return { work: "", artist: "", venue: "" };
  if (ARTIST_NAME_IDS.has(packId)) {
    return { work: item.artist || "", artist: "", venue: "" };
  }
  if (PERFORMANCE_META_IDS.has(packId)) {
    const split = splitPerformanceWork(item.work);
    return {
      work: split.show || item.work || "",
      artist: item.artist || "",
      venue: performanceVenueLine(item),
    };
  }
  return { work: item.work || "", artist: item.artist || "", venue: "" };
}

function winnerClimaxClip(item) {
  if (!item) return null;
  const clip = item.clip || {};
  // Prefer direct audio so the reveal card stays a clean cover+credits surface.
  if (clip.audioUrl) {
    return {
      seconds: Number(clip.seconds) > 0 ? Math.min(30, Number(clip.seconds)) : 30,
      coverOnly: true,
      audioUrl: clip.audioUrl,
      audioStart: Number(clip.audioStart) || 0,
      audioFromEnd: Number(clip.audioFromEnd) || 0,
      note: clip.note || "winner climax audio",
    };
  }
  const preview = getAwardPreview(item.cover);
  if (preview) {
    return {
      seconds: 30,
      coverOnly: true,
      audioUrl: preview,
      audioStart: 0,
      note: "winner climax preview",
    };
  }
  if (clip.bvid || clip.id) {
    return {
      provider: clip.provider || "bilibili",
      bvid: clip.bvid,
      id: clip.id,
      cid: clip.cid,
      page: clip.page,
      start: 0,
      seconds: 30,
      coverOnly: true,
      audioVideoStart: Number.isFinite(Number(clip.audioVideoStart))
        ? Number(clip.audioVideoStart)
        : Number.isFinite(Number(clip.start))
          ? Number(clip.start)
          : 0,
      note: clip.note || "winner climax bed",
    };
  }
  return null;
}

function splitPerformanceWork(work) {
  const raw = String(work || "").trim();
  if (!raw) return { show: "", venue: "" };
  const parts = raw.split(/\s*[·•]\s*/).map((p) => p.trim()).filter(Boolean);
  if (parts.length >= 2) {
    return { show: parts[0], venue: parts.slice(1).join(" · ") };
  }
  return { show: raw, venue: "" };
}

function withCity(venue, city) {
  const v = String(venue || "").trim();
  const c = String(city || "").trim();
  if (!c) return v;
  if (!v) return c;
  if (v === c) return v;
  const lowerV = v.toLowerCase();
  const lowerC = c.toLowerCase();
  if (
    lowerV.endsWith(`, ${lowerC}`) ||
    lowerV.endsWith(`，${lowerC}`) ||
    lowerV.endsWith(` ${lowerC}`)
  ) {
    return v;
  }
  return `${v}, ${c}`;
}

function performanceVenueLine(item) {
  const split = splitPerformanceWork(item?.work);
  return withCity(item?.venue || split.venue, item?.city);
}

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

function youtubeEmbedUrl(clip, { muted = false } = {}) {
  const id = encodeURIComponent(clip.id || "");
  const start = Math.max(0, Math.floor(Number(clip.start) || 0));
  const forceMute = Boolean(clip.muteVideo) || muted;
  const params = new URLSearchParams({
    autoplay: "1",
    mute: forceMute ? "1" : "0",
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

function bilibiliEmbedUrl(clip, { muted = false } = {}) {
  const bvid = encodeURIComponent(clip.bvid || clip.id || "");
  const start = Math.max(0, Math.floor(Number(clip.start) || 0));
  const page = Math.max(1, Math.floor(Number(clip.page) || 1));
  const cid = Number(clip.cid) > 0 ? `&cid=${Number(clip.cid)}` : "";
  const forceMute = Boolean(clip.muteVideo) || muted;
  const mute = forceMute ? 1 : 0;
  return `https://player.bilibili.com/player.html?isOutside=true&bvid=${bvid}${cid}&p=${page}&autoplay=1&muted=${mute}&danmaku=0&t=${start}&high_quality=1&as_wide=1&poster=0`;
}

function clipEmbedUrl(clip, opts = {}) {
  if (!clip) return "";
  if (clip.provider === "bilibili") return bilibiliEmbedUrl(clip, opts);
  if (clip.provider === "youtube") return youtubeEmbedUrl(clip, opts);
  return "";
}

function dwellForItem(item) {
  const seconds = Number(item?.clip?.seconds);
  if (Number.isFinite(seconds) && seconds > 0) {
    return Math.min(90000, Math.max(DWELL_MS, Math.round(seconds * 1000)));
  }
  return item?.clip ? CLIP_DWELL_MS : DWELL_MS;
}

function itemHasClip(item) {
  const clip = item?.clip;
  if (!clip) return false;
  return Boolean(
    clip.bvid ||
      clip.id ||
      clip.coverOnly ||
      clip.audioUrl
  );
}

export function flowShowcaseMarkup(pack, { title, prev, next, packsLen, idx, editionTitle }) {
  const list = pack.nominees || [];
  const slides = list
    .map((item, i) => {
      const clip = item.clip;
      const hasClip = itemHasClip(item);
      const coverOnly = Boolean(clip?.coverOnly) || (hasClip && !clip?.bvid && !clip?.id);
      const provider = clip?.provider || (coverOnly ? "cover" : "");
      return `
      <article class="flow-slide${hasClip ? " has-clip" : ""}${coverOnly ? " has-cover-only" : ""}" data-flow-i="${i}" aria-hidden="${i === 0 ? "false" : "true"}"${
        hasClip
          ? ` data-clip-provider="${esc(provider)}" data-clip-id="${esc(clip.bvid || clip.id || "")}" data-clip-start="${esc(String(clip.start || 0))}" data-clip-seconds="${esc(String(clip.seconds || 10))}"`
          : ""
      }>
        <div class="flow-slide-media">
          ${
            hasClip
              ? `<div class="flow-slide-clip" aria-hidden="true"></div>`
              : `<img class="flow-slide-poster" src="${esc(item.cover)}" alt="${esc(`${item.artist} — ${item.work}`)}" loading="${i < 2 ? "eager" : "lazy"}" draggable="false" />`
          }
          <div class="flow-slide-edge-soft" aria-hidden="true"></div>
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
    <main class="show-page is-flow-showcase is-fullbleed" data-flow-count="${list.length}" data-award-id="${esc(pack.id)}">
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

        <button type="button" class="flow-audio-unlock" data-flow-audio-unlock>
          <span class="flow-enter-zh">${esc(pack.zh || pack.en || "Enter")}</span>
          <span class="flow-enter-en">${esc(pack.en || "")}</span>
        </button>

        <button type="button" class="flow-goes-to" data-flow-goes-to aria-hidden="true" tabindex="-1">
          <span class="flow-goes-to-kicker">${esc(pack.en)} goes to,</span>
        </button>

        <div class="flow-meta${
          pack.id === "album-of-the-year" || pack.id === "best-pop-vocal-album" || pack.id === "best-arranged-album" || pack.id === "best-lyrical-album" || pack.id === "best-chinese-album"
            ? " has-covers"
            : ""
        }${
          pack.id === "artist-of-the-year" || pack.id === "best-new-artist"
            ? " is-artist-name"
            : ""
        }${
          PERFORMANCE_META_IDS.has(pack.id) ? " is-performance-meta" : ""
        }" aria-live="polite">
          <div class="flow-meta-left">
            ${
              (pack.id === "album-of-the-year" || pack.id === "best-pop-vocal-album" || pack.id === "best-arranged-album" || pack.id === "best-lyrical-album" || pack.id === "best-chinese-album") &&
              list[0]?.cover
                ? `<img class="flow-meta-cover" data-flow-cover src="${esc(list[0].cover)}" alt="" draggable="false" />`
                : ""
            }
            <div class="flow-meta-copy">
              ${
                PERFORMANCE_META_IDS.has(pack.id)
                  ? (() => {
                      const split = splitPerformanceWork(list[0]?.work);
                      return `<p class="flow-work" data-flow-work>${esc(split.show)}</p>
              <p class="flow-artist" data-flow-artist>${esc(list[0]?.artist || "")}</p>
              <p class="flow-venue" data-flow-venue>${esc(performanceVenueLine(list[0]))}</p>`;
                    })()
                  : `<p class="flow-work" data-flow-work>${esc(
                      pack.id === "artist-of-the-year" || pack.id === "best-new-artist"
                        ? list[0]?.artist || ""
                        : list[0]?.work || ""
                    )}</p>
              <p class="flow-artist" data-flow-artist${
                pack.id === "artist-of-the-year" || pack.id === "best-new-artist"
                  ? " hidden"
                  : ""
              }>${esc(
                pack.id === "artist-of-the-year" || pack.id === "best-new-artist"
                  ? ""
                  : list[0]?.artist || ""
              )}</p>`
              }
            </div>
          </div>
          <div class="flow-dots" role="tablist" aria-label="Nominees">
            ${dots}
          </div>
          <div class="flow-meta-right">
            <p class="flow-award-en">${esc(pack.en)}</p>
            <p class="flow-status">${esc(pack.status === "AWARDED" ? "Awarded" : "Nominated")}</p>
          </div>
        </div>

        <div class="flow-winner-reveal" data-flow-winner-reveal aria-live="polite" aria-hidden="true">
          <div class="flow-winner-card">
            <img class="flow-winner-cover" data-flow-winner-cover alt="" draggable="false" hidden />
            <div class="flow-winner-copy">
              <p class="flow-winner-work" data-flow-winner-work></p>
              <p class="flow-winner-artist" data-flow-winner-artist></p>
              <p class="flow-winner-venue" data-flow-winner-venue hidden></p>
            </div>
          </div>
        </div>
      </section>
    </main>
  `;
}

function setMeta(root, list, i) {
  const item = list[i];
  if (!item) return;
  const meta = root.querySelector(".flow-meta");
  const artistOnly = meta?.classList.contains("is-artist-name");
  const performanceMeta = meta?.classList.contains("is-performance-meta");
  const artistEl = root.querySelector("[data-flow-artist]");
  const workEl = root.querySelector("[data-flow-work]");
  const venueEl = root.querySelector("[data-flow-venue]");
  const coverEl = root.querySelector("[data-flow-cover]");
  if (performanceMeta) {
    const split = splitPerformanceWork(item.work);
    if (workEl) workEl.textContent = split.show;
    if (artistEl) {
      artistEl.hidden = false;
      artistEl.textContent = item.artist || "";
    }
    if (venueEl) venueEl.textContent = performanceVenueLine(item);
  } else if (artistOnly) {
    if (workEl) workEl.textContent = item.artist || "";
    if (artistEl) {
      artistEl.textContent = "";
      artistEl.hidden = true;
    }
  } else {
    if (artistEl) {
      artistEl.hidden = false;
      artistEl.textContent = item.artist || "";
    }
    if (workEl) workEl.textContent = item.work || "";
  }
  if (coverEl) {
    if (item.cover) {
      coverEl.src = item.cover;
      coverEl.hidden = false;
    } else {
      coverEl.removeAttribute("src");
      coverEl.hidden = true;
    }
  }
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
  const pack = opts.pack || null;
  const packId =
    pack?.id ||
    opts.packId ||
    root.getAttribute("data-award-id") ||
    "";
  const list = opts.nominees || pack?.nominees || [];
  if (!stage || !slides.length || !list.length) return null;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let paused = false;
  let index = 0;
  let audioUnlocked = false;
  let overlayAudio = null;
  const token = ++flowToken;

  const field = opts.field;
  field?.setMode?.(1);
  stage.classList.add("is-breathing");
  stage.classList.add("needs-audio");

  const stopOverlayAudio = () => {
    const audio = overlayAudio;
    overlayAudio = null;
    if (!audio) return;
    try {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    } catch {
      /* ignore */
    }
  };

  const clearSlideClip = (slide) => {
    if (!slide) return;
    const slot = slide.querySelector(".flow-slide-clip");
    if (slot) slot.replaceChildren();
    slide.classList.remove("is-clip-playing");
  };

  const clearAllClips = () => {
    stopOverlayAudio();
    slides.forEach(clearSlideClip);
  };

  const playOverlayAudio = (item) => {
    stopOverlayAudio();
    const url = item?.clip?.audioUrl;
    if (!url || !audioUnlocked) return;
    const audio = new Audio();
    audio.preload = "auto";
    audio.src = url;
    audio.volume = 1;
    overlayAudio = audio;
    const start = Math.max(0, Number(item.clip.audioStart) || 0);
    const fromEnd = Math.max(0, Number(item.clip.audioFromEnd) || 0);
    const onReady = () => {
      if (overlayAudio !== audio) return;
      try {
        let t = start;
        if (fromEnd > 0) {
          const dur = Number(audio.duration);
          if (Number.isFinite(dur) && dur > 0) {
            t = Math.max(0, dur - fromEnd);
          }
        }
        audio.currentTime = Math.max(0, t);
        void audio.play().then(() => {
          if (overlayAudio === audio && Math.abs((audio.currentTime || 0) - t) > 0.35) {
            try {
              audio.currentTime = t;
            } catch {
              /* ignore */
            }
          }
        });
      } catch {
        /* ignore */
      }
    };
    audio.addEventListener("loadedmetadata", onReady, { once: true });
    audio.addEventListener("canplay", onReady, { once: true });
    audio.load();
  };

  const mountSlideClip = (slide, item) => {
    if (!slide || !item?.clip) return;
    const slot = slide.querySelector(".flow-slide-clip");
    if (!slot) return;
    clearSlideClip(slide);
    stopOverlayAudio();
    const coverOnly =
      Boolean(item.clip.coverOnly) ||
      (!item.clip.bvid && !item.clip.id && Boolean(item.clip.audioUrl));
    if (coverOnly) {
      if (item.cover) {
        const img = document.createElement("img");
        img.className = "flow-clip-cover";
        img.src = item.cover;
        img.alt = `${item.artist} — ${item.work}`;
        img.draggable = false;
        slot.appendChild(img);
        slide.classList.add("has-cover-only");
      }
      slide.classList.add("is-clip-playing");
      // Prefer explicit music URL; only fall back to a hidden video bed when needed.
      if (item.clip.audioUrl) {
        playOverlayAudio(item);
        return;
      }
      if (item.clip.bvid && audioUnlocked) {
        const audioClip = {
          ...item.clip,
          start: Number.isFinite(Number(item.clip.audioVideoStart))
            ? Number(item.clip.audioVideoStart)
            : Number(item.clip.start) || 0,
        };
        const url = clipEmbedUrl(audioClip, { muted: false });
        if (url) {
          const iframe = document.createElement("iframe");
          iframe.className = "flow-clip-audio-only";
          iframe.width = 2;
          iframe.height = 2;
          iframe.src = url;
          iframe.allow =
            "autoplay; encrypted-media; fullscreen; picture-in-picture; accelerometer; clipboard-write; gyroscope; web-share";
          iframe.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
          iframe.title = `${item.artist} audio`;
          slot.appendChild(iframe);
          return;
        }
      }
      return;
    }
    const muteVideo =
      Boolean(item.clip.muteVideo) ||
      Boolean(item.clip.audioUrl) ||
      !audioUnlocked;
    const url = clipEmbedUrl(item.clip, { muted: muteVideo });
    if (!url) return;
    const iframe = document.createElement("iframe");
    const frameFit = String(item.clip.frameFit || "").toLowerCase();
    iframe.className =
      frameFit === "face" ? "flow-clip-frame is-face-safe" : "flow-clip-frame";
    iframe.width = 1920;
    iframe.height = 1080;
    iframe.src = url;
    iframe.allow =
      "autoplay; encrypted-media; fullscreen; picture-in-picture; accelerometer; clipboard-write; gyroscope; web-share";
    iframe.allowFullscreen = false;
    iframe.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
    iframe.title = `${item.artist} clip`;
    slot.appendChild(iframe);
    slide.classList.remove("has-cover-only");
    slide.classList.add("is-clip-playing");
    playOverlayAudio(item);
  };

  const fadeSlideOut = async (slide, ms = FADE_OUT_MS, { fadeMeta = true } = {}) => {
    if (!slide) return false;
    const audio = overlayAudio;
    const fromOp = Number(slide.style.opacity || 1) || 1;
    const jobs = [
      animateEl(
        slide,
        [
          { opacity: fromOp, transform: "translate3d(0, 0, 0)" },
          { opacity: 0, transform: "translate3d(2%, 0, 0)" },
        ],
        { duration: ms, easing: EASE_CROSS, fill: "forwards" }
      ),
    ];
    if (meta && fadeMeta) {
      jobs.push(
        animateEl(
          meta,
          [
            { opacity: 1, transform: "translate3d(0, 0, 0)" },
            { opacity: 0, transform: "translate3d(0, 6px, 0)" },
          ],
          { duration: Math.min(ms, 900), easing: EASE_SOFT, fill: "forwards" }
        )
      );
    }
    if (audio) {
      jobs.push(
        new Promise((resolve) => {
          const from = audio.volume;
          const start = performance.now();
          const tick = (now) => {
            if (overlayAudio !== audio) {
              resolve(true);
              return;
            }
            const t = Math.min(1, (now - start) / ms);
            // Ease audio out a touch earlier so the cut feels finished.
            const eased = Math.min(1, t * 1.15);
            audio.volume = Math.max(0, from * (1 - eased));
            if (t < 1) {
              requestAnimationFrame(tick);
            } else {
              resolve(true);
            }
          };
          requestAnimationFrame(tick);
        })
      );
    }
    await Promise.all(jobs);
    return token === flowToken;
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
        { opacity: 0, transform: "scale(1.01)" },
        { opacity: 1, transform: "scale(1)" },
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

  const showSlide = async (i, { entering = true, animateMeta = true } = {}) => {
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
            { opacity: 0, transform: "translate3d(-3%, 0, 0) scale(1.008)" },
            { opacity: 1, transform: "translate3d(0, 0, 0) scale(1)" },
          ],
          { duration: CROSS_MS, easing: EASE_FLOW, fill: "forwards" }
        )
      );
      if (meta && animateMeta) {
        jobs.push(
          animateEl(
            meta,
            [
              { opacity: 0, transform: "translate3d(0, 8px, 0)" },
              { opacity: 1, transform: "translate3d(0, 0, 0)" },
            ],
            { duration: CROSS_MS, easing: EASE_SOFT, fill: "forwards" }
          )
        );
      } else if (meta) {
        meta.style.opacity = "1";
        meta.style.transform = "translate3d(0, 0, 0)";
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

  const exitSlide = async (i, { fadeMs = FADE_OUT_MS, fadeMeta = true } = {}) => {
    const slide = slides[i];
    if (!slide) return false;
    if (reduced) {
      clearSlideClip(slide);
      slide.style.opacity = "0";
      return true;
    }
    slide.style.zIndex = "1";
    await fadeSlideOut(slide, fadeMs, { fadeMeta });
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
    stage.classList.remove("is-done", "is-paused", "is-goes-hold", "is-winner-hold");
    paused = false;

    if (!(await openFrame())) return;
    if (!(await showSlide(index))) return;

    for (let i = index; i < slides.length; i++) {
      if (!(await waitWhilePaused())) return;
      const dwell = dwellForItem(list[i]);
      const fadeMs = FADE_OUT_MS;
      const hold = Math.max(700, dwell - fadeMs);
      if (!(await wait(hold, token))) return;
      if (!(await waitWhilePaused())) return;
      if (i >= slides.length - 1) {
        if (!(await exitSlide(i, { fadeMs, fadeMeta: true }))) return;
        break;
      }

      // Overlap exit/enter so nominee handoffs have no black gap.
      const next = i + 1;
      const leaving = exitSlide(i, { fadeMs, fadeMeta: false });
      const entering = showSlide(next, { entering: true, animateMeta: false });
      const [leftOk, enteredOk] = await Promise.all([leaving, entering]);
      if (!leftOk || !enteredOk) return;
      index = next;
    }

    if (!(await wait(180, token))) return;
    clearAllClips();
    slides.forEach((s) => {
      s.style.opacity = "0";
    });
    if (meta) {
      await animateEl(
        meta,
        [
          { opacity: Number(meta.style.opacity || 1) || 1 },
          { opacity: 0 },
        ],
        { duration: 480, easing: EASE_SOFT, fill: "forwards" }
      );
    }
    if (frame) {
      frame.style.opacity = "0";
      frame.setAttribute("aria-hidden", "true");
    }
    field?.setMode?.(0.55);
    stage.classList.remove("is-running", "is-paused", "needs-audio");
    stage.classList.add("is-done", "is-goes-hold");
    const goesBtn = root.querySelector("[data-flow-goes-to]");
    const reveal = root.querySelector("[data-flow-winner-reveal]");
    const winner = findWinner(list);
    const revealVisible = () => {
      if (!reveal) return;
      reveal.setAttribute("aria-hidden", "false");
      reveal.classList.add("is-visible");
      reveal.style.visibility = "visible";
      reveal.style.opacity = "1";
      reveal.style.transform = "none";
    };

    const showGoesTo = async () => {
      if (!goesBtn) return true;
      goesBtn.setAttribute("aria-hidden", "false");
      goesBtn.removeAttribute("tabindex");
      goesBtn.classList.add("is-visible");
      goesBtn.style.opacity = "1";
      goesBtn.style.visibility = "visible";
      goesBtn.style.pointerEvents = "auto";
      if (!reduced) {
        await animateEl(
          goesBtn,
          [
            { opacity: 0, transform: "translate3d(0, 10px, 0)" },
            { opacity: 1, transform: "translate3d(0, 0, 0)" },
          ],
          { duration: 900, easing: EASE_SOFT, fill: "forwards" }
        );
      }
      return token === flowToken;
    };

    const waitForGoesTo = () =>
      new Promise((resolve) => {
        if (!goesBtn) {
          resolve(true);
          return;
        }
        const onClick = () => {
          goesBtn.removeEventListener("click", onClick);
          resolve(token === flowToken);
        };
        goesBtn.addEventListener("click", onClick);
        // Keep a handle so route changes can cancel the wait.
        goesBtn._flowGoesResolve = () => {
          goesBtn.removeEventListener("click", onClick);
          resolve(false);
        };
      });

    const hideGoesTo = async () => {
      if (!goesBtn) return;
      goesBtn.style.pointerEvents = "none";
      goesBtn.setAttribute("aria-hidden", "true");
      goesBtn.setAttribute("tabindex", "-1");
      goesBtn.classList.remove("is-visible");
      if (!reduced) {
        await animateEl(
          goesBtn,
          [
            { opacity: Number(goesBtn.style.opacity || 1) || 1 },
            { opacity: 0 },
          ],
          { duration: 420, easing: EASE_SOFT, fill: "forwards" }
        );
      }
      goesBtn.style.opacity = "0";
      goesBtn.style.visibility = "hidden";
    };

    if (!(await showGoesTo())) return;
    if (!(await waitForGoesTo())) return;
    await hideGoesTo();
    if (token !== flowToken) return;

    stage.classList.remove("is-goes-hold");
    stage.classList.add("is-winner-hold");

    if (reveal && winner) {
      const display = winnerDisplay(winner, packId);
      const coverImg = reveal.querySelector("[data-flow-winner-cover]");
      const workEl = reveal.querySelector("[data-flow-winner-work]");
      const artistEl = reveal.querySelector("[data-flow-winner-artist]");
      const venueEl = reveal.querySelector("[data-flow-winner-venue]");
      if (coverImg) {
        if (winner.cover) {
          coverImg.src = winner.cover;
          coverImg.alt = `${winner.artist || ""} — ${winner.work || ""}`.trim();
          coverImg.hidden = false;
          coverImg.removeAttribute("hidden");
        } else {
          coverImg.removeAttribute("src");
          coverImg.hidden = true;
        }
      }
      if (workEl) workEl.textContent = display.work || winner.work || winner.artist || "";
      if (artistEl) {
        artistEl.textContent = display.artist || "";
        artistEl.hidden = !display.artist;
      }
      if (venueEl) {
        venueEl.textContent = display.venue || "";
        venueEl.hidden = !display.venue;
      }
      // Show card first so content never depends on animation completing.
      revealVisible();
      const climax = winnerClimaxClip(winner);
      try {
        if (climax?.audioUrl) {
          playOverlayAudio({ ...winner, clip: climax });
        } else if (climax?.bvid || climax?.id) {
          // Keep cover card visual; use a hidden audio bed under the reveal.
          let bed = reveal.querySelector("[data-flow-winner-audio]");
          if (!bed) {
            bed = document.createElement("div");
            bed.className = "flow-slide-clip flow-winner-audio-slot";
            bed.setAttribute("data-flow-winner-audio", "");
            reveal.appendChild(bed);
          }
          mountSlideClip(reveal, { ...winner, clip: climax, cover: "" });
        }
      } catch {
        /* keep reveal visible even if audio bed fails */
      }
      if (!reduced) {
        await animateEl(
          reveal.querySelector(".flow-winner-card") || reveal,
          [
            { opacity: 0.01, transform: "translate3d(0, 16px, 0) scale(0.985)" },
            { opacity: 1, transform: "translate3d(0, 0, 0) scale(1)" },
          ],
          { duration: 900, easing: EASE_SOFT, fill: "forwards" }
        );
      }
      revealVisible();
    } else if (reveal) {
      revealVisible();
    }
  };

  const onGoto = (e) => {
    if (!audioUnlocked) return;
    const btn = e.target.closest("[data-flow-goto]");
    if (!btn) return;
    const i = Number(btn.dataset.flowGoto);
    if (!Number.isFinite(i) || i < 0 || i >= slides.length) return;
    paused = true;
    stage.classList.add("is-paused");
    stage.classList.remove(
      "is-breathing",
      "is-revealing",
      "is-done",
      "is-goes-hold",
      "is-winner-hold"
    );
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

  const startShowcase = () => {
    if (audioUnlocked) return;
    audioUnlocked = true;
    stage.classList.remove("needs-audio", "is-breathing");
    void runSequence(0);
  };

  const audioBtn = root.querySelector("[data-flow-audio-unlock]");
  root.querySelector(".flow-dots")?.addEventListener("click", onGoto);
  audioBtn?.addEventListener("click", startShowcase);

  unbindFlow = () => {
    root.querySelector(".flow-dots")?.removeEventListener("click", onGoto);
    audioBtn?.removeEventListener("click", startShowcase);
    const goesBtn = root.querySelector("[data-flow-goes-to]");
    if (typeof goesBtn?._flowGoesResolve === "function") {
      goesBtn._flowGoesResolve();
      goesBtn._flowGoesResolve = null;
    }
    clearAllClips();
    field?.setMode?.(0.15);
  };

  return unbindFlow;
}
