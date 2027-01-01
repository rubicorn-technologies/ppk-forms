import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const PUBLIC = path.join(ROOT, "public");

// Palette sampled from the Palle Pandhem Kodi Farm emblem.
const GREEN = "#0E4A2B"; // deep forest lettering
const TEAL = "#0E7A5F"; // emerald tail feathers
const ORANGE = "#E85D1F"; // rooster body
const GOLD = "#F2A516"; // golden beak and legs
const RED = "#D92D20"; // comb and wattle
const CREAM = "#FBF5E6"; // emblem cream
const INK = "#1B1A14"; // dark outline ink

const palettes = {
  bhimavaram: { body: ORANGE, accent: GOLD, wing: "#c24a14", tail: [TEAL, GREEN, GOLD], bg: "#fdf1e0" },
  salem: { body: GREEN, accent: GOLD, wing: "#0a3a21", tail: [GREEN, TEAL, GOLD], bg: "#f4efe0" },
  country: { body: GOLD, accent: GREEN, wing: "#d98e0e", tail: [GOLD, ORANGE, GREEN], bg: "#fdf3e3" },
  hen: { body: "#e07a3a", accent: TEAL, wing: "#b8541f", tail: [TEAL, GREEN, GOLD], bg: "#f4efe0" },
  henGreen: { body: TEAL, accent: GOLD, wing: "#0b6550", tail: [TEAL, GREEN, GOLD], bg: "#eef3ee" },
  henInk: { body: GREEN, accent: GOLD, wing: "#0a3a21", tail: [GREEN, TEAL, GOLD], bg: "#f4efe0" },
  bhimavaramRed: { body: RED, accent: GOLD, wing: "#a81f16", tail: [GREEN, TEAL, GOLD], bg: "#fbeee6" },
  bhimavaramBlack: { body: "#2f2c24", accent: GOLD, wing: "#1b1a14", tail: [TEAL, GREEN, GOLD], bg: "#f4efe0" },
};

function dots(w = 800, h = 640, color = INK, opacity = 0.1) {
  let out = "";
  for (let y = 24; y < h; y += 32) {
    for (let x = 24; x < w; x += 32) {
      out += `<circle cx="${x}" cy="${y}" r="1.4" fill="${color}" opacity="${opacity}"/>`;
    }
  }
  return out;
}

