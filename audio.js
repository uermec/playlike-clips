const KEYS = { soundOff: "playlike.soundOff", unlocked: "playlike.audioUnlocked" };
const GESTURES = ["pointerdown", "mousedown", "pointerup", "touchend", "click", "keydown"];

function localStore(windowRef) {
  try { return windowRef.localStorage; } catch { return null; }
}
function readFlag(storage, key) {
  try { return storage?.getItem(key) === "true"; } catch { return false; }
}
function writeFlag(storage, key, value) {
  try { storage?.setItem(key, String(value)); } catch { /* Playback also works without storage. */ }
}

function callbacks(ui = {}) {
  return { blocked() {}, state() {}, sound() {}, error() {}, ended() {}, ...ui };
}

// One engine for the feed, one lazy AudioContext, one shared GainNode.
// Each mounted media element is routed at most once. Only the active clip plays.
export class AudioEngine {
  constructor(audio = null, ui = {}, env = {}) {
    this.audio = null;
    this.ui = callbacks();
    this.doc = env.document ?? globalThis.document;
    this.win = env.window ?? globalThis.window;
    this.storage = env.storage === undefined ? localStore(this.win) : env.storage;
    this.setTimer = env.setTimeout ?? globalThis.setTimeout.bind(globalThis);
    this.clearTimer = env.clearTimeout ?? globalThis.clearTimeout.bind(globalThis);
    this.now = env.now ?? (() => Date.now());
    this.ignoreGesture = env.ignoreGesture ?? (() => false);
    this.contextFactory = env.contextFactory ?? (() => {
      const Context = this.win.AudioContext || this.win.webkitAudioContext;
      return Context ? new Context() : null;
    });
    this.id = env.clipId ?? "unknown";
    this.context = null;
    this.source = null;
    this.gain = null;
    this.sources = new WeakMap();
    this.bound = new Map();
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
    this.audioListeners = [];
    this.gesturesArmed = false;
    this.handleGesture = event => {
      if (!this.audio || this.disposed) return;
      // Scrolling is not browser user activation. On touch/pen input activation
      // arrives at release, so don't consume the retry at pointerdown/touchstart.
      if (!GESTURES.includes(event.type) || event.isTrusted === false) return;
      if (event.type === "pointerdown" && event.pointerType && event.pointerType !== "mouse") return;
      if (event.type === "pointerup" && event.pointerType === "mouse") return;
      if (event.type === "keydown" && (event.key === "Escape" || event.ctrlKey || event.metaKey || event.altKey)) return;
      if (this.ignoreGesture(event)) return;
      this.unlockEvent = event;
      // State rendering can replace the span/SVG under the pointer before click.
      // Retain its stable button so the same tap does not immediately pause.
      this.unlockControl = event.target?.closest?.("button") ?? null;
      this.unlockAt = this.now();
      this.recordGesture();
      // Both calls happen inside the gesture; never await resume() before play().
      this.play();
    };
    this.listen(this.doc, "visibilitychange", () => {
      if (this.doc.visibilityState === "hidden") this.suspendForPage();
      else this.resumeForPage();
    });
    this.listen(this.win, "pagehide", () => this.suspendForPage());
    this.listen(this.win, "pageshow", () => {
      if (this.doc.visibilityState !== "hidden") this.resumeForPage();
    });
    if (audio) this.activate(audio, ui, this.id);
  }

  listen(target, type, handler) {
    target.addEventListener(type, handler);
    this.listeners.push(() => target.removeEventListener(type, handler));
  }

