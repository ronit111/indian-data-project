import { cardStyle } from '../../lib/cardStyle.ts';
import { useCallback, useRef, useState } from 'react';
import type { TaxBreakdown } from '../../lib/taxEngine.ts';
import type { ExpenditureSharesData } from '../../lib/data/schema.ts';
import { formatIndianNumber, formatPercent, formatLPA } from '../../lib/format.ts';

interface ShareCardProps {
  breakdown: TaxBreakdown;
  regime: 'new' | 'old';
  shares?: ExpenditureSharesData;
}

export function ShareCard({ breakdown, regime, shares }: ShareCardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<'idle' | 'shared' | 'downloaded'>('idle');

  const generateCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    canvas.width = 1200;
    canvas.height = 630;

    // Background
    const c = cardStyle('budget');
    ctx.fillStyle = c.ground;
    ctx.fillRect(0, 0, 1200, 630);

    // Left column — tax info
    ctx.fillStyle = c.soft;
    ctx.font = c.font(18, 500);
    ctx.fillText('Indian Data Project', 60, 48);

    ctx.fillStyle = c.ink;
    ctx.font = c.figure(28, 700);
    ctx.fillText(`On ₹${formatIndianNumber(breakdown.grossIncome)} (${formatLPA(breakdown.grossIncome)})`, 60, 100);

    ctx.fillStyle = c.mark;
    ctx.font = c.figure(56, 700);
    ctx.fillText(`₹${formatIndianNumber(breakdown.totalTax)}`, 60, 175);

    ctx.fillStyle = c.soft;
    ctx.font = c.font(22);
    ctx.fillText(
      `${regime === 'new' ? 'New' : 'Old'} Regime  ·  ${formatPercent(breakdown.effectiveRate)} effective`,
      60, 215
    );

    if (breakdown.totalDeductions > 0) {
      ctx.fillStyle = c.mark;
      ctx.font = c.font(20);
      ctx.fillText(`₹${formatIndianNumber(breakdown.totalDeductions)} in deductions`, 60, 250);
    }

    // Right column — top spending categories
    if (shares && breakdown.totalTax > 0) {
      const topShares = shares.shares.slice(0, 6);
      const startX = 660;
      const startY = 48;

      ctx.fillStyle = c.soft;
      ctx.font = c.font(16, 500);
      ctx.fillText('Where your tax goes', startX, startY);

      // Divider line
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(startX, startY + 12);
      ctx.lineTo(1140, startY + 12);
      ctx.stroke();

      topShares.forEach((share, i) => {
        const y = startY + 40 + i * 52;
        const amount = Math.round(breakdown.totalTax * (share.percentOfExpenditure / 100));
        const barWidth = (share.percentOfExpenditure / topShares[0].percentOfExpenditure) * 420;

        // Bar
        ctx.fillStyle = c.mark;
        ctx.globalAlpha = 0.3;
        ctx.beginPath();
        if (ctx.roundRect) {
          ctx.roundRect(startX, y, barWidth, 24, 4);
        } else {
          ctx.rect(startX, y, barWidth, 24);
        }
        ctx.fill();
        ctx.globalAlpha = 1;

        // Percent inside bar
        ctx.fillStyle = c.mark;
        ctx.font = c.font(13, 700);
        ctx.fillText(`${share.percentOfExpenditure}%`, startX + 8, y + 17);

        // Name and amount
        ctx.fillStyle = c.ink;
        ctx.font = c.font(15, 600);
        ctx.fillText(share.name, startX, y + 44);

        ctx.fillStyle = c.soft;
        ctx.font = c.figure(14);
        const amountText = `₹${formatIndianNumber(amount)}`;
        const amountWidth = ctx.measureText(amountText).width;
        ctx.fillText(amountText, 1140 - amountWidth, y + 44);
      });
    }

    // Footer
    ctx.fillStyle = c.soft;
    ctx.font = c.font(18);
    ctx.fillText('indiandataproject.org/calculator', 60, 590);

    // Separator before footer
    ctx.strokeStyle = c.rule;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(60, 560);
    ctx.lineTo(1140, 560);
    ctx.stroke();

    return canvas;
  }, [breakdown, regime, shares]);

  const handleShare = useCallback(async () => {
    const canvas = generateCanvas();
    if (!canvas) return;

    // Try Web Share API first (works on mobile + some desktop browsers)
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/png')
      );
      if (blob) {
        const file = new File([blob], 'my-tax-share.png', { type: 'image/png' });
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: 'My Tax Share — Indian Data Project',
            text: `I pay ₹${formatIndianNumber(breakdown.totalTax)} in taxes. See where your money goes:`,
          });
          setStatus('shared');
          setTimeout(() => setStatus('idle'), 1500);
          return;
        }
      }
    } catch (e) {
      // User cancelled or share failed — fall through to download
      if ((e as Error).name === 'AbortError') return;
    }

    // Fallback: download
    const link = document.createElement('a');
    link.download = 'my-tax-share.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
    setStatus('downloaded');
    setTimeout(() => setStatus('idle'), 1500);
  }, [generateCanvas, breakdown.totalTax]);

  return (
    <>
      <canvas ref={canvasRef} className="hidden" />
      <button
        onClick={handleShare}
        className="py-2 px-4 rounded-lg text-sm font-medium cursor-pointer transition-colors duration-150 whitespace-nowrap hover:border-[var(--cyan)] hover:bg-[var(--cyan-dim)]"
        style={{
          background: status !== 'idle' ? 'var(--positive-dim)' : 'transparent',
          color: status !== 'idle' ? 'var(--positive)' : 'var(--text-secondary)',
          border: status !== 'idle' ? '1px solid var(--positive)' : '1px solid var(--rule)',
        }}
      >
        <span className="flex items-center gap-2">
          {status === 'shared' ? (
            <>
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                <path d="M3 8.5l3.5 3.5L13 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Shared
            </>
          ) : status === 'downloaded' ? (
            <>
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                <path d="M3 8.5l3.5 3.5L13 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Downloaded
            </>
          ) : (
            <>
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                <path d="M4 8h8M8 4v8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
              Share
            </>
          )}
        </span>
      </button>
    </>
  );
}
