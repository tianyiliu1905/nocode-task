// Use the release's exporter so widths, masks, authored resting poses, and
// both transitions of stateful icons follow the original Lottie geometry.
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const directory = process.argv[2];
const { dotLottieToSvg } = await import(pathToFileURL(join(directory, 'svg.mjs')));
const { icons } = JSON.parse(await readFile(join(directory, 'catalog.json'), 'utf8'));
const options = { style: 'outline', color: 'currentColor', motion: 'light', trigger: 'js' };
const { outlineWeight: noCodeWeight, initialStates } = JSON.parse(await readFile(join(directory, 'style.json'), 'utf8'));

for (const icon of icons) {
  const bytes = await readFile(join(directory, icon.id + '.lottie'));
  for (const [weight, prefix, extension] of [
    [noCodeWeight, 'nocode_', '.svg'],
    [2, 'original_', '.original.svg'],
  ]) {
    try {
      const svg = await dotLottieToSvg(icon, bytes, {
        ...options, id: prefix + icon.id, weight, state: initialStates[icon.id],
      });
      await writeFile(join(directory, icon.id + extension), svg);
    } catch (cause) {
      throw new Error(`Could not export ${icon.id} at weight ${weight}`, { cause });
    }
  }
}
