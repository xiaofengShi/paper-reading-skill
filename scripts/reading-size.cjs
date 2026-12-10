const { scanHtml } = require('./lib/offline-assets.cjs');

const mib = 1024 * 1024;
const displaySize = bytes => `${(bytes / mib).toFixed(2)} MiB`;

module.exports = function readingSizeWarning(output, html) {
  const bytes = Buffer.byteLength(html);
  if (bytes <= 5 * mib) return;

  const images = [];
  scanHtml(html, ({ name, attrs }) => {
    if (name !== 'img') return;
    const src = attrs.get('src')?.value ?? '';
    if (!/^data:image\//i.test(src)) return;
    const label = attrs.get('alt')?.value.trim() || `Embedded image ${images.length + 1}`;
    images.push({ label, bytes: Buffer.byteLength(src) });
  });
  const largest = images.sort((a, b) => b.bytes - a.bytes).slice(0, 3);
  return [
    `Large reading ${output} (${displaySize(bytes)}, above 5 MiB)`,
    ...largest.map(({ label, bytes }) => `  ${displaySize(bytes)}  ${label.replace(/\s+/g, ' ').slice(0, 120)}`),
  ].join('\n');
};
