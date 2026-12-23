import { BUDGET_YEAR } from './budgetYear.ts';
import type { DomainId } from './topicConfig.ts';

export interface NavLink { to: string; label: string; short?: string }
export interface Story { id: DomainId; title: string; nav: NavLink[] }

const nav = (id: string, tool?: [path: string, label: string]): NavLink[] => [
  { to: `/${id}`, label: 'Story' },
  { to: `/${id}/explore`, label: 'Explore' },
  ...(tool ? [{ to: `/${id}/${tool[0]}`, label: tool[1] }] : []),
  { to: `/${id}/methodology`, label: 'Methodology', short: 'Methods' },
  { to: `/${id}/glossary`, label: 'Glossary' },
];

/** The eleven stories, in the order the site lists them. Colours are in src/styles/stories.css. */
export const STORIES: Story[] = [
  { id: 'budget', title: `Budget ${BUDGET_YEAR}`, nav: nav('budget', ['calculator', 'Your Share']) },
  { id: 'economy', title: 'Economic Survey 2025-26', nav: nav('economy', ['calculator', 'Your Cost']) },
  { id: 'rbi', title: 'RBI Data', nav: nav('rbi', ['calculator', 'EMI Calc']) },
  { id: 'states', title: 'State Finances', nav: nav('states', ['your-state', 'Your State']) },
  { id: 'census', title: 'Census & Demographics', nav: nav('census') },
  { id: 'education', title: 'Education', nav: nav('education') },
  { id: 'employment', title: 'Employment', nav: nav('employment') },
  { id: 'healthcare', title: 'Healthcare', nav: nav('healthcare') },
  { id: 'environment', title: 'Environment', nav: nav('environment') },
  { id: 'elections', title: 'Elections', nav: nav('elections') },
  { id: 'crime', title: 'Crime & Safety', nav: nav('crime') },
];

interface Section { title: string; home: string; nav: NavLink[] }

const OTHER: Section[] = [
  { title: 'Cross-Domain Insights', home: '/topics', nav: [{ to: '/topics', label: 'All Topics' }] },
  { title: 'Open Data', home: '/open-data', nav: [] },
  {
    title: 'For Journalists', home: '/for-journalists', nav: [
      { to: '/for-journalists', label: 'Overview' },
      { to: '/for-journalists/gallery', label: 'Gallery' },
      { to: '/for-journalists/story-kits', label: 'Story Kits' },
      { to: '/for-journalists/embed-builder', label: 'Embed Builder' },
    ],
  },
  {
    title: 'For Teachers', home: '/for-teachers', nav: [
      { to: '/for-teachers', label: 'Overview' },
      { to: '/for-teachers/lesson-plans', label: 'Lesson Plans' },
    ],
  },
  { title: 'Contribute', home: '/contribute', nav: [] },
];

const under = (path: string, base: string) => path === base || path.startsWith(`${base}/`);

/** Which story a path belongs to. Embeds count, so an embedded chart wears its story's colours. */
export function storyForPath(path: string): Story | undefined {
  const p = path.replace(/^\/embed(?=\/)/, '');
  return STORIES.find((s) => under(p, `/${s.id}`));
}

export function sectionForPath(path: string): Section | undefined {
  const story = storyForPath(path);
  if (story) return { title: story.title, home: `/${story.id}`, nav: story.nav };
  return OTHER.find((s) => under(path, s.home));
}