function frame(inner, { w = 800, h = 640, bg = "#eef3ee", ring = GOLD } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img">
  <rect width="${w}" height="${h}" fill="${bg}"/>
  <rect width="${w}" height="${h}" fill="${CREAM}" opacity="0.35"/>
  ${dots(w, h)}
  <circle cx="${w / 2}" cy="${h / 2}" r="${Math.min(w, h) * 0.36}" fill="${GREEN}" opacity="0.08"/>
  <circle cx="${w / 2}" cy="${h / 2}" r="${Math.min(w, h) * 0.42}" fill="none" stroke="${ring}" stroke-width="2" stroke-dasharray="4 10" opacity="0.6"/>
  <ellipse cx="${w / 2}" cy="${h * 0.84}" rx="${w * 0.24}" ry="${h * 0.035}" fill="${INK}" opacity="0.1"/>
  ${inner}
</svg>`;
}

function rooster(p, { scale = 1, flip = false, x = 0, y = 0 } = {}) {
  const t = () => `translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale}) translate(${flip ? -800 : 0} 0)`;
  return `<g transform="${t()}">
    <!-- tail feathers -->
    <path d="M330 330 C210 250 150 300 140 390 C210 380 250 400 300 420 Z" fill="${p.tail[0]}"/>
    <path d="M330 320 C220 190 120 210 90 300 C170 300 230 330 300 380 Z" fill="${p.tail[1]}"/>
    <path d="M340 310 C260 150 160 120 110 170 C190 200 240 260 300 350 Z" fill="${p.tail[2]}"/>
    <path d="M330 360 C240 340 190 390 190 450 C250 430 290 430 330 420 Z" fill="${p.tail[1]}" opacity="0.85"/>
    <!-- legs -->
    <path d="M420 470 L410 540 M410 540 L380 556 M410 540 L440 556 M470 470 L478 540 M478 540 L448 556 M478 540 L508 556" stroke="${ORANGE}" stroke-width="12" stroke-linecap="round" fill="none"/>
    <!-- body -->
    <ellipse cx="420" cy="390" rx="150" ry="118" fill="${p.body}"/>
    <!-- wing -->
    <path d="M380 350 C450 320 530 350 540 410 C520 460 430 470 380 430 C410 410 410 380 380 350 Z" fill="${p.wing}"/>
    <path d="M420 380 C460 370 500 385 510 410 M410 410 C450 405 485 415 500 435" stroke="${p.accent}" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.7"/>
    <!-- neck -->
    <path d="M500 330 C520 280 540 250 570 235 L620 290 C590 320 570 360 560 400 Z" fill="${p.body}"/>
    <!-- head -->
    <circle cx="590" cy="235" r="48" fill="${p.body}"/>
    <!-- comb -->
    <path d="M560 195 C552 160 580 150 588 178 C592 142 626 146 622 180 C640 158 664 176 646 202 C632 214 600 210 560 195 Z" fill="${RED}"/>
    <!-- beak -->
    <path d="M632 232 L690 246 L634 262 Z" fill="${GOLD}"/>
    <path d="M634 248 L668 251" stroke="${INK}" stroke-width="3" opacity="0.35"/>
    <!-- wattle -->
    <path d="M622 262 C640 286 630 312 612 300 C604 290 606 274 612 262 Z" fill="${RED}"/>
    <!-- eye -->
    <circle cx="606" cy="226" r="9" fill="${CREAM}"/>
    <circle cx="609" cy="227" r="4.5" fill="${INK}"/>
    <!-- chest highlight -->
    <path d="M520 360 C540 400 540 440 520 470" stroke="${CREAM}" stroke-width="6" stroke-linecap="round" fill="none" opacity="0.18"/>
  </g>`;
}

function hen(p, opts = {}) {
  const { scale = 1, flip = false, x = 0, y = 0 } = opts;
  const t = `translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale}) translate(${flip ? -800 : 0} 0)`;
  return `<g transform="${t}">
    <!-- tail -->
    <path d="M330 350 C240 300 200 330 190 400 C250 390 290 410 330 430 Z" fill="${p.tail[0]}"/>
    <path d="M330 340 C250 270 190 280 170 340 C230 345 280 370 320 400 Z" fill="${p.tail[1]}"/>
    <path d="M330 370 C260 370 230 410 230 460 C280 440 310 440 340 430 Z" fill="${p.tail[2]}" opacity="0.8"/>
    <!-- legs -->
    <path d="M420 480 L412 544 M412 544 L384 558 M412 544 L442 558 M468 480 L474 544 M474 544 L446 558 M474 544 L504 558" stroke="${ORANGE}" stroke-width="11" stroke-linecap="round" fill="none"/>
    <!-- body -->
    <ellipse cx="420" cy="400" rx="140" ry="112" fill="${p.body}"/>
    <!-- wing -->
    <path d="M385 365 C450 340 520 365 530 420 C510 465 430 472 385 438 C412 418 412 392 385 365 Z" fill="${p.wing}"/>
    <path d="M425 392 C462 384 498 398 508 420 M418 420 C452 416 484 426 498 444" stroke="${p.accent}" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.65"/>
    <!-- neck + head -->
    <path d="M500 350 C520 300 540 275 566 262 L612 310 C588 336 572 372 562 410 Z" fill="${p.body}"/>
    <circle cx="584" cy="262" r="42" fill="${p.body}"/>
    <!-- comb -->
    <path d="M560 228 C556 204 578 198 584 218 C590 192 614 196 610 222 C624 206 642 220 630 240 C616 250 590 246 560 228 Z" fill="${RED}"/>
    <!-- beak -->
    <path d="M620 258 L670 270 L622 284 Z" fill="${GOLD}"/>
    <!-- wattle -->
    <path d="M614 284 C628 304 620 324 606 314 C600 306 602 294 606 284 Z" fill="${RED}"/>
    <!-- eye -->
    <circle cx="598" cy="254" r="8" fill="${CREAM}"/>
    <circle cx="601" cy="255" r="4" fill="${INK}"/>
    <path d="M510 380 C528 414 528 448 510 474" stroke="${CREAM}" stroke-width="6" stroke-linecap="round" fill="none" opacity="0.18"/>
  </g>`;
}

function chick({ body = GOLD, accent = GREEN, scale = 1, x = 0, y = 0 } = {}) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <path d="M380 470 L372 530 M372 530 L348 542 M372 530 L398 542 M440 470 L446 530 M446 530 L420 542 M446 530 L472 542" stroke="${ORANGE}" stroke-width="10" stroke-linecap="round" fill="none"/>
    <ellipse cx="410" cy="400" rx="112" ry="96" fill="${body}"/>
    <circle cx="470" cy="290" r="72" fill="${body}"/>
    <path d="M420 300 C440 260 470 250 500 260" stroke="${CREAM}" stroke-width="6" stroke-linecap="round" fill="none" opacity="0.25"/>
    <!-- wing -->
    <path d="M360 380 C410 360 460 380 470 420 C450 452 390 456 360 424 Z" fill="${accent}" opacity="0.85"/>
    <!-- tuft -->
    <path d="M462 222 C458 196 480 190 484 212 C490 186 514 192 508 218" stroke="${accent}" stroke-width="9" stroke-linecap="round" fill="none"/>
    <!-- beak -->
    <path d="M534 288 L578 300 L536 314 Z" fill="${GOLD}"/>
    <!-- eye -->
    <circle cx="498" cy="282" r="9" fill="${CREAM}"/>
    <circle cx="501" cy="283" r="4.5" fill="${INK}"/>
    <!-- cheek -->
    <circle cx="476" cy="312" r="10" fill="${RED}" opacity="0.35"/>
  </g>`;
}

