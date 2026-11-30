// Stable shortest-column placement in input order; ties resolve left-to-right.
export function placeCards(heights, columns, width, gap) {
  const bottoms = Array(columns).fill(0);
  const cardWidth = (width - gap * (columns - 1)) / columns;
  const positions = heights.map(height => {
    const column = bottoms.indexOf(Math.min(...bottoms));
    const top = bottoms[column];
    bottoms[column] += height + gap;
    return { left: column * (cardWidth + gap), top };
  });
  return {positions, cardWidth, height: Math.max(0, ...bottoms) - (heights.length ? gap : 0)};
}
