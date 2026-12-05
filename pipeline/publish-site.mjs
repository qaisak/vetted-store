// Copies the built site into a folder that is served as-is: a clone of github.com/qaisak/getskillshelf (GitHub Pages),
// or any folder used for a staging copy. The site is now more than one file: the page, its link-preview image, the
// pictures it loads as they scroll into view (img/), one small page per listing for link previews (l/), sitemap.xml, and
// checks.js (the full scan and Purpose Check details, which a listing page loads when it opens).
// Files in img/ and l/ that the build no longer makes are removed from the target, so it matches the build exactly.
// Usage: node pipeline/publish-site.mjs <target folder>
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const target = process.argv[2];
if (!target) { console.error('Usage: node pipeline/publish-site.mjs <target folder>'); process.exit(1); }
fs.mkdirSync(target, { recursive: true });

const copy = (from, to) => { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(from, to); };
copy(path.join(root, 'vetted-store.html'), path.join(target, 'index.html'));
if (fs.existsSync(path.join(root, 'assets/og.png'))) copy(path.join(root, 'assets/og.png'), path.join(target, 'og.png'));
copy(path.join(root, 'sitemap.xml'), path.join(target, 'sitemap.xml'));
copy(path.join(root, 'checks.js'), path.join(target, 'checks.js'));
let n = 4;
for (const dir of ['img', 'l']) {
  const from = path.join(root, dir), to = path.join(target, dir);
  const want = new Set(fs.readdirSync(from));
  fs.mkdirSync(to, { recursive: true });
  for (const f of fs.readdirSync(to)) if (!want.has(f)) fs.unlinkSync(path.join(to, f));
  for (const f of want) { copy(path.join(from, f), path.join(to, f)); n++; }
}
console.log(`Copied ${n} files to ${target}`);
