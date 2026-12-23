/**
 * WhatsApp share card generator — Canvas API, <100KB.
 * Creates a 1200x630 one-stat image with source attribution + deep link.
 */

import { cardStyle } from './cardStyle.ts';
import type { HeroStat } from './chartRegistry.ts';
import { DOMAIN_META } from './chartRegistry.ts';

export interface ShareCardOptions {
  domain: string;
  sectionId: string;
  stat: HeroStat;
}

/**
 * Generate a share card blob (1200x630, PNG, <100KB target).
 */
export async function generateShareCard(options: ShareCardOptions): Promise<Blob> {
  const { domain, sectionId, stat } = options;
  const meta = DOMAIN_META[domain];
  const domainName = meta?.name ?? domain;

  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  // Background
  const c = cardStyle(domain);
  ctx.fillStyle = c.ground;
  ctx.fillRect(0, 0, 1200, 630);

  // Domain label
  ctx.fillStyle = c.mark;
  ctx.font = c.font(20, 600);
  ctx.fillText(domainName, 80, 80);

  // Stat label
  ctx.fillStyle = c.soft;
  ctx.font = c.figure(28, 500);
  ctx.fillText(stat.label, 80, 180);

  // Hero value
  ctx.fillStyle = c.ink;
  ctx.font = c.figure(80, 700);
  // Handle long values by reducing font size
  const valueWidth = ctx.measureText(stat.value).width;
  if (valueWidth > 900) {
    ctx.font = c.figure(56, 700);
  }
  ctx.fillText(stat.value, 80, 280);

  // Context line
  ctx.fillStyle = c.soft;
  ctx.font = c.figure(24);
  wrapText(ctx, stat.context, 80, 340, 1040, 34);

  // Separator
  ctx.strokeStyle = c.rule;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(80, 540);
  ctx.lineTo(1120, 540);
  ctx.stroke();

  // Deep link
  const deepLink = `indiandataproject.org${meta?.basePath ?? ''}#${sectionId}`;
  ctx.fillStyle = c.soft;
  ctx.font = c.font(18);
  ctx.fillText(deepLink, 80, 580);

  // Branding
  ctx.fillStyle = c.mark;
  ctx.font = c.font(18, 700);
  const brand = 'Indian Data Project';
  const brandW = ctx.measureText(brand).width;
  ctx.fillText(brand, 1120 - brandW, 580);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Share card blob failed'))),
      'image/png'
    );
  });
}

/** Simple text wrapping for Canvas. */
function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): void {
  const words = text.split(' ');
  let line = '';
  let currentY = y;

  for (const word of words) {
    const testLine = line ? `${line} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = word;
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) ctx.fillText(line, x, currentY);
}

/**
 * Share via Web Share API or fallback to download.
 */
export async function shareCard(options: ShareCardOptions): Promise<'shared' | 'downloaded'> {
  const blob = await generateShareCard(options);
  const filename = `${options.domain}-${options.sectionId}.png`;

  try {
    const file = new File([blob], filename, { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({
        files: [file],
        title: `${options.stat.label} — Indian Data Project`,
        text: `${options.stat.value} — ${options.stat.context}`,
      });
      return 'shared';
    }
  } catch (e) {
    // User cancelled the share sheet — don't force a download
    if (e instanceof Error && e.name === 'AbortError') return 'shared';
    // Any other share failure → fall through to download
  }

  // Fallback: download
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return 'downloaded';
}
