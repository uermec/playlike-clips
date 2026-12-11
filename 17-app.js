export const AUDIO_BASE = "https://uermec.github.io/playlike-clips/clips/";

const KEYS = { soundOff: "playlike.soundOff", unlocked: "playlike.audioUnlocked" };
const GESTURES = ["pointerdown", "touchstart", "touchend", "click", "keydown", "wheel", "scroll"];

function localStore(windowRef) {
  try { return windowRef.localStorage; } catch { return null; }
}
function readFlag(storage, key) {
  try { return storage?.getItem(key) === "true"; } catch { return false; }
}
function writeFlag(storage, key, value) {
  try { storage?.setItem(key, String(value)); } catch { /* Playback also works without storage. */ }
}

// One engine for the player, one lazy AudioContext, one shared GainNode.
// Stage 1 mounts only one real audio element. No duration or timing is invented.
export class AudioEngine {
  constructor(audio, ui = {}, env = {}) {
    this.audio = audio;
    this.ui = { blocked() {}, state() {}, sound() {}, error() {}, ...ui };
    this.doc = env.document ?? globalThis.document;
    this.win = env.window ?? globalThis.window;
    this.storage = env.storage === undefined ? localStore(this.win) : env.storage;
    this.setTimer = env.setTimeout ?? globalThis.setTimeout.bind(globalThis);
    this.clearTimer = env.clearTimeout ?? globalThis.clearTimeout.bind(globalThis);
    this.now = env.now ?? (() => Date.now());
    this.contextFactory = env.contextFactory ?? (() => {
      const Context = this.win.AudioContext || this.win.webkitAudioContext;
      return Context ? new Context() : null;
    });
    this.id = env.clipId ?? "unknown";
    this.context = null;
    this.source = null;
    this.gain = null;
    this.contextCreated = false;
    this.soundOff = readFlag(this.storage, KEYS.soundOff);
    this.audioUnlocked = readFlag(this.storage, KEYS.unlocked);
    // A saved flag never substitutes for this document's real play() result.
    this.gestureReceived = false;
    this.blocked = false;
    this.failed = false;
    this.disposed = false;
    this.attempt = 0;
    this.checkTimer = null;
    this.resumeWhenVisible = false;
    this.unlockEvent = null;
    this.unlockControl = null;
    this.unlockAt = 0;
    this.listeners = [];
    this.audio.muted = this.soundOff;
    this.ui.sound(this.soundOff);
    this.handleGesture = event => {
      this.unlockEvent = event;
      // State rendering can replace the span/SVG under the pointer before click.
      // Retain its stable button so the same tap does not immediately pause.
      this.unlockControl = event.target?.closest?.("button") ?? null;
      this.unlockAt = this.now();
      this.recordGesture();
      // Both calls happen inside the gesture; never await resume() before play().
      this.play();
    };
    this.listen(this.audio, "play", () => {
      for (const other of this.doc.querySelectorAll("audio")) {
        if (other !== this.audio) other.pause();
      }
    });
    this.listen(this.audio, "playing", () => {
      if (!this.blocked && (this.soundOff || !this.context || this.context.state === "running")) {
        this.ui.state("playing");
      }
    });
    this.listen(this.audio, "pause", () => {
      if (!this.failed && !this.audio.ended) this.ui.state(this.blocked ? "blocked" : "paused");
    });
    this.listen(this.audio, "ended", () => {
      this.cancelAttempt();
      this.ui.state("ended");
      // Auto-advance and loop belong to Stage 2's queue; Stage 1 offers replay.
    });
    this.listen(this.audio, "error", () => this.fail(this.audio.error));
    this.listen(this.doc, "visibilitychange", () => {
      if (this.doc.visibilityState === "hidden") this.suspendForPage();
      else this.resumeForPage();
    });
    this.listen(this.win, "pagehide", () => this.suspendForPage());
    this.listen(this.win, "pageshow", () => {
      if (this.doc.visibilityState !== "hidden") this.resumeForPage();
    });
  }

  listen(target, type, handler) {
    target.addEventListener(type, handler);
    this.listeners.push(() => target.removeEventListener(type, handler));
  }

  cancelAttempt() {
    this.attempt += 1;
    if (this.checkTimer !== null) this.clearTimer(this.checkTimer);
    this.checkTimer = null;
  }

