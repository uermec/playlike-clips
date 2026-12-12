// Procedural SVG posters: no DOM, network, canvas, images, random state or cache.
// The caller may cache posterFor(clip) by clip.id. All variation comes from its ID.
// The host sizes this 390 × 844 viewBox to the exposed area above the transcript,
// never the full card. Art is clipped to that viewport; the identity stays last.
export const IDENTITY_WIDTH = 334;
export const IDENTITY_HEIGHT = 80;

export const PALETTES = Object.freeze(Object.fromEntries(Object.entries({
  ent: { backgroundA: '#F2E8C9', backgroundB: '#DBB467', ink: '#2C271B', accent: '#7D431E', surface: '#2C271B', onSurface: '#F4F5E9' },
  tec: { backgroundA: '#172B36', backgroundB: '#3A6573', ink: '#EFF7F3', accent: '#AEE2CD', surface: '#0E1D25', onSurface: '#F2F7F3' },
  biz: { backgroundA: '#E0E7D8', backgroundB: '#A4BD9A', ink: '#22342A', accent: '#3D624A', surface: '#22342A', onSurface: '#F4F5E9' },
  prod: { backgroundA: '#E9E2F1', backgroundB: '#B9A5D2', ink: '#332642', accent: '#755094', surface: '#332642', onSurface: '#F4F5E9' },
  cul: { backgroundA: '#F4E0D8', backgroundB: '#D6A28F', ink: '#47271F', accent: '#91412E', surface: '#47271F', onSurface: '#F4F5E9' },
  sci: { backgroundA: '#E8EDD3', backgroundB: '#C2CE7D', ink: '#30391C', accent: '#596923', surface: '#30391C', onSurface: '#F4F5E9' },
  spo: { backgroundA: '#F6E1C2', backgroundB: '#E9AA65', ink: '#40291B', accent: '#93451D', surface: '#40291B', onSurface: '#F4F5E9' },
  cry: { backgroundA: '#291D3B', backgroundB: '#654C85', ink: '#F7EFFB', accent: '#D8B4F1', surface: '#1B1427', onSurface: '#F7EFFB' },
  hea: { backgroundA: '#DEEBE6', backgroundB: '#9AC8B9', ink: '#1C3932', accent: '#286C5C', surface: '#1C3932', onSurface: '#F4F5E9' },
  spa: { backgroundA: '#101F38', backgroundB: '#335077', ink: '#F0F0E6', accent: '#D9C68E', surface: '#0A1527', onSurface: '#F3F3E9' },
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

// Bold reusable motifs operate on a 100-unit grid. These are composition shapes;
// the smaller, format-specific 24-unit glyph remains on the identity plate.
function motif(shape, x, y, size, angle, color, fill, stroke, radius = 12) {
  const shapes = {
    mic: `<rect x="34" y="7" width="32" height="54" rx="16"/><path d="M22 48v5a28 28 0 0 0 56 0v-5M50 81v15M32 96h36M40 21h20M40 33h20"/>`,
    waveform: '<path d="M10 43v14M23 25v50M36 13v74M49 33v34M62 6v88M75 21v58M88 39v22"/>',
    speech: `<path d="M8 13H92V72H48L25 94V72H8Z"/><path d="M25 34h50M25 49h32"/>`,
    ticker: `<rect x="4" y="18" width="92" height="64" rx="${radius}"/><path d="M15 33h24M49 33h33M15 48h67M15 63h42"/>`,
    ticket: '<path d="M8 17h84v20a13 13 0 0 0 0 26v20H8V63a13 13 0 0 0 0-26V17Z"/><path d="M64 18v10m0 10v10m0 10v10m0 10v5M24 36h24M24 50h18M24 64h24"/>',
    cassette: `<rect x="4" y="17" width="92" height="66" rx="${radius}"/><circle cx="29" cy="44" r="13"/><circle cx="71" cy="44" r="13"/><path d="M29 57h42M30 69h40l9 14H21l9-14Z"/>`,
    handset: '<path d="M18 8 38 28 25 42c8 16 16 24 32 32l15-13 20 20-13 13C43 87 13 57 6 21L18 8Z"/>',
    headphones: '<path d="M15 52V39a35 35 0 0 1 70 0v13M5 48h22v38H5V48Zm68 0h22v38H73V48ZM85 86v10H62"/>',
    phone: `<rect x="24" y="3" width="52" height="94" rx="${radius}"/><path d="M39 13h22M43 85h14"/>`,
    podium: '<path d="M11 41h78L76 96H24L11 41ZM36 7a14 14 0 1 1 28 0 14 14 0 0 1-28 0ZM24 34l26-13 26 13M32 56h36"/>',
    stadium: '<path d="M5 32c0-34 90-34 90 0v39c0 34-90 34-90 0V32Zm0 0c0 34 90 34 90 0M28 35h44v37H28V35Zm22 0v37"/>',
    spark: '<path d="m50 3 11 33 36 14-36 13L50 97 37 63 3 50l34-14L50 3Z"/>',
    vinyl: '<circle cx="50" cy="50" r="45"/><circle cx="50" cy="50" r="17"/><circle cx="50" cy="50" r="4"/><path d="M17 45a34 34 0 0 1 28-28m10 66a34 34 0 0 0 28-28"/>',
    book: '<path d="M50 16C30 3 13 5 4 9v77c15-5 30-3 46 10V16Zm0 0C70 3 87 5 96 9v77c-15-5-30-3-46 10M15 25l22 4m-22 13 22 4m26-17 22-4m-22 21 22-4"/>',
    eye: '<path d="M3 50c24-41 70-41 94 0-24 41-70 41-94 0Z"/><circle cx="50" cy="50" r="19"/><path d="M50 37v26"/>',
    play: `<rect x="5" y="18" width="90" height="64" rx="${radius}"/><path d="m39 32 31 18-31 18V32Z"/>`,
    plane: '<path d="M50 4v29l39 22v15L50 56v28l15 10v4l-15-5-15 5v-4l15-10V56L11 70V55l39-22"/>',
    orbit: '<circle cx="50" cy="50" r="26"/><ellipse cx="50" cy="50" rx="48" ry="14" transform="rotate(-28 50 50)"/><path d="M78 11v12m-6-6h12"/>',
    utensils: '<path d="M17 4v29h25V4M29 4v89M69 4c-20 21-17 43 0 43s20-22 0-43Zm0 43v46"/>',
    briefcase: `<rect x="5" y="24" width="90" height="65" rx="${radius}"/><path d="M32 24V9h36v15M5 48h90M40 45v15h20V45"/>`,
  };
  return `<g transform="translate(${num(x)} ${num(y)}) rotate(${num(angle)} ${num(size / 2)} ${num(size / 2)}) scale(${num(size / 100)})" fill="${fill}" stroke="${color}" stroke-width="${num(stroke * 2)}" stroke-linecap="round" stroke-linejoin="round">${shapes[shape]}</g>`;
}
const point = (x, y, radius, angle) => [num(x + Math.cos(angle) * radius), num(y + Math.sin(angle) * radius)].join(' ');
function composition(info, palette, config, variation, seed) {
  const { backgroundA: paper, backgroundB: tint, ink, accent } = palette;
  const { count, rotation, offsetX, offsetY, scale } = variation;
  const { stroke, cornerRadius: corner, motif: shape } = config;
  const colors = [accent, tint, ink];
  let art = '';
  if (config.family === 'banded') {
    const spacing = 1000 / count;
    for (let index = 0; index < count; index += 1) {
      const y = -85 + index * spacing + offsetY;
      const color = colors[index % 3];
      art += `<g transform="rotate(${num(-13 + rotation)} 195 422)"><rect x="-120" y="${num(y)}" width="650" height="${num(spacing * .72)}" rx="${corner}" fill="${color}"/><path d="M-100 ${num(y + spacing * .62)}H510" stroke="${paper}" stroke-width="${stroke}" opacity=".5"/>${motif(shape, 35 + (index % 3) * 100 + offsetX, y + spacing * .12, Math.min(78, spacing * .48), 0, paper, 'none', stroke, corner)}</g>`;
    }
  } else if (config.family === 'radialburst') {
    const x = 195 + offsetX, y = 420 + offsetY, rays = count * 3;
    for (let index = 0; index < rays; index += 1) {
      const angle = index / rays * Math.PI * 2 + rotation * Math.PI / 180;
      const width = Math.PI * 2 / rays * .67;
      art += `<path d="M${point(x, y, 36, angle)}L${point(x, y, 600, angle - width / 2)}L${point(x, y, 600, angle + width / 2)}Z" fill="${colors[index % 3]}" opacity="${index % 3 === 2 ? '.3' : '.9'}"/>`;
    }
    art += `<circle cx="${num(x)}" cy="${num(y)}" r="${num(97 * scale)}" fill="${paper}" stroke="${ink}" stroke-width="${stroke}"/>`;
    art += motif(shape, x - 58, y - 58, 116, rotation / 2, accent, 'none', stroke, corner);
  } else if (config.family === 'rings') {
    const x = 120 + offsetX, y = 420 + offsetY;
    for (let index = count + 2; index > 0; index -= 1) {
      const radius = (28 + index * 490 / (count + 2)) * scale;
      art += `<circle cx="${num(x)}" cy="${num(y)}" r="${num(radius)}" fill="none" stroke="${colors[index % 3]}" stroke-width="${num(12 + stroke * 6)}" opacity="${index % 3 === 2 ? '.5' : '1'}"/>`;
    }
    for (let index = 0; index < count; index += 1) {
      const angle = index / count * Math.PI * 2 + rotation * Math.PI / 180;
      const radius = 156 + (index % 2) * 80;
      art += motif(shape, x + Math.cos(angle) * radius - 25, y + Math.sin(angle) * radius - 25, 50, rotation * 2, ink, paper, stroke, corner);
    }
  } else if (config.family === 'stripes') {
    const width = 540 / count;
    art += `<g transform="rotate(${num(-8 + rotation)} 195 422)">`;
    for (let index = 0; index < count; index += 1) {
      const x = -75 + index * width + offsetX;
      const y = -80 + (index % 3) * 42 + offsetY;
      art += `<rect x="${num(x)}" y="${num(y)}" width="${num(width - 12)}" height="1020" rx="${corner}" fill="${colors[index % 3]}"/>`;
      art += `<rect x="${num(x + 7)}" y="${num(y + 580)}" width="${num(width - 26)}" height="${num(50 * scale)}" rx="${corner / 2}" fill="${paper}"/>`;
      art += motif(shape, x + 4, y + 280 + (index % 2) * 170, width - 20, 0, paper, 'none', stroke, corner);
    }
    art += '</g>';
  } else if (config.family === 'blobs') {
    for (let index = 0; index < count; index += 1) {
      const size = (125 + unit(seed, 31 + index) * 135) * scale;
      const x = -65 + (index % 3) * 125 + (unit(seed, 51 + index) - .5) * 90 + offsetX;
      // Stratified heights guarantee visible upper-half shapes for every seed,
      // rather than occasionally clustering the whole field below the panel.
      const y = -40 + index / (count - 1) * 740 + (unit(seed, 71 + index) - .5) * 68 + offsetY;
      const angle = rotation + (index - count / 2) * 13;
      art += `<g transform="translate(${num(x)} ${num(y)}) rotate(${num(angle)} ${num(size / 2)} ${num(size / 2)}) scale(${num(size / 100)})"><path d="M49 3C74-5 104 18 94 45S107 84 73 94 12 104 7 73-7 40 15 20 31 9 49 3Z" fill="${colors[index % 3]}" stroke="${paper}" stroke-width="${stroke / 2}"/></g>`;
      art += motif(shape, x + size * .22, y + size * .22, size * .56, angle, paper, 'none', stroke, corner);
    }
  } else if (config.family === 'dotgrid') {
    const columns = count + 1, spacing = 440 / columns;
    for (let row = 0; row < 19; row += 1) {
      for (let column = 0; column <= columns; column += 1) {
        const radius = 3 + unit(seed, row * 17 + column + 100) * 13;
        art += `<circle cx="${num(column * spacing - 20 + offsetX)}" cy="${num(-24 + row * 50 + offsetY)}" r="${num(radius)}" fill="${colors[(row + column) % 3]}" opacity="${(row + column) % 3 === 2 ? '.55' : '.9'}"/>`;
      }
    }
    const x = 42 + offsetX, y = 320 + offsetY;
    art += `<rect x="${num(x)}" y="${num(y)}" width="306" height="222" rx="${num(corner * 2)}" transform="rotate(${num(rotation)} ${num(x + 153)} ${num(y + 111)})" fill="${paper}" stroke="${accent}" stroke-width="${stroke * 2}"/>`;
    art += motif(shape, x + 72, y + 30, 162, rotation, accent, 'none', stroke, corner);
  } else if (config.family === 'arcfan') {
    const x = 32 + offsetX * .55, y = 590 + offsetY * .4;
    const start = (-116 + rotation * .5) * Math.PI / 180;
    const sweep = Math.PI * 2 / 3, step = sweep / count;
    const inner = 22 + corner * .15;
    // A paper fan, with a visible off-centre pivot and a 120-degree opening:
    // radial panels and ribs deliberately avoid the concentric-rings silhouette.
    art += '<g class="poster-fan" data-sweep="120">';
    for (let index = 0; index < count; index += 1) {
      const from = start + index * step, to = from + step * .92;
      const radius = (485 + (index % 2 ? 18 : -12)) * scale;
      const middle = (from + to) / 2;
      const color = [tint, accent, ink][index % 3];
      const opacity = ['.95', '.75', '.2'][index % 3];
      art += `<path d="M${point(x, y, inner, from)}L${point(x, y, radius, from)}A${num(radius)} ${num(radius)} 0 0 1 ${point(x, y, radius, to)}L${point(x, y, inner, to)}A${num(inner)} ${num(inner)} 0 0 0 ${point(x, y, inner, from)}Z" fill="${color}" fill-opacity="${opacity}" stroke="${paper}" stroke-width="${num(stroke * .7)}"/>`;
      art += `<path d="M${num(x)} ${num(y)}L${point(x, y, radius, from)}" fill="none" stroke="${ink}" stroke-width="${num(stroke * .8)}" opacity=".42"/>`;
      const motifRadius = (225 + (index % 2) * 72) * scale;
      art += motif(shape, x + Math.cos(middle) * motifRadius - 22, y + Math.sin(middle) * motifRadius - 22, 44, rotation + index * 5, ink, paper, stroke, corner);
    }
    art += `<circle cx="${num(x)}" cy="${num(y)}" r="9" fill="${paper}" stroke="${ink}" stroke-width="${stroke}"/></g>`;
  } else if (config.family === 'typeblock') {
    const y = 250 + offsetY * .65;
    const channels = [1, 3, 5].map(offset => parseInt(paper.slice(offset, offset + 2), 16) / 255)
      .map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
    const dark = channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722 < .18;
    // Dark posters keep their slab in the existing midtone. Light ink is limited
    // to the numeral, instead of turning most of the visible band into a light box.
    const slab = dark ? tint : accent, numeral = dark ? ink : paper;
    art += `<g class="poster-type-block" transform="rotate(${num(rotation)} 195 422)"><rect x="22" y="-45" width="370" height="250" rx="${corner}" fill="${tint}"/><rect x="-24" y="${num(y)}" width="438" height="276" rx="${corner}" fill="${slab}"/><text x="195" y="${num(y + 228)}" text-anchor="middle" fill="${numeral}" font-size="232" font-weight="750" letter-spacing="-15">${info.number}</text></g>`;
    const firstRow = y + 298, spacing = (960 - firstRow) / count, rowHeight = spacing * .65;
    art += `<g class="poster-type-rows" data-start-y="${num(firstRow)}" data-row-step="${num(spacing)}" data-row-height="${num(rowHeight)}">`;
    for (let index = 0; index < count; index += 1) {
      const yy = firstRow + index * spacing;
      const rowFill = dark ? (index % 2 ? palette.surface : tint) : (index % 2 ? tint : ink);
      art += `<g class="poster-type-row" data-row-index="${index}"><rect x="${index % 2 ? -12 : 22}" y="${num(yy)}" width="370" height="${num(rowHeight)}" rx="${corner / 2}" fill="${rowFill}"/>`;
      art += motif(shape, 31 + (index % 3) * 120, yy + 4, Math.min(36, spacing * .52), 0, dark ? accent : paper, 'none', stroke, corner);
      art += '</g>';
    }
    art += '</g>';
  }
  // These families use the seeded scale for the whole composition; the other
  // families apply it to their rings, rays, stripe cuts, blobs or fan radii.
  if (['banded', 'dotgrid', 'typeblock'].includes(config.family)) {
    return `<g transform="translate(195 422) scale(${num(scale)}) translate(-195 -422)">${art}</g>`;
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
    grain: unit(seed, 6) > .5,
  };
  const id = `pl-${clip.id}-${seed.toString(16)}`;
  const label = typeof clip.formatLabel === 'string' && clip.formatLabel.trim()
    ? clip.formatLabel : info.format.replaceAll('_', ' ');
  const grain = variation.grain
    ? `<rect class="poster-grain" width="390" height="844" fill="url(#${id}-grain)" opacity=".12"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" class="poster" viewBox="0 0 390 844" preserveAspectRatio="none" role="presentation" aria-hidden="true" focusable="false" data-poster-id="${clip.id}" data-family="${config.family}" data-motif-count="${variation.count}" font-family="ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, sans-serif">
<defs>
<linearGradient id="${id}-base" x1="0" y1="0" x2="0" y2="844" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${palette.backgroundA}"/><stop offset=".34" stop-color="${palette.backgroundA}"/><stop offset="1" stop-color="${palette.backgroundB}"/></linearGradient>
<linearGradient id="${id}-quiet" x1="0" y1="220" x2="0" y2="360" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="white" stop-opacity=".16"/><stop offset=".43" stop-color="white" stop-opacity=".16"/><stop offset="1" stop-color="white"/></linearGradient>
<mask id="${id}-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="390" height="844"><rect width="390" height="844" fill="url(#${id}-quiet)"/></mask>
<clipPath id="${id}-bounds" clipPathUnits="userSpaceOnUse"><rect width="390" height="844"/></clipPath>
<pattern id="${id}-grain" width="17" height="19" patternUnits="userSpaceOnUse"><path d="M2 3h.6M10 7h.8M5 15h.5M15 17h.6M14 2h.5" stroke="${palette.ink}" stroke-width=".7" stroke-linecap="round"/></pattern>
</defs>
<rect class="poster-base" width="390" height="844" fill="url(#${id}-base)"/>
<g class="poster-art" clip-path="url(#${id}-bounds)">
<g class="poster-pattern" mask="url(#${id}-mask)">${composition(info, palette, config, variation, seed)}</g>
${grain}
</g>
<g class="poster-identity" transform="translate(28 300)">
<rect x=".5" y=".5" width="333" height="79" rx="16" fill="${palette.backgroundA}" stroke="${palette.ink}" stroke-opacity=".18"/>
<g class="poster-glyph" transform="translate(10 12) scale(2.333333)" fill="none" stroke="${palette.accent}" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${GLYPHS[info.format]}"/></g>
<text class="poster-number" x="76" y="55" fill="${palette.ink}" font-size="56" font-weight="650" letter-spacing="-4" font-variant-numeric="tabular-nums">${info.number}</text>
<text class="poster-format" x="175" y="45" fill="${palette.ink}" font-size="13" font-weight="650" letter-spacing=".55">${xml(label.toUpperCase())}</text>
</g>
</svg>`;
}
