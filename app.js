import { AudioEngine } from "./audio.js?v=5.0";
import { loadQueue, saveQueue, newQueue, windowFor, transcriptWindows, revealCount, readFlags, writeFlags } from "./feed-state.js?v=5.0";
import { posterFor, paletteFor, IDENTITY_HEIGHT } from "./posters.js?v=5.0";

export const AUDIO_BASE = "https://uermec.github.io/playlike-clips/clips/";
const ICONS = {
  speaker: '<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  muted: '<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="m16 9 6 6m0-6-6 6"/>',
  play: '<path d="m9 5 11 7-11 7V5Z"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
  save: '<path d="M6 3h12v18l-6-4-6 4V3Z"/>',
  loop: '<path d="m17 2 4 4-4 4M3 11V8a2 2 0 0 1 2-2h16M7 22l-4-4 4-4m14-1v3a2 2 0 0 1-2 2H3"/>',
  up: '<path d="m5 15 7-7 7 7"/>'
};
const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;
const clock = value => {
  const whole = Math.max(0, Math.floor(value));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
};
function storageFor(win) { try { return win.localStorage; } catch { return null; } }
function flag(storage, key) { try { return storage?.getItem(key) === "true"; } catch { return false; } }
function setFlag(storage, key, value) { try { storage?.setItem(key, String(value)); } catch { /* Session state still works. */ } }
export function audioURL(src) {
  if (!/^[0-9]{2}-[a-z0-9-]+\/[a-z]+_[0-9]{3}_[a-z_]+\.mp3$/.test(src)) throw new Error("Invalid relative audio path in manifest");
  return new URL(src, AUDIO_BASE).href;
}

export class FeedPlayer {
  constructor(app, clips) {
    this.app = app; this.clips = clips;
    this.byId = new Map(clips.map(clip => [clip.id, clip]));
    this.ids = clips.map(clip => clip.id);
    this.storage = storageFor(window);
    this.queue = loadQueue(this.storage, this.ids);
    this.likes = readFlags(this.storage, "playlike.likes", this.ids);
    this.saves = readFlags(this.storage, "playlike.saves", this.ids);
    this.loop = flag(this.storage, "playlike.loop");
    this.hintSeen = flag(this.storage, "playlike.swipeHintSeen");
    this.cards = new Map(); this.position = -1; this.activeCard = null;
    this.posterCache = new Map();
    this.frame = 0; this.scrollFrame = 0; this.advanceTimer = 0;
    this.scrollUnlockUntil = 0;
    this.reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    this.engine = new AudioEngine(null, {}, {
      storage: this.storage,
      ignoreGesture: event => event.type === "scroll" && Date.now() < this.scrollUnlockUntil
    });
    this.app.innerHTML = `
      <div class="desktop-brand" aria-hidden="true"><span>play<br>like</span><small>Short audio.<br>In motion.</small></div>
      <div class="desktop-edition" aria-hidden="true">${clips.length} clips / One feed</div>
      <div class="phone-device"><div class="phone-shell"><div class="phone-island" aria-hidden="true"></div>
        <div id="feed" class="feed" tabindex="0" role="region" aria-label="Audio clips" aria-describedby="keyboard-help">
          <div class="spacer before" aria-hidden="true"></div><div class="spacer after" aria-hidden="true"></div>
        </div>
      </div></div>
      <p id="keyboard-help" class="sr-only">Swipe up for next, down for previous. Up and Down or Page Up and Page Down move between clips. Space plays or pauses. M mutes, L likes, S saves. The transcript scrolls separately. Its End key reveals the remaining lines. The bottom progress slider seeks.</p>
      <p class="sr-only clip-announcement" aria-live="polite" aria-atomic="true"></p>`;
    this.feed = this.app.querySelector(".feed");
    this.before = this.feed.querySelector(".before"); this.after = this.feed.querySelector(".after");
    this.announcement = this.app.querySelector(".clip-announcement");
    this.height = this.feed.clientHeight || window.innerHeight;
    this.feed.style.setProperty("--card-height", `${this.height}px`);
    this.onScroll = () => {
      if (this.scrollFrame) return;
      this.scrollFrame = requestAnimationFrame(() => {
        this.scrollFrame = 0;
        const index = Math.max(0, Math.min(this.ids.length, Math.round(this.feed.scrollTop / this.height)));
        if (index !== this.position) this.select(index);
      });
    };
    this.feed.addEventListener("scroll", this.onScroll, { passive: true });
    this.onKeydown = event => this.keydown(event);
    this.feed.addEventListener("keydown", this.onKeydown);
    this.resize = new ResizeObserver(() => {
      const height = this.feed.clientHeight;
      if (!height || Math.abs(height - this.height) < 1) return;
      this.height = height;
      this.feed.style.setProperty("--card-height", `${height}px`);
      this.renderWindow(this.position);
      this.scrollWithoutUnlock(this.feed, { top: this.position * height, behavior: "instant" });
    });
    this.resize.observe(this.feed);
    this.visibility = () => {
      this.app.classList.toggle("is-backgrounded", document.visibilityState === "hidden");
      if (document.visibilityState === "hidden") this.cancelAdvance();
      else if (this.activeCard && this.engine.failed) this.scheduleAdvance(this.activeCard, true);
      else if (this.activeCard?.audio.ended) this.scheduleAdvance(this.activeCard);
    };
    document.addEventListener("visibilitychange", this.visibility);
    window.addEventListener("pageshow", this.visibility);
    this.select(this.queue.position, true);
    this.scrollWithoutUnlock(this.feed, { top: this.position * this.height, behavior: "instant" });
    this.feed.focus({ preventScroll: true });
    this.app.setAttribute("aria-busy", "false");
    // Playback starts immediately. Refit only typography after the local display
    // font resolves, so neither its download nor a failure can delay sound.
    document.fonts?.load('400 16px "Playlike Condensed"').then(() => {
      for (const card of this.cards.values()) {
        if (!card.identity) continue;
        card.titleFitKey = null; card.identityWidth = 0; this.layoutPoster(card);
      }
    }).catch(() => {});
  }

