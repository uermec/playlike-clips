// Procedural SVG posters: no DOM, network, canvas, images, random state or cache.
// The caller may cache posterFor(clip) by clip.id. All variation comes from its ID.
// The host sizes this 390 × 844 viewBox to the exposed area above the transcript,
// never the full card. Art is clipped to that viewport; the identity stays last.
export const IDENTITY_WIDTH = 334;
export const IDENTITY_HEIGHT = 80;

export const PALETTES = Object.freeze(Object.fromEntries(Object.entries({
  ent: { backgroundA: '#181824', backgroundB: '#232032', ink: '#F7F6FC', accent: '#FFF000', surface: '#11111A', onSurface: '#F7F6FC', gradientA: '#A34CFF', gradientB: '#8BFFC9' },
  tec: { backgroundA: '#151922', backgroundB: '#202536', ink: '#F7F6FC', accent: '#FFF000', surface: '#11111A', onSurface: '#F7F6FC', gradientA: '#6339FF', gradientB: '#36EAC6' },
  biz: { backgroundA: '#141C20', backgroundB: '#202B2D', ink: '#F7F6FC', accent: '#FFF000', surface: '#11111A', onSurface: '#F7F6FC', gradientA: '#8627ED', gradientB: '#A9FBCB' },
  prod: { backgroundA: '#1B1725', backgroundB: '#282032', ink: '#F7F6FC', accent: '#FFF000', surface: '#11111A', onSurface: '#F7F6FC', gradientA: '#BE54FF', gradientB: '#76C8FF' },
  cul: { backgroundA: '#211724', backgroundB: '#302036', ink: '#F7F6FC', accent: '#FFF000', surface: '#11111A', onSurface: '#F7F6FC', gradientA: '#E24ACB', gradientB: '#7B69FF' },
  sci: { backgroundA: '#151B23', backgroundB: '#202B34', ink: '#F7F6FC', accent: '#FFF000', surface: '#11111A', onSurface: '#F7F6FC', gradientA: '#6746F3', gradientB: '#61F5CB' },
  spo: { backgroundA: '#211720', backgroundB: '#30222D', ink: '#F7F6FC', accent: '#FFF000', surface: '#11111A', onSurface: '#F7F6FC', gradientA: '#D849FA', gradientB: '#B6FF69' },
  cry: { backgroundA: '#1B1626', backgroundB: '#29203D', ink: '#F7F6FC', accent: '#FFF000', surface: '#11111A', onSurface: '#F7F6FC', gradientA: '#9138FF', gradientB: '#24D6B3' },
  hea: { backgroundA: '#151E20', backgroundB: '#202E30', ink: '#F7F6FC', accent: '#FFF000', surface: '#11111A', onSurface: '#F7F6FC', gradientA: '#A478FF', gradientB: '#54ECC0' },
  spa: { backgroundA: '#141827', backgroundB: '#20263A', ink: '#F7F6FC', accent: '#FFF000', surface: '#11111A', onSurface: '#F7F6FC', gradientA: '#5650F7', gradientB: '#6AC2FF' },
}).map(([prefix, palette]) => [prefix, Object.freeze(palette)])));

// Each format has an independent composition recipe. Families share drawing
// code, while shape, density, stroke, corners and tilt preserve format identity.
const recipe = (family, motifCount, stroke, cornerRadius, rotationRange, motif) =>
  Object.freeze({ family, motifCount, stroke, cornerRadius, rotationRange, motif });
