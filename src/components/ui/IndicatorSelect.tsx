/** On phones the long list of indicators becomes one menu, so the chart is not pushed off the screen. */
export function IndicatorSelect({ items, value, onChange }: { items: { id: string; name: string }[]; value?: string; onChange: (id: string) => void }) {
  return (
    <label className="block font-semibold md:hidden">
      Indicator
      <select value={value} onChange={(e) => onChange(e.target.value)} className="field mt-1">
        {items.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
      </select>
    </label>
  );
}