  scrollWithoutUnlock(target, options) {
    // Restoring the queue or following transcript lines is not a user gesture.
    // Pointer, wheel, touch and keyboard events still unlock immediately.
    this.scrollUnlockUntil = Date.now() + 1000;
    target.scrollTo(options);
  }

  renderWindow(position) {
    const window = windowFor(position, this.ids.length);
    // Release outgoing buffers before adding neighbours; at most three audio
    // elements/requests exist, including during rapid trackpad scrolling.
    for (const [index, card] of this.cards) {
      if (index < window.start || index > window.end) {
        if (card.audio) this.engine.release(card.audio);
        card.posterObserver?.disconnect();
        clearTimeout(card.enterTimer); card.section.remove(); this.cards.delete(index);
      }
    }
    this.before.style.height = `${window.before * this.height}px`;
    this.after.style.height = `${window.after * this.height}px`;
    for (let index = window.start; index <= window.end; index++) {
      if (!this.cards.has(index)) {
        const card = index === this.ids.length ? this.createEnd() : this.createCard(index);
        this.cards.set(index, card);
        const next = [...this.cards.keys()].filter(key => key > index).sort((a, b) => a - b)[0];
        this.feed.insertBefore(card.section, this.cards.get(next)?.section ?? this.after);
      }
      const card = this.cards.get(index);
      if (card.audio) card.audio.preload = index === position || index === position + 1 ? "auto" : "none";
      card.section.inert = index !== position;
      card.section.setAttribute("aria-hidden", String(index !== position));
    }
  }

