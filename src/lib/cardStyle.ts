/** Colours and fonts for the share images, read from the story's own palette. */
export interface CardStyle {
  ground: string; ink: string; mark: string; soft: string; rule: string; bar: string;
  font: (size: number, weight?: number) => string;
  figure: (size: number, weight?: number) => string;
}

function mix(a: string, b: string, share: number): string {
  const read = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const [x, y] = [read(a), read(b)];
  return `rgb(${x.map((v, i) => Math.round(v * share + y[i] * (1 - share))).join(' ')})`;
}

export function cardStyle(story?: string): CardStyle {
  const probe = document.createElement('i');
  if (story) probe.dataset.story = story;
  probe.hidden = true;
  document.body.append(probe);
  const css = getComputedStyle(probe);
  const read = (name: string) => css.getPropertyValue(name).trim();
  const [ground, ink, mark, body, display] = ['--ground', '--ink', '--mark', '--font-body', '--font-display'].map(read);
  probe.remove();
  return {
    ground, ink, mark,
    soft: mix(ink, ground, 0.78), rule: mix(ink, ground, 0.22), bar: mix(mark, ground, 0.3),
    font: (size, weight = 400) => `${weight} ${size}px ${body}`,
    figure: (size, weight = 800) => `${weight} ${size}px ${display}`,
  };
}