export const FORMATS = Object.freeze({
  short_form_hook: recipe('banded', 5, 2.2, 12, 8, 'waveform'),
  podcast_clip: recipe('rings', 5, 2.4, 16, 12, 'mic'),
  x_post_read: recipe('stripes', 5, 1.4, 0, 7, 'ticker'),
  linkedin_post_read: recipe('stripes', 6, 2, 4, 3, 'briefcase'),
  whatsapp_voice_note: recipe('blobs', 5, 2.2, 26, 14, 'handset'),
  group_chat_voice_notes: recipe('blobs', 6, 1.8, 30, 20, 'speech'),
  street_interview: recipe('arcfan', 5, 2.5, 8, 8, 'mic'),
  ai_chat: recipe('dotgrid', 5, 1.8, 12, 5, 'spark'),
  ai_podcast_hosts: recipe('rings', 6, 1.8, 20, 7, 'headphones'),
  livestream_reaction: recipe('radialburst', 5, 2.8, 18, 20, 'speech'),
  discord_call: recipe('rings', 7, 2.2, 12, 18, 'speech'),
  newsletter_audio: recipe('banded', 6, 1.8, 4, 12, 'ticker'),
  phone_notification: recipe('banded', 7, 2.4, 20, 5, 'phone'),
  comment_section_read: recipe('dotgrid', 6, 2, 8, 4, 'speech'),
  product_keynote: recipe('stripes', 7, 2.4, 10, 8, 'podium'),
  earnings_call: recipe('banded', 8, 1.6, 0, 3, 'ticket'),
  sports_hot_take: recipe('radialburst', 6, 3, 0, 12, 'stadium'),
  youtube_explainer: recipe('dotgrid', 7, 2.4, 16, 7, 'play'),
  ai_voice_meme: recipe('radialburst', 7, 2, 12, 28, 'spark'),
  uber_ride_conversation: recipe('blobs', 7, 2.5, 18, 9, 'handset'),
  unhinged_voicemail: recipe('typeblock', 5, 2.6, 24, 10, 'handset'),
  late_night_advice_show: recipe('arcfan', 6, 1.8, 18, 14, 'headphones'),
  true_crime_dossier: recipe('typeblock', 6, 1.7, 2, 5, 'book'),
  micro_horror_broadcast: recipe('typeblock', 7, 3, 0, 14, 'eye'),
  audiobook_cliffhanger: recipe('typeblock', 8, 1.8, 8, 3, 'book'),
  overheard_next_table: recipe('blobs', 8, 1.6, 34, 16, 'speech'),
  standup_crowd_work: recipe('radialburst', 8, 2.6, 8, 18, 'mic'),
  tech_support_call: recipe('stripes', 8, 2.7, 18, 13, 'headphones'),
  walkie_back_of_house: recipe('banded', 9, 2.8, 6, 10, 'handset'),
  pilot_pa_announcement: recipe('arcfan', 7, 2.1, 3, 9, 'plane'),
  kid_explaining: recipe('arcfan', 8, 2.8, 24, 18, 'spark'),
  producer_beat_breakdown: recipe('radialburst', 9, 2.2, 16, 9, 'vinyl'),
  isolated_studio_vocal: recipe('rings', 8, 1.5, 24, 5, 'mic'),
  guessing_game: recipe('dotgrid', 8, 2.2, 20, 9, 'eye'),
  asmr_foley: recipe('dotgrid', 9, 1.5, 25, 3, 'waveform'),
  breathwork_reset: recipe('rings', 9, 1.6, 30, 4, 'orbit'),
  micro_recipe: recipe('blobs', 9, 2.8, 22, 7, 'utensils'),
  language_tip: recipe('stripes', 9, 1.8, 3, 5, 'book'),
  vintage_archival_broadcast: recipe('typeblock', 9, 1.6, 12, 8, 'cassette'),
  horoscope_tarot: recipe('arcfan', 9, 1.5, 30, 7, 'orbit'),
});