  createCard(index) {
    const clip = this.byId.get(this.queue.order[index]);
    const section = document.createElement("section"); section.className = "clip";
    section.setAttribute("role", "group"); section.setAttribute("aria-roledescription", "clip");
    const label = `${index + 1} of ${this.ids.length}, ${clip.category}, ${clip.formatLabel}`;
    section.setAttribute("aria-label", label); section.dataset.clipId = clip.id;
    // Fixed UI markup only. All manifest text enters the DOM through textContent.
    section.innerHTML = `
      <div class="clip-background" aria-hidden="true"></div>
      <div class="label-scrim" aria-hidden="true"></div>
      <button class="play-surface" type="button" aria-label="Pause clip" aria-pressed="false"><span class="play-indicator">${icon("play")}<span>Play</span></span></button>
      <div class="clip-top"><p class="category"></p><span class="position"></span></div>
      <div class="clip-title"><h1 class="format"></h1><p class="swipe-hint" aria-hidden="true">${icon("up")}<span>Swipe up</span></p></div>
      <div class="transcript" tabindex="0" role="region" aria-label="Transcript" aria-live="off" hidden><div class="transcript-lines"></div></div>
      <div class="clip-footer">
        <p class="sound-hint" hidden>${icon("speaker")}<span>Tap for sound</span></p>
        <div class="playback-meta"><span class="status"></span><span class="time" hidden></span><button class="loop-control" type="button" aria-label="Loop clip" aria-pressed="false" title="Loop clip">${icon("loop")}</button></div>
        <div class="controls">
          <button class="control sound" type="button" aria-label="Mute sound" aria-pressed="false">${icon("speaker")}</button>
          <button class="control like" type="button" aria-label="Like clip" aria-pressed="false">${icon("heart")}</button>
          <button class="control save" type="button" aria-label="Save clip" aria-pressed="false">${icon("save")}</button>
        </div>
      </div>
      <input class="seek" type="range" min="0" max="1000" value="0" step="1" aria-label="Seek in clip" disabled>`;
    section.querySelector(".category").textContent = clip.category;
    section.querySelector(".format").textContent = clip.formatLabel;
    section.querySelector(".position").textContent = `${index + 1} / ${this.ids.length}`;
    const palette = paletteFor(clip);
    section.style.setProperty("--poster-a", palette.backgroundA);
    section.style.setProperty("--poster-b", palette.backgroundB);
    section.style.setProperty("--poster-ink", palette.ink);
    section.style.setProperty("--poster-accent", palette.accent);
    section.style.setProperty("--panel-surface", palette.surface);
    section.style.setProperty("--panel-text", palette.onSurface);
    if (!this.posterCache.has(clip.id)) this.posterCache.set(clip.id, posterFor(clip));
    // The pure generator emits only local SVG markup; clip text is XML-escaped.
    section.querySelector(".clip-background").innerHTML = this.posterCache.get(clip.id);
    const audio = document.createElement("audio"); audio.preload = "none";
    audio.crossOrigin = "anonymous"; audio.setAttribute("playsinline", ""); audio.src = audioURL(clip.src);
    section.append(audio);
    const card = {
      clip, index, section, audio, label,
      panel: section.querySelector(".transcript"), play: section.querySelector(".play-surface"),
      status: section.querySelector(".status"), time: section.querySelector(".time"), seek: section.querySelector(".seek"),
      title: section.querySelector(".clip-title"), identity: section.querySelector(".poster-identity"),
      lines: [], windows: [], count: -1, revealAll: false, lastTime: 0,
      userScrollUntil: 0, lastTouchY: null, lastClock: "", enterTimer: 0
    };
    for (const text of clip.transcriptLines ?? []) {
      const line = document.createElement("p"); line.className = "line is-pending";
      line.textContent = text; line.setAttribute("aria-hidden", "true");
      card.panel.firstElementChild.append(line); card.lines.push(line);
    }
    card.panel.hidden = card.lines.length === 0;
    // Respond only to layout changes, not playback frames. The same generated
    // poster is cached; only its protected identity anchor follows the scrim.
    card.posterObserver = new ResizeObserver(() => this.layoutPoster(card));
    card.posterObserver.observe(card.title);
    this.bindTranscript(card); this.updateFlags(card);
    section.querySelector(".loop-control").setAttribute("aria-pressed", String(this.loop));
    section.querySelector(".swipe-hint").hidden = this.hintSeen;
    card.play.addEventListener("click", event => { if (this.activeCard === card) this.engine.togglePlayback(event); });
    section.querySelector(".sound").addEventListener("click", () => { if (this.activeCard === card) this.engine.toggleSound(); });
    section.querySelector(".like").addEventListener("click", () => this.toggleFlag("likes", card));
    section.querySelector(".save").addEventListener("click", () => this.toggleFlag("saves", card));
    section.querySelector(".loop-control").addEventListener("click", () => {
      this.loop = !this.loop; setFlag(this.storage, "playlike.loop", this.loop);
      for (const mounted of this.cards.values()) mounted.section.querySelector(".loop-control")?.setAttribute("aria-pressed", String(this.loop));
    });
    const metadata = () => {
      card.windows = transcriptWindows(clip.transcriptLines ?? [], audio.duration);
      card.seek.disabled = !Number.isFinite(audio.duration) || audio.duration <= 0;
      if (this.activeCard === card) this.updatePlayback(card, true);
    };
    audio.addEventListener("loadedmetadata", metadata); audio.addEventListener("durationchange", metadata);
    audio.addEventListener("timeupdate", () => { if (this.activeCard === card) this.updatePlayback(card); });
    audio.addEventListener("seeking", () => {
      if (audio.currentTime < card.lastTime - .02) this.resetTranscript(card);
      if (this.activeCard === card) this.updatePlayback(card, true);
    });
    audio.addEventListener("error", () => {
      if (this.activeCard !== card) { card.status.textContent = "Clip unavailable"; console.error(`Clip unavailable: ${clip.id}`, audio.error); }
    });
    card.seek.addEventListener("input", () => {
      if (this.activeCard !== card || !Number.isFinite(audio.duration)) return;
      const target = Number(card.seek.value) / 1000 * audio.duration;
      if (target < audio.currentTime) this.resetTranscript(card);
      audio.currentTime = target; this.updatePlayback(card, true);
    });
    return card;
  }