  activate(audio, ui = {}, clipId = "unknown") {
    if (this.disposed) return;
    if (!audio) { this.deactivate(); return; }
    const retryArmed = this.gesturesArmed;
    this.deactivate();
    this.audio = audio;
    this.ui = callbacks(ui);
    this.id = clipId;
    this.failed = false;
    this.blocked = false;
    this.source = this.sources.get(audio)?.source ?? null;
    audio.muted = this.soundOff;
    this.ui.sound(this.soundOff);

    // This guard stays attached while the card is mounted, even when inactive.
    // An old play() completing after a swipe must never steal playback back.
    if (!this.bound.has(audio)) {
      const guard = () => {
        if (this.audio !== audio || this.disposed || this.failed || this.blocked) { audio.pause(); return; }
        const others = new Set([...this.bound.keys(), ...this.doc.querySelectorAll("audio")]);
        for (const other of others) if (other !== audio) other.pause();
      };
      audio.addEventListener("play", guard);
      this.bound.set(audio, () => audio.removeEventListener("play", guard));
    }
    const bind = (type, handler) => {
      const activeHandler = event => {
        if (this.audio === audio && !this.disposed) handler(event);
      };
      audio.addEventListener(type, activeHandler);
      this.audioListeners.push(() => audio.removeEventListener(type, activeHandler));
    };
    bind("playing", () => {
      if (!this.failed && !this.blocked && (this.soundOff || !this.context || this.context.state === "running")) {
        this.ui.state("playing");
      }
    });
    bind("pause", () => {
      if (!this.failed && !audio.ended) this.ui.state(this.blocked ? "blocked" : "paused");
    });
    bind("ended", () => {
      this.cancelAttempt();
      this.ui.state("ended");
      this.ui.ended();
    });
    bind("error", () => this.fail(audio.error));
    if (retryArmed) this.armGestureListeners();
    // A previously preloaded neighbour may already have failed before activation.
    if (audio.error) this.fail(audio.error);
  }

  deactivate() {
    this.cancelAttempt();
    this.removeGestureListeners();
    this.audioListeners.forEach(remove => remove());
    this.audioListeners = [];
    this.ui.blocked(false);
    this.audio?.pause();
    this.audio = null;
    this.ui = callbacks();
    this.source = null;
    this.blocked = false;
    this.failed = false;
    this.resumeWhenVisible = false;
    this.unlockEvent = null;
    this.unlockControl = null;
  }

  cancelAttempt() {
    this.attempt += 1;
    if (this.checkTimer !== null) this.clearTimer(this.checkTimer);
    this.checkTimer = null;
  }

  ensureGraph() {
    if (!this.audio) return;
    if (!this.contextCreated) {
      this.contextCreated = true;
      this.context = this.contextFactory();
    }
    if (!this.context) return; // Older browsers can still use direct HTML audio.
    const existing = this.sources.get(this.audio);
    if (existing) {
      this.source = existing.source;
      if (!existing.connected) {
        existing.source.connect(this.gain);
        existing.connected = true;
      }
      return;
    }
    // A suspended Web Audio graph can stall even intentionally muted media.
    // On a saved-muted open, use muted HTML audio until a gesture can unlock
    // the graph. Unmuting calls this again and connects before audible play().
    if (this.soundOff && this.context.state !== "running") return;
    if (!this.gain) {
      this.gain = this.context.createGain();
      this.gain.connect(this.context.destination);
    }
    this.source = this.context.createMediaElementSource(this.audio);
    this.source.connect(this.gain);
    this.sources.set(this.audio, { source: this.source, connected: true });
  }

  showBlocked() {
    if (!this.audio || this.disposed || this.failed || this.doc.visibilityState === "hidden") return;
    // Permission can be lost between clips or after an audio-session interruption.
    // Set the state before pausing, so the native pause event cannot erase the hint.
    this.blocked = !this.soundOff;
    this.cancelAttempt();
    this.audio.pause();
    this.ui.blocked(this.blocked);
    this.ui.state(this.blocked ? "blocked" : "paused");
    this.armGestureListeners();
  }

  armGestureListeners() {
    if (!this.audio || this.disposed || this.failed || this.gesturesArmed) return;
    this.gesturesArmed = true;
    for (const event of GESTURES) {
      this.doc.addEventListener(event, this.handleGesture, { capture: true, passive: true });
    }
  }