// Forty original outline glyphs on a 24 × 24 grid. Each is a single SVG path
// element with a shared stroke treatment, rather than a font or icon library.
export const GLYPHS = Object.freeze({
  short_form_hook: 'M5 4h8a5 5 0 0 1 5 5v7a4 4 0 0 1-8 0v-3m0 0-3 3m3-3 3 3M3 8h3M3 12h2',
  podcast_clip: 'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0V5Zm-3 6v1a6 6 0 0 0 12 0v-1m-6 7v4m-4 0h8M10 6h4M10 9h4',
  x_post_read: 'M4 3h16v15H9l-5 3V3Zm4 4 8 7m0-7-8 7M8 16h8',
  linkedin_post_read: 'M8 5V3h8v2M3 6h18v14H3V6Zm0 5h18m-11-1v3h4v-3M6 16h5m3 0h4',
  whatsapp_voice_note: 'M21 11a9 9 0 0 1-13 8l-5 2 1-5a9 9 0 1 1 17-5ZM10 7a2 2 0 0 1 4 0v5a2 2 0 0 1-4 0V7Zm-2 4a4 4 0 0 0 8 0m-4 4v2',
  group_chat_voice_notes: 'M2 3h14v10H8l-4 3v-3H2V3Zm6 5h3m-3 3h5m5-4h4v12h-3v3l-5-3H9v-3m4-5h6m-6 4h4',
  street_interview: 'm3 21 8-8m-4 4 3 3M10 5l2-2a5 5 0 0 1 7 7l-2 2-7-7Zm-1 1-2 2 7 7 2-2M16 3l5 5',
  ai_chat: 'M3 4h15v12h-8l-5 4v-4H3V4Zm4 4h5m-5 4h3m7-5 1-3 1 3 3 1-3 1-1 3-1-3-3-1 3-1Z',
  ai_podcast_hosts: 'M3 7a3 3 0 1 1 6 0 3 3 0 0 1-6 0Zm12 0a3 3 0 1 1 6 0 3 3 0 0 1-6 0ZM2 17v-2a4 4 0 0 1 8 0v2m4 0v-2a4 4 0 0 1 8 0v2M6 19v3m12-3v3M4 19h4m8 0h4',
  livestream_reaction: 'M2 5h16v13H2V5Zm16 4 4-3v11l-4-3M5 9h2m-2 4h5m3-5 2 3-2 3M4 21h12',
  discord_call: 'M4 13V9a8 8 0 0 1 16 0v4M4 10H2v8h5v-8H4Zm16 0h2v8h-5v-8h3ZM9 15h.1m5.8 0h.1M9 19c2 2 4 2 6 0',
  newsletter_audio: 'M4 9V2h16v15M4 5h12M8 9h8M2 8l10 8L22 8v13H2V8Zm1 12 6-6m12 6-6-6',
  phone_notification: 'M8 2H4v20h12V12M7 5h5M8 19h4M17 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2v3l2 1',
  comment_section_read: 'M2 3h16v7H8l-4 3v-3H2V3Zm4 3h8m7 2h1v10h-3v3l-4-3H9v-5m4 1h5',
  product_keynote: 'M9 5a3 3 0 1 1 6 0 3 3 0 0 1-6 0ZM6 12l6-3 6 3M4 13h16l-3 9H7l-3-9Zm4 4h8M3 2v7m18-7v7',
  earnings_call: 'M3 13V7h4v6m3 0V3h4v10m3 0V5h4v8M2 18c3-4 17-4 20 0l-2 4-4-2v-2H8v2l-4 2-2-4Z',
  sports_hot_take: 'M2 8c0-7 20-7 20 0v8c0 7-20 7-20 0V8Zm0 0c0 7 20 7 20 0M7 8h10v8H7V8Zm5 0v8M4 4l2 3m12-3-2 3',
  youtube_explainer: 'M3 4h18v14H3V4Zm6 3 7 4-7 4V7ZM8 22h8m-4-4v4',
  ai_voice_meme: 'M3 6h14v12H8l-4 3v-3H3V6Zm3 4h1m5 0h1m-7 4c2 2 5 2 7 0M18 2l1 2 3 1-3 1-1 2-1-2-2-1 2-1 1-2Z',
  uber_ride_conversation: 'M3 13l2-5h14l2 5v7H3v-7Zm0 0h18M6 16h2m8 0h2M5 20v2m14-2v2M8 2h8v3h-3l-3 2V5H8V2Z',
  unhinged_voicemail: 'M3 14a4 4 0 1 1 8 0 4 4 0 0 1-8 0Zm10 0a4 4 0 1 1 8 0 4 4 0 0 1-8 0ZM7 18h10M4 4c4-3 12-3 16 0m-13 2c2-2 8-2 10 0',
  late_night_advice_show: 'M13 2a7 7 0 0 0 9 9A9 9 0 0 1 13 2ZM3 12l4-1 2 4-2 2 3 3 2-2 4 2-1 3c-6 0-12-6-12-11Z',
  true_crime_dossier: 'M2 5h8l2 3h10v13H2V5Zm4 4V2h13v4M7 12a4 4 0 1 1 0 8 4 4 0 0 1 0-8Zm3 7 4 3M15 12h4m-4 4h3',
  micro_horror_broadcast: 'M3 8h18v13H3V8Zm3-6 6 6 6-6M6 14c3-5 9-5 12 0-3 5-9 5-12 0Zm6-2v4M6 19h12',
  audiobook_cliffhanger: 'M12 5C8 2 4 2 2 3v17c3-1 7-1 10 2m0-17c4-3 8-3 10-2v17c-3-1-7-1-10 2V5Zm4-2v8l2-2 2 2V3M5 8h4m-4 4h4',
  overheard_next_table: 'M4 11h12v8a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-8Zm12 1h3a3 3 0 0 1 0 6h-3M6 7c-3-3 3-3 0-6m5 6c-3-3 3-3 0-6M2 22h18m0-17 2 2-2 2',
  standup_crowd_work: 'M9 5a3 3 0 1 1 6 0v4a3 3 0 1 1-6 0V5Zm-3 4a6 6 0 0 0 12 0m-6 6v7m-4 0h8M3 18l2 2m16-2-2 2M10 5h4',
  tech_support_call: 'M3 13V9a9 9 0 0 1 18 0v4M3 11H1v7h5v-7H3Zm18 0h2v7h-5v-7h3M19 18v4h-6m-4-8 5-5m-3-4 2 3 3-2c1 3-2 6-5 5l-4 4-3-3 4-4c-1-1-1-3 0-4',
  walkie_back_of_house: 'M6 7h12v15H6V7Zm2 0V2m7 5V4h3M9 11h6m-6 3h6m-6 4h2m3 0h1M3 3v4m18-4v4',
  pilot_pa_announcement: 'M12 2v6l8 5v3l-8-3v6l3 2v1l-3-1-3 1v-1l3-2v-6-3L4 16v-3l8-5M2 4l2 2M22 4l-2 2',
  kid_explaining: 'M6 11a6 6 0 1 1 12 0v3a6 6 0 0 1-12 0v-3Zm3 1h.1m5.8 0h.1M9 16c2 2 4 2 6 0M10 4l2-2 2 2m5 0h3v6h-3l-2 2',
  producer_beat_breakdown: 'M3 3h18v18H3V3Zm4 3v3m0 4v5m5-12v7m0 4v1m5-12v1m0 4v7M5 9h4v4H5V9Zm5 4h4v4h-4v-4Zm5-6h4v4h-4V7Z',
  isolated_studio_vocal: 'M9 4a3 3 0 0 1 6 0v8a3 3 0 0 1-6 0V4Zm-3 7v1a6 6 0 0 0 12 0v-1m-6 7v4M2 6v8m20-8v8M10 5h4m-4 3h4',
  guessing_game: 'M2 8V2h6m8 0h6v6m0 8v6h-6m-8 0H2v-6M8 8a4 4 0 1 1 7 3c-2 1-3 2-3 4m0 3h.1',
  asmr_foley: 'M5 20C4 13 9 3 20 2c-1 10-7 16-15 18Zm0 0L18 5M9 13l5 1m-2-6 1 3M2 13v4m20-7v5',
  breathwork_reset: 'M12 2v8m0-3L8 9m4-2 4 2M8 7C4 8 2 15 3 20c3 2 6 0 6-4V9m7-2c4 1 6 8 5 13-3 2-6 0-6-4V9M6 12v5m12-5v5',
  micro_recipe: 'M3 12h14v4a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6v-4Zm14 2h5v3h-5M5 8c-2-2 2-3 0-5m5 5c-2-2 2-3 0-5m6 4V2m-2 0v3h4V2',
  language_tip: 'M2 3h20v15h-8l-4 4v-4H2V3Zm4 11 3-7 3 7m-5-2h4m4-4h5m-3-2v2m-2 1c0 3 3 5 5 5m-1-6c0 3-2 5-4 6',
  vintage_archival_broadcast: 'M3 7h18v14H3V7Zm3 0L18 2M6 10h8v8H6v-8Zm2 0v8m3-8v8m6-7h2m-2 4h2M5 23v-2m14 2v-2',
  horoscope_tarot: 'M6 2h14v20H6V2Zm8 5a5 5 0 1 0 4 8 6 6 0 0 1-4-8ZM3 5H2v17h15M15 5l1-2 1 2 2 1-2 1-1 2-1-2-2-1 2-1Z',
});