  fitTitle(card) {
    const heading = card.title.querySelector(".format");
    const key = `${card.section.clientWidth}:${card.section.clientHeight}:${card.title.querySelector(".swipe-hint").hidden}`;
    if (card.titleFitKey === key) return;
    heading.style.fontSize = "";
    const baseSize = parseFloat(getComputedStyle(heading).fontSize);
    const range = document.createRange(); range.selectNodeContents(heading);
    const textWidth = range.getBoundingClientRect().width;
    if (textWidth > heading.clientWidth) {
      heading.style.fontSize = `${(baseSize * heading.clientWidth / textWidth * .99).toFixed(2)}px`;
    }
    card.titleFitKey = key;
  }

  fitIdentity(card) {
    if (card.identityWidth) return;
    const label = card.identity.querySelector(".poster-format");
    const number = card.identity.querySelector(".poster-number");
    const plate = card.identity.querySelector("rect");
    const textStart = Number(number.getAttribute("x")) + number.getComputedTextLength() + 12;
    const available = 366 - textStart - 16;
    const words = card.clip.formatLabel.toUpperCase().trim().split(/\s+/);
    const lines = [];
    for (const word of words) {
      const candidate = lines.length ? `${lines.at(-1)} ${word}` : word;
      label.textContent = candidate;
      if (lines.length && label.getComputedTextLength() <= available) lines[lines.length - 1] = candidate;
      else lines.push(word);
    }
    label.replaceChildren();
    let widest = 0;
    lines.forEach((line, index) => {
      const span = document.createElementNS("http://www.w3.org/2000/svg", "tspan");
      span.setAttribute("x", String(textStart));
      span.setAttribute("y", String((lines.length === 1 ? 45 : 34) + index * 19));
      span.textContent = line; label.append(span);
      widest = Math.max(widest, span.getComputedTextLength());
    });
    // Actual font metrics determine both wrapping and the plate's right edge.
    card.identityWidth = Math.ceil(textStart + widest + 16);
    plate.setAttribute("width", String(card.identityWidth - 1));
  }

