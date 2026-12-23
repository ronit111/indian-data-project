/**
 * SVG → Canvas → PNG capture pipeline.
 *
 * 1. Clone the chart's SVG and copy the colours the browser is actually showing
 * 2. Embed the page's own fonts, so labels keep their measured width
 * 3. Draw it on the story's ground with its title, source and site address
 *
 * The image is as tall as the chart needs, so text is never shrunk to fit.
 */

// ─── SVG Clone & Preparation ─────────────────────────────────────────

/** Browsers report mixed colours as color(srgb …), which not every image viewer reads. */
function plainColour(value: string): string {
  const m = value.match(/^color\(srgb ([\d.e-]+) ([\d.e-]+) ([\d.e-]+)(?: \/ ([\d.]+))?\)$/);
  if (!m) return value;
  const [r, g, b] = m.slice(1, 4).map((n) => Math.round(Number(n) * 255));
  return `rgba(${r}, ${g}, ${b}, ${m[4] ?? 1})`;
}

function prepareSvgClone(svg: SVGSVGElement): SVGSVGElement {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  const shown = [svg, ...svg.querySelectorAll<SVGElement>('*')];
  const copies = [clone, ...clone.querySelectorAll<SVGElement>('*')];

  copies.forEach((el, i) => {
    const now = getComputedStyle(shown[i]);
    el.style.fill = plainColour(now.fill);
    el.style.stroke = plainColour(now.stroke);
    if (el.tagName === 'stop') el.style.stopColor = plainColour(now.stopColor);
    if (el.tagName === 'text' || el.tagName === 'tspan') {
      el.style.fontSize = now.fontSize;
      el.style.fontWeight = now.fontWeight;
      el.style.fontFamily = now.fontFamily;
    }
    // Entrances and hovers may be part-way through: export the finished chart
    el.style.opacity = '1';
    el.style.transition = 'none';
    el.style.animation = 'none';
    if (el.hasAttribute('stroke-dashoffset') || el.style.strokeDashoffset) {
      el.style.strokeDashoffset = '0';
      el.setAttribute('stroke-dashoffset', '0');
    }
  });
  clone.style.background = 'none';
  return clone;
}

// ─── Font Embedding ──────────────────────────────────────────────────

const toDataUri = (blob: Blob) => new Promise<string>((resolve) => {
  const reader = new FileReader();
  reader.onload = () => resolve(String(reader.result));
  reader.readAsDataURL(blob);
});

const bare = (v: string) => v.replace(/["'\s]/g, '').toLowerCase();

/** An SVG drawn as an image cannot see the page's fonts, so carry the loaded ones inside it. */
async function loadedFontFaces(): Promise<string> {
  const loaded = new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => bare(f.family + f.unicodeRange + f.style)));
  const faces: string[] = [];
  for (const sheet of document.styleSheets) {
    let rules: CSSRule[] = [];
    try { rules = [...sheet.cssRules]; } catch { continue; }
    for (const rule of rules) {
      if (!(rule instanceof CSSFontFaceRule)) continue;
      const get = (k: string) => rule.style.getPropertyValue(k);
      const range = get('unicode-range') || 'U+0-10FFFF';
      if (!loaded.has(bare(get('font-family') + range + (get('font-style') || 'normal')))) continue;
      const url = get('src').match(/url\(["']?([^"')]+)/)?.[1];
      if (!url) continue;
      try {
        const data = await fetch(new URL(url, sheet.href ?? document.baseURI)).then((r) => r.blob()).then(toDataUri);
        faces.push(`@font-face{font-family:${get('font-family')};font-weight:${get('font-weight') || 'normal'};unicode-range:${range};src:url(${data})}`);
      } catch { /* the fallback font will do */ }
    }
  }
  return faces.join('');
}

// ─── Serialization & Rendering ───────────────────────────────────────

async function serializeSvgToDataUri(svg: SVGSVGElement): Promise<string> {
  const style = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  style.textContent = await loadedFontFaces();
  svg.insertBefore(style, svg.firstChild);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

// ─── Public API ──────────────────────────────────────────────────────

export interface CaptureOptions {
  title: string;
  source: string;
  /** Output width (default 1200) */
  width?: number;
  /** Least output height; taller charts make a taller image */
  height?: number;
}

/**
 * Capture an SVG element as a PNG blob.
 * Composites: story ground → title → chart → source → site address
 */
export async function captureSvgToPng(
  svgElement: SVGSVGElement,
  options: CaptureOptions
): Promise<Blob> {
  const { title, source, width = 1200, height: least = 630 } = options;

  const box = svgElement.viewBox.baseVal;
  const svgW = box?.width || 700;
  const svgH = box?.height || 360;
  const clone = prepareSvgClone(svgElement);
  clone.setAttribute('width', String(svgW));
  clone.setAttribute('height', String(svgH));
  const img = await loadImage(await serializeSvgToDataUri(clone));

  const scale = Math.min((width - 80) / svgW, 2);
  const height = Math.max(least, Math.round(svgH * scale) + 160);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  const css = getComputedStyle(document.documentElement);
  const ink = css.getPropertyValue('--ink').trim();
  ctx.fillStyle = css.getPropertyValue('--ground').trim();
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = ink;
  ctx.font = '700 32px "Anek Story", sans-serif';
  ctx.fillText(title, 40, 56, width - 80);
  ctx.drawImage(img, (width - svgW * scale) / 2, 80 + (height - 160 - svgH * scale) / 2, svgW * scale, svgH * scale);

  ctx.globalAlpha = 0.3;
  ctx.fillRect(40, height - 62, width - 80, 1);
  ctx.globalAlpha = 1;
  const small = '16px "Source Sans 3 Variable", "Source Sans 3", sans-serif';
  ctx.font = `600 ${small}`;
  const brand = 'indiandataproject.org';
  const brandW = ctx.measureText(brand).width;
  ctx.fillText(brand, width - 40 - brandW, height - 30);
  ctx.font = small;
  ctx.fillText(`Source: ${source}`, 40, height - 30, width - 120 - brandW);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Canvas toBlob failed'))),
      'image/png'
    );
  });
}

/**
 * Download a captured PNG.
 */
export async function downloadChartPng(
  svgElement: SVGSVGElement,
  options: CaptureOptions & { filename?: string }
): Promise<void> {
  const blob = await captureSvgToPng(svgElement, options);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = options.filename || `${options.title.toLowerCase().replace(/\s+/g, '-')}.png`;
  link.click();
  // Safari reads the file after the click returns
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