function egg({ fill = CREAM, speck = GOLD, scale = 1, x = 0, y = 0, rotate = 0 } = {}) {
  return `<g transform="translate(${x} ${y}) rotate(${rotate}) scale(${scale})">
    <ellipse cx="0" cy="0" rx="120" ry="156" fill="${fill}" stroke="${INK}" stroke-width="6" stroke-opacity="0.75"/>
    <ellipse cx="-34" cy="-52" rx="30" ry="46" fill="${CREAM}" opacity="0.55"/>
    <circle cx="30" cy="-30" r="9" fill="${speck}" opacity="0.8"/>
    <circle cx="-20" cy="40" r="7" fill="${speck}" opacity="0.7"/>
    <circle cx="44" cy="56" r="11" fill="${speck}" opacity="0.75"/>
    <circle cx="-52" cy="-8" r="6" fill="${speck}" opacity="0.6"/>
    <circle cx="8" cy="96" r="6" fill="${speck}" opacity="0.6"/>
  </g>`;
}

function eggScene({ count = 1, fill = CREAM, speck = GOLD, bg = "#f4efe0" } = {}) {
  let inner = "";
  if (count === 1) {
    inner = `<ellipse cx="400" cy="500" rx="150" ry="26" fill="${INK}" opacity="0.12"/>${egg({ fill, speck, scale: 1.55, x: 400, y: 330 })}`;
  } else if (count === 3) {
    inner = `<ellipse cx="400" cy="500" rx="230" ry="30" fill="${INK}" opacity="0.12"/>
      ${egg({ fill, speck, scale: 1.05, x: 260, y: 350, rotate: -14 })}
      ${egg({ fill, speck, scale: 1.15, x: 530, y: 340, rotate: 12 })}
      ${egg({ fill, speck, scale: 1.25, x: 400, y: 390 })}`;
  } else {
    inner = `<ellipse cx="400" cy="520" rx="250" ry="30" fill="${INK}" opacity="0.12"/>
      <rect x="200" y="300" width="400" height="190" rx="34" fill="${GREEN}" opacity="0.9"/>
      <rect x="200" y="300" width="400" height="190" rx="34" fill="none" stroke="${GOLD}" stroke-width="6"/>
      ${[0, 1, 2, 3, 4, 5].map((i) => egg({ fill, speck, scale: 0.62, x: 250 + (i % 3) * 100, y: 350 + Math.floor(i / 3) * 92 })).join("")}
      <rect x="200" y="300" width="400" height="190" rx="34" fill="none" stroke="${INK}" stroke-width="4" opacity="0.25"/>`;
  }
  return frame(inner, { bg });
}

function pairScene(p1, p2, bg) {
  return frame(`${hen(p2, { scale: 0.82, x: -30, y: 40 })}${rooster(p1, { scale: 0.86, x: 80, y: 20 })}`, { bg });
}

function collectionScene(p, bg) {
  const w = 1200;
  const h = 750;
  const inner = `
    <g transform="translate(600 375) scale(1.15) translate(-400 -320)">
      ${rooster(p, { scale: 0.95, x: 40, y: 10 })}
    </g>
    <g opacity="0.9">
      <path d="M0 640 C180 590 300 640 460 620 C640 598 760 650 940 618 C1060 598 1140 620 1200 606 L1200 750 L0 750 Z" fill="${GREEN}" opacity="0.9"/>
      <path d="M0 676 C200 640 360 690 560 664 C760 640 920 690 1200 650 L1200 750 L0 750 Z" fill="${INK}" opacity="0.85"/>
      <circle cx="980" cy="150" r="70" fill="${GOLD}" opacity="0.85"/>
      <circle cx="980" cy="150" r="96" fill="none" stroke="${GOLD}" stroke-width="3" stroke-dasharray="5 12" opacity="0.7"/>
    </g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img">
  <rect width="${w}" height="${h}" fill="${bg}"/>
  ${dots(w, h, INK, 0.08)}
  <circle cx="600" cy="375" r="300" fill="${GREEN}" opacity="0.08"/>
  ${inner}
</svg>`;
}