  ensureGraph() {
    if (!this.contextCreated) {
      this.contextCreated = true;
      this.context = this.contextFactory();
    }
    if (!this.context) return; // Older browsers can still use direct HTML audio.
    if (this.source) return;
    // A suspended Web Audio graph can stall even intentionally muted media.
    // On a saved-muted open, use muted HTML audio until a gesture can unlock
    // the graph. Unmuting calls this again and connects before audible play().
    if (this.soundOff && this.context.state !== "running") return;
    this.gain = this.context.createGain();
    this.source = this.context.createMediaElementSource(this.audio);
    this.source.connect(this.gain);
    this.gain.connect(this.context.destination);
  }

  showBlocked() {
    if (this.disposed || this.failed || this.soundOff || this.doc.visibilityState === "hidden") return;
    if (this.gestureReceived) {
      // Never restore the hint in this session. Keep the element and Play control
      // in agreement so one subsequent activation really retries playback.
      this.audio.pause();
      this.ui.state("paused");
      return;
    }
    this.blocked = true;
    this.ui.blocked(true);
    this.ui.state("blocked");
    this.armGestureListeners();
  }

  armGestureListeners() {
    for (const event of GESTURES) {
      this.doc.addEventListener(event, this.handleGesture, { capture: true, passive: true });
    }
  }

  removeGestureListeners() {
    for (const event of GESTURES) this.doc.removeEventListener(event, this.handleGesture, true);
  }

  recordGesture() {
    this.gestureReceived = true;
    this.audioUnlocked = true;
    writeFlag(this.storage, KEYS.unlocked, true);
    this.removeGestureListeners();
    this.blocked = false;
    this.ui.blocked(false);
  }

  consumeUnlockActivation(event) {
    if (!event || !this.unlockEvent) return false;
    const sameEvent = event === this.unlockEvent;
    const pairedClick = event.type === "click" &&
      ["pointerdown", "touchstart", "touchend"].includes(this.unlockEvent.type) &&
      this.now() - this.unlockAt < 1000 &&
      (event.target === this.unlockEvent.target ||
        (this.unlockControl && event.currentTarget === this.unlockControl) ||
        event.currentTarget?.contains?.(this.unlockEvent.target));
    if (!sameEvent && !pairedClick) return false;
    this.unlockEvent = null;
    this.unlockControl = null;
    return true;
  }

  play() {
    if (this.disposed || this.failed || this.doc.visibilityState === "hidden") return Promise.resolve();
    this.cancelAttempt();
    const token = this.attempt;
    const active = () => !this.disposed && !this.failed && token === this.attempt;
    this.audio.muted = this.soundOff;
    this.ui.state("starting");
    try { this.ensureGraph(); } catch (error) { this.fail(error); return Promise.resolve(); }

    // resume() may remain pending until a user gesture. Do not block play() on it.
    let resumePending = false;
    if (this.context && this.context.state !== "running") {
      try {
        resumePending = true;
        Promise.resolve(this.context.resume()).then(() => {
          resumePending = false;
          if (active() && this.context.state !== "running") this.showBlocked();
        }, () => {
          resumePending = false;
          if (active()) this.showBlocked();
        });
      } catch { resumePending = false; this.showBlocked(); }
    }

    const startedAt = this.audio.currentTime;
    let promise;
    try { promise = this.audio.play(); } catch (error) { promise = Promise.reject(error); }
    return Promise.resolve(promise).then(() => {
      if (!active()) return;
      if (this.context && this.context.state !== "running" && (!this.gestureReceived || !resumePending)) {
        this.showBlocked();
      }
      // Low Power Mode can resolve play() without starting the media clock.
      // This detects lack of progress, not audibility: the browser cannot measure
      // speaker output, the device volume, or an incorrectly configured CORS host.
      this.checkTimer = this.setTimer(() => {
        this.checkTimer = null;
        if (!active() || this.audio.ended) return;
        if (this.audio.paused || this.audio.currentTime <= startedAt) {
          this.showBlocked();
          if (this.gestureReceived || this.soundOff) this.pause();
        } else if (!this.context || this.context.state === "running" || this.soundOff) {
          this.audioUnlocked = true;
          if (!this.blocked) this.ui.state("playing");
        } else this.showBlocked();
      }, 400);
    }, error => {
      if (!active() || error?.name === "AbortError") return;
      if (error?.name === "NotAllowedError") {
        // Normal browser autoplay policy; deliberately not a console error.
        this.showBlocked();
        // Some browsers restrict even muted audio-only autoplay. Retry on the
        // first gesture without showing a sound hint or overriding saved mute.
        if (this.soundOff && !this.gestureReceived) this.armGestureListeners();
        if (this.gestureReceived || this.soundOff) this.ui.state("paused");
      } else this.fail(error);
    }).catch(error => { if (active()) this.fail(error); });
  }

