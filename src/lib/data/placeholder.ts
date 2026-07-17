function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// Generates a self-contained SVG placeholder (offline, no broken images).
// Real royalty-free product photography should replace these before launch.
export function productImage(label: string, bg: string, variant = 0): string {
  const cx = [210, 300, 390][variant % 3];
  const cy = [230, 260, 230][variant % 3];
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='600' height='600'>
    <rect width='600' height='600' fill='${bg}'/>
    <circle cx='${cx}' cy='${cy}' r='130' fill='#C8743A' opacity='0.16'/>
    <text x='300' y='440' font-family='Georgia,serif' font-size='30' fill='#F4F0E8' text-anchor='middle'>${escapeXml(label)}</text>
    <text x='300' y='478' font-family='Arial,sans-serif' font-size='15' fill='#8A8478' text-anchor='middle'>DRIFTLINE</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