function heroSvg() {
  const w = 800;
  const h = 800;
  const inner = `
    <circle cx="400" cy="400" r="300" fill="${GOLD}" opacity="0.16"/>
    <circle cx="400" cy="400" r="250" fill="${GREEN}" opacity="0.1"/>
    <g transform="translate(400 420) scale(1.18) translate(-420 -390)">
      ${rooster(palettes.bhimavaram, {})}
    </g>
    <g fill="${GOLD}" opacity="0.85">
      <circle cx="150" cy="200" r="7"/><circle cx="660" cy="170" r="9"/><circle cx="690" cy="560" r="6"/><circle cx="120" cy="560" r="8"/>
    </g>
    <g fill="none" stroke="${GREEN}" stroke-width="3" opacity="0.35">
      <path d="M120 330 C160 300 200 300 240 330"/><path d="M560 640 C600 610 640 610 680 640"/>
    </g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img">
  ${inner}
</svg>`;
}

function kgScene(kind) {
  if (kind === "dressed") {
    return frame(`
      <ellipse cx="400" cy="520" rx="200" ry="28" fill="${INK}" opacity="0.12"/>
      <rect x="230" y="420" width="340" height="86" rx="22" fill="${GREEN}"/>
      <rect x="230" y="420" width="340" height="86" rx="22" fill="none" stroke="${GOLD}" stroke-width="5"/>
      <path d="M300 420 C300 340 360 300 420 300 C480 300 520 350 520 420 Z" fill="${GOLD}"/>
      <path d="M360 420 C360 370 390 340 420 340 C450 340 470 370 470 420 Z" fill="${CREAM}" opacity="0.6"/>
      <path d="M420 300 L420 260 M420 260 L380 240 M420 260 L460 240" stroke="${ORANGE}" stroke-width="12" stroke-linecap="round" fill="none"/>
      <text x="400" y="476" text-anchor="middle" font-family="Manrope, Arial, sans-serif" font-size="26" font-weight="700" fill="${CREAM}">₹ / kg</text>
    `, { bg: "#f4efe0" });
  }
  const p = kind === "aseel" ? palettes.salem : palettes.bhimavaram;
  return frame(`<g transform="translate(400 360) scale(1.05) translate(-400 -350)">${rooster(p, {})}</g>`, { bg: p.bg });
}

async function write(rel, content) {
  const full = path.join(PUBLIC, rel);
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, content, "utf8");
}

