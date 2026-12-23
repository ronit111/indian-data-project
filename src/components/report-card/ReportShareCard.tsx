import { cardStyle } from '../../lib/cardStyle.ts';
import { useCallback, useRef, useState } from 'react';
import type { StateReportCard } from '../../lib/stateReportEngine.ts';

interface ReportShareCardProps {
  report: StateReportCard;
}

export function ReportShareCard({ report }: ReportShareCardProps) {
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
    const c = cardStyle('states');
    ctx.fillStyle = c.ground;
    ctx.fillRect(0, 0, 1200, 630);

    // Header
    ctx.fillStyle = c.soft;
    ctx.font = c.font(18, 500);
    ctx.fillText('Indian Data Project', 60, 48);

    // State name hero
    ctx.fillStyle = c.mark;
    ctx.font = c.figure(48, 700);
    ctx.fillText(report.state.name, 60, 110);

    ctx.fillStyle = c.soft;
    ctx.font = c.font(20);
    const availableDomains = report.panels.filter((p) => p.dataAvailable).length;
    ctx.fillText(`State Report Card · ${availableDomains} domains`, 60, 145);

    // Separator
    ctx.strokeStyle = c.rule;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(60, 170);
    ctx.lineTo(1140, 170);
    ctx.stroke();

    // Metric grid — pick top metrics (one from each domain with data)
    const keyMetrics = report.panels
      .filter((p) => p.dataAvailable && p.metrics.length > 0)
      .map((panel) => {
        const best = panel.metrics.find((m) => m.value !== null) ?? panel.metrics[0];
        return { domain: panel.title, metric: best };
      })
      .slice(0, 9); // max 3x3 grid

    const cols = 3;
    const cellW = 350;
    const cellH = 70;
    const startY = 195;

    keyMetrics.forEach((item, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = 60 + col * cellW;
      const y = startY + row * cellH;

      // Domain label
      ctx.fillStyle = c.soft;
      ctx.font = c.font(12, 600);
      ctx.fillText(item.domain, x, y + 16);

      // Metric label + value
      ctx.fillStyle = c.ink;
      ctx.font = c.font(18, 600);
      const valueStr = item.metric.value !== null
        ? (item.metric.def.formatFn
          ? item.metric.def.formatFn(item.metric.value)
          : `${item.metric.value}${item.metric.def.unit ? ' ' + item.metric.def.unit : ''}`)
        : 'N/A';
      ctx.fillText(`${item.metric.def.label}: ${valueStr}`, x, y + 40);

      // Rank badge
      if (item.metric.value !== null) {
        const rankText = `#${item.metric.rank}/${item.metric.totalStates}`;
        const rankW = ctx.measureText(rankText).width;

        ctx.fillStyle = c.bar;
        if (ctx.roundRect) {
          ctx.beginPath();
          ctx.roundRect(x + 280 - rankW - 8, y + 25, rankW + 16, 22, 4);
          ctx.fill();
        }

        ctx.fillStyle = c.ink;
        ctx.font = c.figure(13, 700);
        ctx.fillText(rankText, x + 280 - rankW, y + 41);
      }
    });

    // Footer
    ctx.strokeStyle = c.rule;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(60, 560);
    ctx.lineTo(1140, 560);
    ctx.stroke();

    ctx.fillStyle = c.soft;
    ctx.font = c.font(18);
    ctx.fillText('indiandataproject.org/states/your-state', 60, 590);

    return canvas;
  }, [report]);

  const handleShare = useCallback(async () => {
    const canvas = generateCanvas();
    if (!canvas) return;

    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/png')
      );
      if (blob) {
        const file = new File([blob], `${report.state.id}-report-card.png`, { type: 'image/png' });
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: `${report.state.name} Report Card — Indian Data Project`,
            text: `${report.state.name} state report card across ${report.panels.filter((p) => p.dataAvailable).length} domains`,
          });
          setStatus('shared');
          setTimeout(() => setStatus('idle'), 1500);
          return;
        }
      }
    } catch (e) {
      if ((e as Error).name === 'AbortError') return;
    }

    const link = document.createElement('a');
    link.download = `${report.state.id}-report-card.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    setStatus('downloaded');
    setTimeout(() => setStatus('idle'), 1500);
  }, [generateCanvas, report]);

  return (
    <>
      <canvas ref={canvasRef} className="hidden" />
      <button
        onClick={handleShare}
        className="py-2 px-4 rounded-lg text-sm font-medium cursor-pointer transition-colors duration-150 whitespace-nowrap hover:border-[var(--positive)] hover:bg-[rgba(74,222,128,0.08)]"
        style={{
          background: status !== 'idle' ? 'var(--positive-dim)' : 'transparent',
          color: status !== 'idle' ? 'var(--positive)' : 'var(--text-secondary)',
          border: status !== 'idle' ? '1px solid var(--positive)' : '1px solid var(--rule)',
        }}
      >
        <span className="flex items-center gap-2">
          {status === 'idle' ? (
            <>
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                <path d="M4 8h8M8 4v8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
              Share
            </>
          ) : (
            <>
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                <path d="M3 8.5l3.5 3.5L13 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              {status === 'shared' ? 'Shared' : 'Downloaded'}
            </>
          )}
        </span>
      </button>
    </>
  );
}
