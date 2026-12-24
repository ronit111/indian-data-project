import { StoryEnd } from '../ui/StoryEnd.tsx';

export function CTASection() {
  return (
    <StoryEnd
      domain="budget"
      actions={[
        { to: '/budget/calculator', label: 'Find Your Share', note: 'Enter your income. See exactly where your tax rupees go across Defence, Education, Health, and every ministry.' },
        { to: '/budget/explore', label: 'Data Explorer', note: 'Full dataset. Sortable tables, scheme-level breakdowns, per-capita numbers. Export to CSV.' },
      ]}
    />
  );
}