  removeGestureListeners() {
    this.gesturesArmed = false;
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
    // Enter activates a focused button with a native click. That click belongs
    // to the gesture that already started playback, not a second pause request.
    const enterClick = this.unlockEvent.type === "keydown" &&
      this.unlockEvent.key === "Enter" && this.unlockControl &&
      event.currentTarget === this.unlockControl;
    const pairedClick = event.type === "click" &&
      (["pointerdown", "mousedown", "pointerup", "touchend"].includes(this.unlockEvent.type) || enterClick) &&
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
    if (!this.audio || this.disposed || this.failed || this.doc.visibilityState === "hidden") return Promise.resolve();
    const audio = this.audio;
    this.cancelAttempt();
    const token = this.attempt;
    const active = () => !this.disposed && !this.failed && this.audio === audio && token === this.attempt;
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
          if (active() && !this.soundOff && this.context.state !== "running") this.showBlocked();
        }, () => {
          resumePending = false;
          if (active() && !this.soundOff) this.showBlocked();
        });
      } catch { resumePending = false; if (!this.soundOff) this.showBlocked(); }
    }
    if (!active()) return Promise.resolve();

    const startedAt = this.audio.currentTime;
    let playSettled = false;
    const graphBlocked = () => !this.soundOff && this.context && this.context.state !== "running";
    const checkProgress = () => {
      if (this.checkTimer !== null) this.clearTimer(this.checkTimer);
      this.checkTimer = this.setTimer(() => {
        this.checkTimer = null;
        if (!active() || audio.ended) return;
        // A slow download is not an autoplay rejection. Only a suspended graph
        // can establish this failure before the play() promise has resolved.
        if (!playSettled && !graphBlocked()) return;
        if (audio.paused || audio.currentTime <= startedAt || graphBlocked()) this.showBlocked();
        else {
          this.audioUnlocked = true;
          if (!this.blocked) this.ui.state("playing");
        }
      }, 400);
    };
    // Bound a suspended graph even if play() also hangs; keep a grace period for
    // resume() to settle normally. Neither promise delays the gesture's play().
    try { if (graphBlocked()) checkProgress(); }
    catch (error) { this.fail(error); return Promise.resolve(); }
    let promise;
    try { promise = this.audio.play(); } catch (error) { promise = Promise.reject(error); }
    return Promise.resolve(promise).then(() => {
      if (!active()) {
        if (this.audio !== audio || this.disposed || this.failed) audio.pause();
        return;
      }
      playSettled = true;
      if (graphBlocked() && !resumePending) this.showBlocked();
      if (active()) checkProgress();
    }, error => {
      if (!active() || error?.name === "AbortError") return;
      if (error?.name === "NotAllowedError") {
        // Normal browser autoplay policy; deliberately not a console error.
        this.showBlocked();
      } else this.fail(error);
    }).catch(error => { if (active()) this.fail(error); });
  }

  pause() {
    this.cancelAttempt();
    this.audio?.pause();
    if (this.audio && !this.failed && !this.audio.ended) this.ui.state("paused");
  }

  togglePlayback(event) {
    if (!this.audio || this.disposed || this.failed) return;
    if (this.consumeUnlockActivation(event)) return;
    this.recordGesture();
    if (this.audio.paused || this.audio.ended) {
      if (this.audio.ended) this.audio.currentTime = 0;
      this.play();
    } else this.pause();
  }

  toggleSound() {
    if (this.disposed) return;
    const wasBlocked = this.blocked;
    this.recordGesture();
    this.soundOff = !this.soundOff;
    if (this.audio) this.audio.muted = this.soundOff;
    writeFlag(this.storage, KEYS.soundOff, this.soundOff);
    this.ui.sound(this.soundOff);
    if (this.audio && (!this.audio.paused || wasBlocked)) this.play();
  }

  suspendForPage() {
    if (!this.audio) return;
    // visibilitychange and pagehide often both fire; preserve the first snapshot.
    this.resumeWhenVisible ||= !this.audio.paused && !this.audio.ended && !this.failed;
    this.pause();
  }

  resumeForPage() {
    const shouldResume = this.audio && this.resumeWhenVisible && this.audioUnlocked && !this.failed;
    this.resumeWhenVisible = false;
    if (shouldResume) this.play();
  }

  fail(error) {
    if (!this.audio || this.failed || this.disposed) return;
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

  release(audio) {
    if (!audio) return;
    if (this.audio === audio) this.deactivate();
    this.bound.get(audio)?.();
    this.bound.delete(audio);
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    const record = this.sources.get(audio);
    if (record?.connected) {
      record.source.disconnect();
      record.connected = false;
    }
    // Keep only a weak record: a retained element must not be routed twice,
    // but released cards and their sources can otherwise be garbage-collected.
  }

  destroy() {
    if (this.disposed) return;
    this.disposed = true;
    this.deactivate();
    this.listeners.forEach(remove => remove());
    this.listeners = [];
    for (const audio of [...this.bound.keys()]) this.release(audio);
    this.gain?.disconnect();
    if (this.context && this.context.state !== "closed") {
      try { Promise.resolve(this.context.close()).catch(() => {}); } catch { /* Already closing. */ }
    }
  }
}