  pause() {
    this.cancelAttempt();
    this.audio.pause();
    if (!this.failed) this.ui.state("paused");
  }

  togglePlayback(event) {
    if (this.consumeUnlockActivation(event)) return;
    this.recordGesture();
    if (this.audio.paused || this.audio.ended) {
      if (this.audio.ended) this.audio.currentTime = 0;
      this.play();
    } else this.pause();
  }

  toggleSound() {
    const wasBlocked = this.blocked;
    this.recordGesture();
    this.soundOff = !this.soundOff;
    this.audio.muted = this.soundOff;
    writeFlag(this.storage, KEYS.soundOff, this.soundOff);
    this.ui.sound(this.soundOff);
    if (!this.audio.paused || wasBlocked) this.play();
  }

  suspendForPage() {
    // visibilitychange and pagehide often both fire; preserve the first snapshot.
    this.resumeWhenVisible ||= !this.audio.paused && !this.audio.ended && !this.failed;
    this.pause();
  }

  resumeForPage() {
    const shouldResume = this.resumeWhenVisible && this.audioUnlocked && !this.failed;
    this.resumeWhenVisible = false;
    if (shouldResume) this.play();
  }

  fail(error) {
    if (this.failed || this.disposed) return;
    this.failed = true;
    this.cancelAttempt();
    this.removeGestureListeners();
    this.blocked = false;
    this.ui.blocked(false);
    this.audio.pause();
    console.error(`Clip unavailable: ${this.id}`, error);
    this.ui.state("unavailable");
    this.ui.error(error);
  }

  destroy() {
    this.disposed = true;
    this.cancelAttempt();
    this.removeGestureListeners();
    this.listeners.forEach(remove => remove());
    this.audio.pause();
    this.audio.removeAttribute("src");
    this.audio.load();
    this.source?.disconnect();
    this.gain?.disconnect();
    if (this.context && this.context.state !== "closed") {
      Promise.resolve(this.context.close()).catch(() => {});
    }
  }
}

