import { readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, test } from 'vitest';

import { loadIndex } from '../data/loaders';

function colorScalePropsFromEuPage() {
  const mdx = readFileSync(path.resolve('src/content/indices/eu.mdx'), 'utf8');
  const tag = mdx.match(/<ColorScale\b[\s\S]*?\/>/);
  if (!tag) {
    throw new Error('EU index page is missing a ColorScale');
  }
  return Object.fromEntries(
    [...tag[0].matchAll(/(\w+)=(?:\{([^}]+)\}|"([^"]+)")/g)].map((match) => {
      if (match[2] === 'true') return [match[1], true];
      if (match[2] === 'false') return [match[1], false];
      if (match[2] !== undefined) return [match[1], match[2]];
      return [match[1], match[3]];
    })
  );
}

// Same category/color dedupe as ColorScale.astro.
function colorScaleLabels(index, variant) {
  let rows = loadIndex(index).filter((row) => row.category);
  if (variant) {
    rows = rows.filter((row) => row.variant === variant);
  }
  const seen = new Set();
  const labels = [];
  for (const row of rows) {
    const key = `${row.category}_${row.hex}`;
    if (seen.has(key)) continue;
    seen.add(key);
    labels.push(row.category);
  }
  return labels;
}

test('EU color scale lists each category once', () => {
  const props = colorScalePropsFromEuPage();
  const labels = colorScaleLabels(props.index, props.variant);

  expect(labels).toEqual([
    'Good',
    'Fair',
    'Moderate',
    'Poor',
    'Very Poor',
    'Extremely Poor',
  ]);
  expect(new Set(labels.map((label) => label.toLowerCase())).size).toBe(
    labels.length
  );
});
