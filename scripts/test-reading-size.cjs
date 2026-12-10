const assert = require('node:assert/strict');
const test = require('node:test');
const readingSizeWarning = require('./reading-size.cjs');

const mib = 1024 * 1024;

test('the reading size advisory starts above 5 MiB', () => {
  const html = 'x'.repeat(5 * mib);
  assert.equal(readingSizeWarning('example.html', html), undefined);
  assert.match(readingSizeWarning('example.html', `${html}。`), /example\.html.*above 5 MiB/);
});

test('the advisory names the three images with the largest HTML contribution', () => {
  const image = (label, size) => `<img src="data:image/png;base64,${'A'.repeat(size * mib)}" alt="${label}">`;
  const html = [image('Method', 1), image('Overview', 2), image('Small inset', 0.75), image('Results', 1.5)].join('');
  const [summary, ...images] = readingSizeWarning('example.html', html).split('\n');
  assert.match(summary, /example\.html \(5\.25 MiB, above 5 MiB\)/);
  assert.deepEqual(images, [
    '  2.00 MiB  Overview',
    '  1.50 MiB  Results',
    '  1.00 MiB  Method',
  ]);
});