const SPEAKER = '<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>';
const MUTED = '<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="m16 9 6 6m0-6-6 6"/>';
const PLAY = '<path d="m9 5 11 7-11 7V5Z"/>';
const PAUSE = '<path d="M8 5v14M16 5v14"/>';
const REPLAY = '<path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/>';
const icon = path => `<svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;

function clock(seconds) {
  const whole = Math.max(0, Math.floor(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

export function audioURL(src) {
  // The supplied list uses ./clips/; the generator strips that prefix once.
  // Every runtime audio URL comes only from this single constant plus a safe path.
  if (!/^[0-9]{2}-[a-z0-9-]+\/[a-z]+_[0-9]{3}_[a-z_]+\.mp3$/.test(src)) {
    throw new Error("Invalid relative audio path in manifest");
  }
  return new URL(src, AUDIO_BASE).href;
}

async function boot() {
  const app = document.getElementById("app");
  try {
    const response = await fetch("./clips.json");
    if (!response.ok) throw new Error(`Manifest request failed (${response.status})`);
    const manifest = await response.json();
    if (!Array.isArray(manifest.clips) || manifest.clips.length !== 999) {
      throw new Error("Expected 999 audio inventory entries");
    }
    // A single first manifest clip for Stage 1's audio verification.
    // The persistent shuffled queue is intentionally reserved for Stage 2.
    const clip = manifest.clips[0];
    const section = document.createElement("section");
    section.className = "clip";
    section.tabIndex = 0;
    section.setAttribute("role", "group");
    section.setAttribute("aria-roledescription", "clip");
    section.setAttribute("aria-label", `1 of ${manifest.clips.length}, ${clip.category}, ${clip.formatLabel}`);
    section.setAttribute("aria-describedby", "keyboard-help");
    // Only fixed UI markup uses innerHTML. CSV and manifest text uses textContent.
    section.innerHTML = `
      <div class="clip-meta"><p class="category"></p><span class="clip-number"></span></div>
      <div class="clip-copy"><h1 class="format"></h1><p class="source" hidden></p></div>
      <div class="player">
        <p class="sound-hint" role="status" hidden>${icon(SPEAKER)}<span>Tap for sound</span></p>
        <div class="player-info"><p class="status" role="status">Loading audio…</p><span class="time" hidden></span></div>
        <div class="controls">
          <button class="control control-primary play" type="button" aria-label="Play" aria-pressed="false">${icon(PLAY)}<span>Play</span></button>
          <button class="control sound" type="button" aria-label="Mute sound" aria-pressed="false">${icon(SPEAKER)}</button>
        </div>
      </div>
      <p id="keyboard-help" class="sr-only">Space plays or pauses. M turns sound off or on.</p>`;
    section.querySelector(".category").textContent = clip.category;
    section.querySelector(".clip-number").textContent = String(clip.index).padStart(3, "0");
    section.querySelector(".format").textContent = clip.formatLabel;
    if (clip.source) {
      section.querySelector(".source").textContent = clip.source;
      section.querySelector(".source").hidden = false;
    }
    const audio = document.createElement("audio");
    audio.preload = "none";
    audio.crossOrigin = "anonymous"; // Set before src for the Web Audio graph.
    audio.setAttribute("playsinline", "");
    audio.src = audioURL(clip.src);
    audio.preload = "auto"; // Stage 1 has one mounted, active card and one request.
    section.append(audio);
    app.replaceChildren(section);
    app.setAttribute("aria-busy", "false");

    const playButton = section.querySelector(".play");
    const soundButton = section.querySelector(".sound");
    const status = section.querySelector(".status");
    const time = section.querySelector(".time");
    const statuses = { starting: "Loading audio…", playing: "Playing", blocked: "Ready", paused: "Paused", ended: "Finished", unavailable: "Clip unavailable" };
    const engine = new AudioEngine(audio, {
      blocked(value) { section.querySelector(".sound-hint").hidden = !value; },
      state(state) {
        status.textContent = statuses[state];
        const playing = state === "playing";
        const label = playing ? "Pause" : state === "ended" ? "Replay" : "Play";
        playButton.innerHTML = `${icon(playing ? PAUSE : state === "ended" ? REPLAY : PLAY)}<span>${label}</span>`;
        playButton.setAttribute("aria-label", label);
        playButton.setAttribute("aria-pressed", String(playing));
      },
      sound(off) {
        soundButton.innerHTML = icon(off ? MUTED : SPEAKER);
        soundButton.setAttribute("aria-label", off ? "Unmute sound" : "Mute sound");
        soundButton.setAttribute("aria-pressed", String(off));
      },
      error() { playButton.disabled = true; soundButton.disabled = true; }
    }, { clipId: clip.id });
    const updateTime = () => {
      if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
      time.hidden = false;
      time.textContent = `${clock(audio.currentTime)} / ${clock(audio.duration)}`;
    };
    audio.addEventListener("loadedmetadata", updateTime);
    audio.addEventListener("timeupdate", updateTime);
    playButton.addEventListener("click", event => engine.togglePlayback(event));
    soundButton.addEventListener("click", () => engine.toggleSound());
    section.addEventListener("keydown", event => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
      if (event.code === "Space") {
        // Buttons have native Space activation; avoid a second toggle on keyup.
        if (event.target.closest("button")) {
          if (engine.consumeUnlockActivation(event)) event.preventDefault();
          return;
        }
        event.preventDefault();
        engine.togglePlayback(event);
      } else if (event.key.toLowerCase() === "m") {
        event.preventDefault();
        engine.toggleSound();
      }
    });
    // No autoplay attribute, no muted attribute, no start card or gesture gate.
    engine.play();
  } catch (error) {
    console.error("PLAYLIKE could not load its manifest", error);
    const message = document.createElement("p");
    message.className = "load-error";
    message.setAttribute("role", "alert");
    message.textContent = "Could not load clips. Reload to try again.";
    app.replaceChildren(message);
    app.setAttribute("aria-busy", "false");
  }
}

if (typeof document !== "undefined" && document.getElementById("app")) boot();
