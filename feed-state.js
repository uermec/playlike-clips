// Pure feed helpers. Storage is injected so denied access or full storage never
// prevents playback; callers can keep the returned state for the current visit.
const QUEUE_KEY = 'playlike.queue';
const QUEUE_VERSION = 1;

function readStored(storage, key) {
  try {
    return JSON.parse(storage?.getItem(key) ?? 'null');
  } catch {
    return null;
  }
}

function writeStored(storage, key, value) {
  try {
    if (!storage || typeof storage.setItem !== 'function') return false;
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/** Fisher–Yates returns a permutation without changing the caller's array. */
export function shuffled(ids, random = Math.random) {
  const order = [...ids];
  for (let index = order.length - 1; index > 0; index -= 1) {
    const roll = random();
    if (!(roll >= 0 && roll < 1)) throw new RangeError('Random value must be in [0, 1)');
    const other = Math.floor(roll * (index + 1));
    [order[index], order[other]] = [order[other], order[index]];
  }
  return order;
}

export function saveQueue(storage, queue) {
  return writeStored(storage, QUEUE_KEY, {
    version: QUEUE_VERSION,
    order: queue.order,
    position: queue.position,
  });
}

/** Call only for an explicit new cycle, never on an ordinary reload. */
export function newQueue(storage, ids) {
  const queue = { order: shuffled(ids), position: 0 };
  saveQueue(storage, queue);
  return queue;
}

/** A stored position equal to ids.length resumes the completed-cycle end card. */
export function loadQueue(storage, ids) {
  const stored = readStored(storage, QUEUE_KEY);
  const allowed = new Set(ids);
  const valid = stored?.version === QUEUE_VERSION
    && Array.isArray(stored.order)
    && stored.order.length === ids.length
    && new Set(stored.order).size === ids.length
    && stored.order.every((id) => allowed.has(id))
    && Number.isInteger(stored.position)
    && stored.position >= 0
    && stored.position <= ids.length;
  return valid ? { order: [...stored.order], position: stored.position } : newQueue(storage, ids);
}

/**
 * length is the audio clip count. The end card occupies position length.
 * start/end are inclusive mounted positions; before/after are spacer counts.
 */
export function windowFor(position, length) {
  if (!Number.isInteger(length) || length < 0 || !Number.isInteger(position)
      || position < 0 || position > length) {
    throw new RangeError('Window requires a position in 0..length');
  }
  const start = Math.max(0, position - 1);
  const end = Math.min(length, position + 1);
  return { start, end, before: start, after: length - end };
}

/**
 * The reveal is proportional to character count, it is not a caption track,
 * and it will drift from the voice whenever a sentence is spoken faster or
 * slower than its share of characters. duration must come from real audio
 * metadata; unknown/invalid duration produces no invented timing windows.
 */
export function transcriptWindows(lines, duration) {
  if (!Array.isArray(lines) || !Number.isFinite(duration) || duration <= 0) return [];
  const total = lines.reduce((sum, line) => sum + line.length, 0);
  if (total === 0) return [];
  let characters = 0;
  return lines.map((line, index) => {
    const start = (characters / total) * duration;
    characters += line.length;
    const end = index === lines.length - 1 ? duration : (characters / total) * duration;
    return { start, end };
  });
}

/** Count all lines whose window has begun; at time zero the first line appears. */
export function revealCount(windows, time) {
  if (!Number.isFinite(time) || time < 0) return 0;
  let lower = 0;
  let upper = windows.length;
  while (lower < upper) {
    const middle = Math.floor((lower + upper) / 2);
    if (windows[middle].start <= time) lower = middle + 1;
    else upper = middle;
  }
  return lower;
}

export function readFlags(storage, key, allowedIds) {
  const stored = readStored(storage, key);
  if (!Array.isArray(stored)) return new Set();
  const allowed = new Set(allowedIds);
  return new Set(stored.filter((id) => typeof id === 'string' && allowed.has(id)));
}

export function writeFlags(storage, key, flags) {
  return writeStored(storage, key, [...new Set(flags)]);
}