async function main() {
  await write("images/hero-rooster.svg", heroSvg());
  await write("images/collections/bhimavaram.svg", collectionScene(palettes.bhimavaram, "#fdf1e0"));
  await write("images/collections/salem.svg", collectionScene(palettes.salem, "#f4efe0"));

  const birds = {
    "rooster-bhimavaram": frame(rooster(palettes.bhimavaram), { bg: palettes.bhimavaram.bg }),
    "rooster-bhimavaram-2": frame(rooster(palettes.bhimavaram, { flip: true, scale: 0.95, x: 20, y: 20 }), { bg: "#f4efe0" }),
    "hen-bhimavaram": frame(hen(palettes.henGreen), { bg: palettes.henGreen.bg }),
    "hen-bhimavaram-2": frame(hen(palettes.henGreen, { flip: true, scale: 0.95, x: 20, y: 20 }), { bg: "#f4efe0" }),
    "pair-bhimavaram": pairScene(palettes.bhimavaram, palettes.henGreen, "#fdf1e0"),
    "rooster-salem": frame(rooster(palettes.salem), { bg: palettes.salem.bg }),
    "rooster-salem-2": frame(rooster(palettes.salem, { flip: true, scale: 0.95, x: 20, y: 20 }), { bg: "#eef3ee" }),
    "hen-salem": frame(hen(palettes.henInk), { bg: palettes.henInk.bg }),
    "pair-salem": pairScene(palettes.salem, palettes.henInk, "#f4efe0"),
    "rooster-country": frame(rooster(palettes.country), { bg: palettes.country.bg }),
    "hen-country": frame(hen(palettes.hen), { bg: palettes.hen.bg }),
    "rooster-bhimavaram-red": frame(rooster(palettes.bhimavaramRed), { bg: palettes.bhimavaramRed.bg }),
    "rooster-bhimavaram-black": frame(rooster(palettes.bhimavaramBlack, { flip: true, scale: 0.95, x: 20, y: 20 }), { bg: "#f4efe0" }),
  };
  for (const [name, svg] of Object.entries(birds)) await write("images/birds/" + name + ".svg", svg);

  const eggs = {
    "fertile-egg": eggScene({ count: 1, fill: CREAM, speck: GOLD, bg: "#f4efe0" }),
    "aseel-egg": eggScene({ count: 3, fill: "#f0e2c4", speck: INK, bg: "#eef3ee" }),
    "table-egg": eggScene({ count: 3, fill: CREAM, speck: GOLD, bg: "#f4efe0" }),
    "dozen-eggs": eggScene({ count: 6, fill: CREAM, speck: GOLD, bg: "#eef3ee" }),
    "tray-eggs": eggScene({ count: 6, fill: CREAM, speck: GOLD, bg: "#fdf1e0" }),
    "aseel-table-egg": eggScene({ count: 3, fill: "#f0e2c4", speck: INK, bg: "#f4efe0" }),
  };
  for (const [name, svg] of Object.entries(eggs)) await write("images/eggs/" + name + ".svg", svg);

  const chickAges = [7, 15, 30, 45, 60];
  for (const age of chickAges) {
    const scale = 0.72 + age / 260;
    const body = age >= 30 ? GOLD : "#e8b23a";
    const svg = frame(
      `<g transform="translate(400 360) scale(${scale}) translate(-420 -390)">${chick({ body, accent: age >= 30 ? TEAL : GREEN })}${age >= 30 ? `<path d="M330 330 C300 280 320 240 360 250" stroke="${TEAL}" stroke-width="10" stroke-linecap="round" fill="none" opacity="0.7"/>` : ""}</g>`,
      { bg: age >= 30 ? "#f4efe0" : "#eef3ee" },
    );
    await write("images/chicks/chick-" + age + ".svg", svg);
  }

  await write("images/kg/live-chicken.svg", kgScene("live"));
  await write("images/kg/dressed-chicken.svg", kgScene("dressed"));
  await write("images/kg/aseel-live.svg", kgScene("aseel"));

  // Open Graph cover — emblem logo on the right, bilingual headline on the left.
  const ogBg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
  <rect width="1200" height="630" fill="${CREAM}"/>
  ${dots(1200, 630, INK, 0.07)}
  <circle cx="900" cy="315" r="270" fill="${GOLD}" opacity="0.16"/>
  <circle cx="900" cy="315" r="310" fill="none" stroke="${GREEN}" stroke-width="3" stroke-dasharray="5 12" opacity="0.45"/>
  <circle cx="900" cy="315" r="250" fill="${TEAL}" opacity="0.08"/>
  <rect x="0" y="0" width="14" height="630" fill="${GREEN}"/>
  <text x="80" y="160" font-family="Manrope, Arial, sans-serif" font-size="26" font-weight="800" fill="${TEAL}" letter-spacing="6">PALLE PANDHEM KODI</text>
  <text x="80" y="278" font-family="Noto Sans Telugu, Manrope, Arial, sans-serif" font-size="76" font-weight="800" fill="${GREEN}">పల్లె పందెం కోడి</text>
  <text x="80" y="356" font-family="Manrope, Arial, sans-serif" font-size="32" font-weight="600" fill="${INK}" opacity="0.72">Native poultry · Bhimavaram &amp; Tamil Nadu (Salem)</text>
  <rect x="80" y="418" width="330" height="64" rx="32" fill="${ORANGE}"/>
  <text x="245" y="458" text-anchor="middle" font-family="Manrope, Arial, sans-serif" font-size="24" font-weight="700" fill="${CREAM}">WhatsApp Enquiry</text>
  <rect x="80" y="530" width="120" height="8" rx="4" fill="${GOLD}"/>
  <rect x="212" y="530" width="48" height="8" rx="4" fill="${TEAL}"/>
  <rect x="272" y="530" width="24" height="8" rx="4" fill="${RED}"/>
</svg>`;
  const logoBuffer = await sharp(path.join(PUBLIC, "logo-transparent.webp")).resize(470, 470).png().toBuffer();
  await sharp(Buffer.from(ogBg))
    .composite([{ input: logoBuffer, left: 665, top: 80 }])
    .png()
    .toFile(path.join(PUBLIC, "og-cover.png"));

  console.log("Generated SVG illustrations and OG cover.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
