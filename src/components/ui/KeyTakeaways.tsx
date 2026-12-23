export interface TakeawayPill {
  value: string;
  label: string;
  sectionId: string;
}

/** Four figures under the opening. Each one jumps to the section that explains it. */
export function KeyTakeaways({ pills }: { pills: TakeawayPill[] }) {
  const scrollTo = (sectionId: string) => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(sectionId)?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <div className="takeaways">
      {pills.map((pill, i) => (
        <button key={pill.sectionId + i} type="button" onClick={() => scrollTo(pill.sectionId)}>
          <span className="takeaway-value">{pill.value}</span>
          <span className="takeaway-label">{pill.label}</span>
        </button>
      ))}
    </div>
  );
}
