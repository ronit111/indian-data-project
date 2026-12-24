import { useLayoutEffect } from 'react';
import { storyForPath } from '../lib/stories.ts';

/** Dress the whole page, the phone's browser bar included, in the current story's colours. */
export function useStoryColours(pathname: string) {
  useLayoutEffect(() => {
    const root = document.documentElement;
    const story = storyForPath(pathname);
    if (story) root.dataset.story = story.id;
    else delete root.dataset.story;
    const ground = getComputedStyle(root).getPropertyValue('--ground').trim();
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', ground);
  }, [pathname]);
}