export function fnv1a(value) {
  let hash = 0x811c9dc5;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}
const xml = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[character]));
const num = value => Number(value.toFixed(2));
function unit(seed, channel) {
  let value = (seed + Math.imul(channel, 0x9e3779b9)) >>> 0;
  value = Math.imul(value ^ value >>> 16, 0x7feb352d);
  value = Math.imul(value ^ value >>> 15, 0x846ca68b);
  return ((value ^ value >>> 16) >>> 0) / 4294967296;
}
function details(clip) {
  const match = /^(ent|tec|biz|prod|cul|sci|spo|cry|hea|spa)_(\d{3})_([a-z_]+)$/.exec(clip?.id ?? '');
  if (!match || !Object.hasOwn(FORMATS, match[3]) || Number(match[2]) < 1 || Number(match[2]) > 100) {
    throw new TypeError('Poster requires a supported clip ID');
  }
  return { prefix: match[1], number: match[2], format: match[3] };
}
export function paletteFor(clip) { return PALETTES[details(clip).prefix]; }

// Motion hooks wrap the seeded placement transforms. CSS may animate the outer
// groups without replacing the composition's geometry or doing per-frame JS.
const point = (x, y, radius, angle) => [num(x + Math.cos(angle) * radius), num(y + Math.sin(angle) * radius)].join(' ');
function orb(x, y, radius, id, reverse = false, angle = 0) {
  return `<g class="poster-orb" data-orb-cx="${num(x)}" data-orb-cy="${num(y)}" data-orb-radius="${num(radius)}"><g transform="translate(${num(x)} ${num(y)})"><g class="poster-orb-body"><circle r="${num(radius)}" fill="url(#${id}-${reverse ? 'reverse' : 'flow'})"/><circle r="${num(radius)}" fill="url(#${id}-sheen)"/></g></g></g>`;
}
function kinetic(word, x, y, size, angle, ink, opacity = .82, outline = false) {
  return `<g class="poster-kinetic-type"><g class="poster-type-body"><g transform="rotate(${num(angle)} 195 422)"><text x="${num(x)}" y="${num(y)}" font-size="${num(size)}" font-weight="800" letter-spacing="${num(-size * .025)}" fill="${outline ? 'none' : ink}"${outline ? ` stroke="${ink}" stroke-width="1.8"` : ''} opacity="${opacity}">${xml(word)}</text></g></g></g>`;
}
function composition(info, palette, config, variation, seed, id) {
  const { backgroundA: base, ink, accent } = palette;
  const { count, rotation, offsetX, offsetY, scale } = variation;
  const { stroke, cornerRadius: corner } = config;
  const flow = `url(#${id}-flow)`, reverse = `url(#${id}-reverse)`;
  let art = '';
  if (config.family === 'banded') {
    art += kinetic('LISTEN', -34 + offsetX, 540 + offsetY, 236 * scale, -5 + rotation * .2, ink);
    for (let index = 0; index < count; index += 1) {
      const y = -110 + index * 1020 / count + offsetY;
      art += `<path d="M-140 ${num(y + 105)}C30 ${num(y - 48)} 240 ${num(y + 118)} 535 ${num(y - 15)}" fill="none" stroke="${index % 2 ? reverse : flow}" stroke-width="${num(48 + stroke * 10)}" stroke-linecap="round" opacity="${index % 3 === 0 ? '.95' : '.68'}"/>`;
    }
    art += orb(290 + offsetX, 465 + offsetY, 156 * scale, id, false, rotation);
    art += `<rect x="25" y="${num(665 + offsetY)}" width="74" height="9" fill="${accent}"/>`;
  } else if (config.family === 'radialburst') {
    const x = 195 + offsetX, y = 470 + offsetY, rays = count * 2;
    art += kinetic('LIVE', -28, 680 + offsetY, 275 * scale, rotation * .25, ink, .76);
    for (let index = 0; index < rays; index += 1) {
      const angle = index / rays * Math.PI * 2 + rotation * Math.PI / 180;
      const width = Math.PI * 2 / rays * .48;
      art += `<path d="M${point(x, y, 70, angle)}L${point(x, y, 610, angle - width / 2)}L${point(x, y, 610, angle + width / 2)}Z" fill="${index % 2 ? reverse : flow}" opacity="${index % 3 === 0 ? '.88' : '.55'}"/>`;
    }
    art += orb(x, y, (140 + corner) * scale, id, false, rotation);
    art += `<circle cx="${num(x)}" cy="${num(y)}" r="${num(176 * scale)}" fill="none" stroke="${accent}" stroke-width="3" stroke-dasharray="44 1100" transform="rotate(${num(rotation - 35)} ${num(x)} ${num(y)})"/>`;
  } else if (config.family === 'rings') {
    const x = 100 + offsetX, y = 450 + offsetY;
    art += kinetic('VOICES', -36 + offsetX, 655 + offsetY, 230 * scale, -7 + rotation * .3, ink, .87);
    for (let index = count; index > 0; index -= 1) {
      const radius = (110 + index * 51) * scale;
      art += `<circle cx="${num(x)}" cy="${num(y)}" r="${num(radius)}" fill="none" stroke="${index % 2 ? flow : reverse}" stroke-width="${num(9 + stroke * 4)}" opacity="${num(.4 + index / count * .5)}"/>`;
    }
    art += orb(x, y, (126 + corner * .6) * scale, id, true, rotation);
    art += `<circle cx="${num(x + 166)}" cy="${num(y + 82)}" r="9" fill="${accent}"/>`;
  } else if (config.family === 'stripes') {
    art += kinetic('PLAY', -28 + offsetX, 550 + offsetY, 294 * scale, rotation * .2, ink, .9);
    const width = 560 / count;
    art += `<g transform="rotate(${num(-17 + rotation * .5)} 195 460)">`;
    for (let index = 0; index < count; index += 1) {
      const x = -80 + index * width + offsetX;
      const y = 225 + (index % 3) * 78 + offsetY;
      art += `<rect x="${num(x)}" y="${num(y)}" width="${num(width - 13)}" height="${num(470 + corner * 5)}" rx="${num((width - 13) / 2)}" fill="${index % 2 ? reverse : flow}" opacity="${index % 3 === 0 ? '.94' : '.76'}"/>`;
    }
    art += '</g>';
    art += orb(320 + offsetX, 315 + offsetY, 72 * scale, id, true, rotation);
    art += `<path d="M24 690h68" stroke="${accent}" stroke-width="8"/>`;
  } else if (config.family === 'blobs') {
    art += kinetic('VOICES', -42 + offsetX, 490 + offsetY, 237 * scale, -4 + rotation * .3, ink, .85);
    art += orb(260 + offsetX, 440 + offsetY, (188 + corner) * scale, id, false, rotation);
    art += orb(16 + offsetX, 690 + offsetY, 123 * scale, id, true, rotation * -.6);
    art += orb(-72 + offsetX, 255 + offsetY, 106 * scale, id, true, rotation * .5);
    for (let index = 3; index < count; index += 1) {
      const x = index % 2 ? 350 + unit(seed, 50 + index) * 90 : -40 + unit(seed, 70 + index) * 100;
      const y = 240 + unit(seed, 90 + index) * 530;
      art += orb(x, y, 23 + unit(seed, 110 + index) * 35, id, index % 2 === 0, rotation);
    }
    art += `<circle cx="88" cy="${num(590 + offsetY)}" r="10" fill="${accent}"/>`;
  } else if (config.family === 'dotgrid') {
    art += kinetic('PLAYLIKE', -32, 725 + offsetY, 216 * scale, rotation * .25, ink, .78, true);
    for (let index = 0; index < count; index += 1) {
      const x = 34 + index % 3 * 149 + offsetX;
      const y = 278 + Math.floor(index / 3) * 185 + offsetY;
      const radius = (49 + index % 2 * 14 + corner * .25) * scale;
      art += orb(x, y, radius, id, index % 2 === 0, rotation + index * 11);
    }
    art += `<rect x="${num(169 + offsetX)}" y="${num(402 + offsetY)}" width="31" height="31" fill="${accent}" transform="rotate(${num(12 + rotation)} ${num(185 + offsetX)} ${num(418 + offsetY)})"/>`;
  } else if (config.family === 'arcfan') {
    const x = 22 + offsetX * .5, y = 620 + offsetY * .35;
    const start = (-116 + rotation * .5) * Math.PI / 180, step = Math.PI * 2 / 3 / count;
    art += kinetic('OPEN', -24 + offsetX, 500 + offsetY, 264 * scale, -6 + rotation * .2, ink, .8);
    art += '<g class="poster-fan" data-sweep="120">';
    for (let index = 0; index < count; index += 1) {
      const from = start + index * step, to = from + step * .93;
      const radius = (455 + index % 2 * 38 + corner) * scale;
      art += `<path d="M${point(x, y, 22, from)}L${point(x, y, radius, from)}A${num(radius)} ${num(radius)} 0 0 1 ${point(x, y, radius, to)}L${point(x, y, 22, to)}Z" fill="${index % 2 ? reverse : flow}" opacity="${index % 3 === 0 ? '.95' : '.72'}"/>`;
    }
    art += `<circle cx="${num(x)}" cy="${num(y)}" r="12" fill="${accent}"/></g>`;
    art += orb(337 + offsetX, 235 + offsetY, 83 * scale, id, true, rotation);
  } else if (config.family === 'typeblock') {
    const word = info.format.split('_')[0].toUpperCase();
    const size = word.length > 7 ? 234 : 282;
    const y = 535 + offsetY;
    art += '<g class="poster-type-block">';
    art += kinetic(word, -26 + offsetX, y, size * scale, -5 + rotation * .35, ink, .95);
    art += `<path d="M-20 ${num(y + 34)}H425" stroke="${accent}" stroke-width="7"/>`;
    art += orb(315 + offsetX, 395 + offsetY, (145 + corner) * scale, id, false, rotation);
    art += '</g>';
    const firstRow = 615 + offsetY, spacing = 42, rowHeight = 19;
    art += `<g class="poster-type-rows" data-start-y="${num(firstRow)}" data-row-step="${spacing}" data-row-height="${rowHeight}">`;
    for (let index = 0; index < count; index += 1) {
      art += `<g class="poster-type-row" data-row-index="${index}"><rect x="${num((index % 2 ? -24 : 36) + offsetX)}" y="${num(firstRow + index * spacing)}" width="410" height="${rowHeight}" rx="${Math.min(9, corner / 2)}" fill="${index % 2 ? reverse : flow}" opacity=".75"/></g>`;
    }
    art += '</g>';
  }
  return art;
}
export function posterFor(clip) {
  const info = details(clip), palette = PALETTES[info.prefix], config = FORMATS[info.format];
  const seed = fnv1a(clip.id);
  const variation = {
    count: 5 + (Math.floor(unit(seed, 1) * 5) + config.motifCount - 5) % 5,
    rotation: (unit(seed, 2) * 2 - 1) * config.rotationRange,
    offsetX: (unit(seed, 3) * 2 - 1) * 32,
    offsetY: (unit(seed, 4) * 2 - 1) * 44,
    scale: .9 + unit(seed, 5) * .2,
  };
  const id = `pl-${clip.id}-${seed.toString(16)}`;
  const label = typeof clip.formatLabel === 'string' && clip.formatLabel.trim()
    ? clip.formatLabel : info.format.replaceAll('_', ' ');
  return `<svg xmlns="http://www.w3.org/2000/svg" class="poster" viewBox="0 0 390 844" preserveAspectRatio="none" role="presentation" aria-hidden="true" focusable="false" data-poster-id="${clip.id}" data-family="${config.family}" data-motif-count="${variation.count}" font-family="'Playlike Condensed', 'Arial Narrow', sans-serif">
<defs>
<linearGradient id="${id}-base" x1="0" y1="0" x2="0" y2="844" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${palette.backgroundA}"/><stop offset=".45" stop-color="${palette.backgroundA}"/><stop offset="1" stop-color="${palette.backgroundB}"/></linearGradient>
<linearGradient id="${id}-flow" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${palette.gradientA}"/><stop offset=".37" stop-color="${palette.gradientA}"/><stop offset="1" stop-color="${palette.gradientB}"/></linearGradient>
<linearGradient id="${id}-reverse" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${palette.gradientB}"/><stop offset="1" stop-color="${palette.gradientA}"/></linearGradient>
<radialGradient id="${id}-sheen" cx=".24" cy=".18" r=".82"><stop offset="0" stop-color="white" stop-opacity=".17"/><stop offset=".68" stop-color="white" stop-opacity="0"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient>
<linearGradient id="${id}-quiet" x1="0" y1="160" x2="0" y2="335" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="white" stop-opacity=".12"/><stop offset=".35" stop-color="white" stop-opacity=".12"/><stop offset="1" stop-color="white"/></linearGradient>
<mask id="${id}-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="390" height="844"><rect width="390" height="844" fill="url(#${id}-quiet)"/></mask>
<clipPath id="${id}-bounds" clipPathUnits="userSpaceOnUse"><rect width="390" height="844"/></clipPath>
</defs>
<rect class="poster-base" width="390" height="844" fill="url(#${id}-base)"/>
<g class="poster-art" clip-path="url(#${id}-bounds)"><g class="poster-pattern" mask="url(#${id}-mask)">${composition(info, palette, config, variation, seed, id)}</g></g>
<g class="poster-identity" transform="translate(28 300)">
<rect x=".5" y=".5" width="333" height="79" rx="4" fill="${palette.backgroundA}" stroke="${palette.ink}" stroke-opacity=".14"/>
<g class="poster-glyph" transform="translate(10 12) scale(2.333333)" fill="none" stroke="${palette.accent}" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${GLYPHS[info.format]}"/></g>
<text class="poster-number" x="76" y="61" fill="${palette.ink}" font-size="56" font-weight="700" letter-spacing="-1" font-variant-numeric="tabular-nums">${info.number}</text>
<text class="poster-format" font-family="ui-sans-serif, system-ui, sans-serif" x="175" y="45" fill="${palette.ink}" font-size="13" font-weight="500" letter-spacing=".55">${xml(label.toUpperCase())}</text>
</g>
</svg>`;
}