  layoutPoster(card) {
    if (!card.identity || !card.section.isConnected) return;
    this.fitTitle(card); this.fitIdentity(card);
    // Offset geometry excludes the temporary entry transform. Artwork ends at
    // the panel rather than using the full card as an invisible lower canvas.
    const width = card.section.clientWidth;
    const title = card.title;
    const heading = title.querySelector(".format");
    const hint = card.title.querySelector(".swipe-hint");
    const hintHeight = hint.hidden ? 0 : hint.offsetHeight + 8;
    const visibleHeight = title.offsetTop + title.offsetHeight;
    const headingBottom = title.offsetTop + heading.offsetTop + heading.offsetHeight;
    card.section.style.setProperty("--poster-height", `${visibleHeight}px`);
    card.section.style.setProperty("--label-height", `${headingBottom + 20}px`);
    const sx = width / 390, sy = visibleHeight / 844;
    if (!sx || !sy) return;
    card.section.style.setProperty("--poster-aspect", String(sx / sy));
    const bottom = visibleHeight - 12 - hintHeight;
    const top = headingBottom + 12;
    const scale = Math.min(1, Math.max(.25, (bottom - top) / (IDENTITY_HEIGHT * sx)));
    const x = (390 - card.identityWidth * scale) / 2;
    const y = (bottom - IDENTITY_HEIGHT * sx * scale) / sy;
    const identityTop = y * sy;
    const artGap = identityTop - top;
    card.section.style.setProperty("--play-y", `${(top + identityTop) / 2}px`);
    card.section.classList.toggle("poster-tight", artGap < 40);
    // Counteract vertical stretching so each 24-grid glyph keeps its proportions.
    card.identity.setAttribute("transform", `translate(${x.toFixed(3)} ${y.toFixed(3)}) scale(${scale.toFixed(4)} ${(scale * sx / sy).toFixed(4)})`);
    card.identity.setAttribute("data-positioned", "true");
    const rows = card.section.querySelectorAll(".poster-type-row");
    if (rows.length) {
      const badgeTop = card.identity.getBoundingClientRect().top;
      // Keep complete row bars above the badge; never leave a cut row peeking
      // from its edges. The numeral's intentional outer-edge bleed stays intact.
      rows.forEach(row => {
        row.style.visibility = row.getBoundingClientRect().bottom <= badgeTop - 8 ? "visible" : "hidden";
      });
    }
  }

  bindTranscript(card) {
    const panel = card.panel;
    const atEnd = () => panel.scrollTop + panel.clientHeight >= panel.scrollHeight - 3;
    const canScroll = delta => delta > 0 ? !atEnd() : panel.scrollTop > 0;
    const revealRemaining = () => { if (!card.revealAll) { card.revealAll = true; this.updateTranscript(card, true, false); } };
    panel.addEventListener("pointerdown", () => { card.userScrollUntil = Date.now() + 1500; }, { passive: true });
    panel.addEventListener("pointermove", event => {
      if (event.buttons) card.userScrollUntil = Date.now() + 1500;
    }, { passive: true });
    panel.addEventListener("wheel", event => {
      card.userScrollUntil = Date.now() + 1500;
      if (canScroll(event.deltaY)) event.stopPropagation();
      else if (event.deltaY > 0) { revealRemaining(); event.stopPropagation(); }
    }, { passive: true });
    panel.addEventListener("touchstart", event => {
      card.lastTouchY = event.touches[0]?.clientY ?? null; card.userScrollUntil = Date.now() + 1500;
    }, { passive: true });
    panel.addEventListener("touchmove", event => {
      const y = event.touches[0]?.clientY;
      if (y === undefined || card.lastTouchY === null) return;
      const delta = card.lastTouchY - y; card.lastTouchY = y; card.userScrollUntil = Date.now() + 1500;
      if (canScroll(delta)) event.stopPropagation();
      else if (delta > 0) { revealRemaining(); event.stopPropagation(); }
    }, { passive: true });
    panel.addEventListener("scroll", () => { if (Date.now() <= card.userScrollUntil && atEnd()) revealRemaining(); }, { passive: true });
    panel.addEventListener("keydown", event => {
      if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(event.key)) {
        card.userScrollUntil = Date.now() + 1500; event.stopPropagation();
        if (event.key === "End" || (["ArrowDown", "PageDown"].includes(event.key) && atEnd())) revealRemaining();
      }
    });
  }

  resetTranscript(card) {
    card.revealAll = false; card.count = -1; card.userScrollUntil = 0; card.lastTime = 0;
    this.scrollWithoutUnlock(card.panel, { top: 0, behavior: "instant" });
  }
  updateTranscript(card, force = false, autoScroll = true) {
    // The reveal is proportional to character count, it is not a caption track,
    // and it will drift from the voice whenever a sentence is spoken faster or
    // slower than its share of characters. Only real media duration is used.
    const count = card.revealAll ? card.lines.length : revealCount(card.windows, card.audio.currentTime);
    if (!force && count === card.count) return;
    card.count = count;
    card.lines.forEach((line, index) => {
      const shown = index < count;
      line.classList.toggle("is-revealed", shown); line.classList.toggle("is-pending", !shown);
      line.setAttribute("aria-hidden", String(!shown));
    });
    if (autoScroll && !card.revealAll && Date.now() > card.userScrollUntil && count > 0) {
      const newest = card.lines[count - 1], panelRect = card.panel.getBoundingClientRect(), lineRect = newest.getBoundingClientRect();
      if (lineRect.bottom > panelRect.bottom - 20 || lineRect.top < panelRect.top) {
        this.scrollWithoutUnlock(card.panel, { top: Math.max(0, card.panel.scrollTop + lineRect.bottom - panelRect.bottom + 20), behavior: this.reduceMotion.matches ? "instant" : "smooth" });
      }
    }
  }
  updatePlayback(card, force = false) {
    const { audio } = card;
    if (audio.currentTime < card.lastTime - .02) this.resetTranscript(card);
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      const fraction = Math.max(0, Math.min(1, audio.currentTime / audio.duration));
      card.seek.value = String(Math.round(fraction * 1000));
      card.seek.style.setProperty("--progress", `${fraction * 100}%`);
      const time = `${clock(audio.currentTime)} / ${clock(audio.duration)}`;
      if (time !== card.lastClock) {
        card.time.textContent = time; card.time.hidden = false;
        card.seek.setAttribute("aria-valuetext", `${clock(audio.currentTime)} of ${clock(audio.duration)}`); card.lastClock = time;
      }
    }
    this.updateTranscript(card, force); card.lastTime = audio.currentTime;
  }
  startProgress() {
    cancelAnimationFrame(this.frame);
    const tick = () => {
      const card = this.activeCard;
      if (!card || card.audio.paused || card.audio.ended) { this.frame = 0; return; }
      // The only continuous frame work is progress and transcript reveal.
      this.updatePlayback(card); this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }

  select(index, initial = false) {
    index = Math.max(0, Math.min(this.ids.length, index));
    if (!initial && index === this.position) return;
    this.cancelAdvance(); cancelAnimationFrame(this.frame);
    const previous = this.activeCard;
    // The completed queue has no activeCard, but its focused button must still
    // relinquish focus before that end card becomes inert or is unmounted.
    if (this.feed.contains(document.activeElement) && document.activeElement !== this.feed) {
      this.feed.focus({ preventScroll: true });
    }
    if (previous) {
      previous.section.classList.remove("is-active", "is-entering"); this.resetTranscript(previous);
    }
    this.engine.deactivate(); this.activeCard = null;
    if (!initial && index > this.position && !this.hintSeen) {
      this.hintSeen = true; setFlag(this.storage, "playlike.swipeHintSeen", true);
    }
    this.position = index; this.queue.position = index; saveQueue(this.storage, this.queue);
    this.renderWindow(index);
    for (const mounted of this.cards.values()) {
      const hint = mounted.section.querySelector(".swipe-hint"); if (hint) hint.hidden = this.hintSeen;
    }
    if (index === this.ids.length) { this.announcement.textContent = "End of this shuffle. Shuffle again to start a new queue."; return; }
    const card = this.cards.get(index); this.activeCard = card; this.resetTranscript(card);
    try { card.audio.currentTime = 0; } catch { /* Metadata may still be loading. */ }
    card.section.classList.add("is-active", "is-entering"); clearTimeout(card.enterTimer);
    card.enterTimer = setTimeout(() => {
      card.section.classList.remove("is-entering");
      this.layoutPoster(card);
    }, 450);
    this.announcement.textContent = card.label;
    this.engine.activate(card.audio, {
      blocked: visible => { card.section.querySelector(".sound-hint").hidden = !visible; },
      state: state => {
        const statuses = { starting: "Loading audio…", playing: "Playing", blocked: "Ready", paused: "Paused", ended: "Finished", unavailable: "Clip unavailable" };
        card.status.textContent = statuses[state] ?? "";
        card.section.classList.toggle("is-paused", state === "paused" || state === "ended");
        card.section.classList.toggle("is-playing", state === "playing");
        card.play.setAttribute("aria-label", state === "playing" ? "Pause clip" : state === "ended" ? "Replay clip" : "Play clip");
        card.play.setAttribute("aria-pressed", String(state === "playing"));
        if (this.activeCard === card) {
          if (state === "playing") this.startProgress(); else { cancelAnimationFrame(this.frame); this.frame = 0; }
          if (["paused", "starting", "playing"].includes(state)) this.cancelAdvance();
        }
      },
      sound: off => {
        for (const mounted of this.cards.values()) {
          const button = mounted.section.querySelector(".sound"); if (!button) continue;
          button.innerHTML = icon(off ? "muted" : "speaker");
          button.setAttribute("aria-label", off ? "Unmute sound" : "Mute sound"); button.setAttribute("aria-pressed", String(off));
        }
      },
      error: () => {
        if (card.section.contains(document.activeElement)) this.feed.focus({ preventScroll: true });
        card.play.disabled = true; card.seek.disabled = true;
        if (this.activeCard === card) this.scheduleAdvance(card, true);
      },
      ended: () => { if (this.activeCard === card) this.scheduleAdvance(card); }
    }, card.clip.id);
    this.updatePlayback(card, true);
    // Same sound-first play() path as verified Stage 1; no start gate.
    this.engine.play();
  }
  go(index) {
    const target = Math.max(0, Math.min(this.ids.length, index));
    this.scrollWithoutUnlock(this.feed, { top: target * this.height, behavior: this.reduceMotion.matches ? "instant" : "smooth" });
  }
  cancelAdvance() { clearTimeout(this.advanceTimer); this.advanceTimer = 0; }
  scheduleAdvance(card, failed = false) {
    this.cancelAdvance();
    this.advanceTimer = setTimeout(() => {
      this.advanceTimer = 0;
      if (this.activeCard !== card || document.visibilityState === "hidden") return;
      if (!failed && !card.audio.ended) return;
      if (this.loop && !failed) {
        this.resetTranscript(card); card.audio.currentTime = 0; this.updatePlayback(card, true); this.engine.play();
      } else this.go(card.index + 1);
    }, 250);
  }
  updateFlags(card) {
    card.section.querySelector(".like").setAttribute("aria-pressed", String(this.likes.has(card.clip.id)));
    card.section.querySelector(".save").setAttribute("aria-pressed", String(this.saves.has(card.clip.id)));
  }
  toggleFlag(name, card = this.activeCard) {
    if (!card?.clip) return;
    const flags = this[name]; flags.has(card.clip.id) ? flags.delete(card.clip.id) : flags.add(card.clip.id);
    writeFlags(this.storage, `playlike.${name}`, flags); this.updateFlags(card);
  }
  keydown(event) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
    if (event.target.closest(".transcript") && ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(event.key)) return;
    if (event.target.matches("input:not([type=range]), textarea, select") || event.target.isContentEditable) return;
    if (event.target.matches('input[type="range"]') && ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(event.key)) return;
    if (["ArrowDown", "PageDown", "ArrowUp", "PageUp"].includes(event.key)) {
      event.preventDefault(); this.go(this.position + (["ArrowDown", "PageDown"].includes(event.key) ? 1 : -1));
    } else if (this.activeCard && event.code === "Space") {
      if (event.target.closest("button")) {
        if (event.target.closest(".play-surface") && this.engine.consumeUnlockActivation(event)) event.preventDefault();
        return;
      }
      event.preventDefault(); this.engine.togglePlayback(event);
    } else if (this.activeCard) {
      const key = event.key.toLowerCase();
      if (key === "m") { event.preventDefault(); this.engine.toggleSound(); }
      if (key === "l") { event.preventDefault(); this.toggleFlag("likes"); }
      if (key === "s") { event.preventDefault(); this.toggleFlag("saves"); }
    }
  }
  createEnd() {
    const section = document.createElement("section"); section.className = "end-card";
    section.setAttribute("role", "group"); section.setAttribute("aria-label", "End of this shuffle");
    section.innerHTML = '<p class="end-eyebrow">End of this shuffle</p><h1 class="end-title">A fresh mix?</h1><p class="end-copy"></p><button class="shuffle-again" type="button">Shuffle again</button>';
    section.querySelector(".end-copy").textContent = `Shuffle all ${this.ids.length} clips again. Your likes and saves stay on this device.`;
    section.querySelector("button").addEventListener("click", () => {
      this.engine.recordGesture(); this.engine.deactivate(); this.activeCard = null;
      this.cancelAdvance(); cancelAnimationFrame(this.frame);
      for (const card of this.cards.values()) {
        if (card.audio) this.engine.release(card.audio);
        card.posterObserver?.disconnect();
        clearTimeout(card.enterTimer); card.section.remove();
      }
      this.cards.clear(); this.queue = newQueue(this.storage, this.ids); this.position = -1;
      this.select(0, true); this.scrollWithoutUnlock(this.feed, { top: 0, behavior: "instant" }); this.feed.focus({ preventScroll: true });
    });
    return { section };
  }
  destroy() {
    this.cancelAdvance(); cancelAnimationFrame(this.frame); cancelAnimationFrame(this.scrollFrame);
    this.resize.disconnect(); document.removeEventListener("visibilitychange", this.visibility);
    window.removeEventListener("pageshow", this.visibility);
    this.feed.removeEventListener("scroll", this.onScroll);
    this.feed.removeEventListener("keydown", this.onKeydown);
    this.cards.forEach(card => { clearTimeout(card.enterTimer); card.posterObserver?.disconnect(); if (card.audio) this.engine.release(card.audio); });
    this.cards.clear(); this.posterCache.clear(); this.engine.destroy();
  }
}

export async function boot() {
  const app = document.getElementById("app");
  app.setAttribute("aria-busy", "true");
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch("./clips.json?v=5.0", { signal: controller.signal });
    if (!response.ok) throw new Error(`Manifest request failed (${response.status})`);
    const { clips } = await response.json();
    if (!Array.isArray(clips) || clips.length !== 999 || new Set(clips.map(clip => clip.id)).size !== 999) throw new Error("Expected 999 unique clips");
    new FeedPlayer(app, clips);
  } catch (error) {
    console.error("PLAYLIKE could not load its feed", error);
    const message = document.createElement("section"); message.className = "load-error";
    message.innerHTML = '<h1>Clips couldn’t load</h1><p role="alert">Check your connection, then try again.</p><button type="button">Try again</button>';
    const retry = message.querySelector("button");
    retry.addEventListener("click", () => {
      retry.disabled = true; retry.textContent = "Trying again…";
      boot();
    });
    app.replaceChildren(message); app.setAttribute("aria-busy", "false");
    retry.focus({ preventScroll: true });
  } finally { clearTimeout(timeout); }
}
if (typeof document !== "undefined" && document.getElementById("app")) boot();
