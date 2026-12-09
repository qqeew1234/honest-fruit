import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const modelsJsonPath = fileURLToPath(new URL('../dist/client/models.json', import.meta.url));
const json = JSON.parse(await readFile(modelsJsonPath, 'utf8'));

const dir = fileURLToPath(new URL('../public/images', import.meta.url));
await mkdir(dir, { recursive: true });

const ogImage = (html) =>
  (html.match(/<meta[^>]+property=["']og:image["'][^>]*content=["']([^"']+)["']/i) || [])[1] ||
  (html.match(/<meta[^>]+content=["']([^"']+)["'][^>]*property=["']og:image["']/i) || [])[1] ||
  null;

const results = [];
for (const m of json.models) {
  const news = m.sources.find((s) => s.url.includes('apple.com/newsroom'));
  if (!news) {
    results.push(`${m.id}\tNO_NEWSROOM`);
    continue;
  }
  try {
    const page = await fetch(news.url, { redirect: 'follow' });
    const html = await page.text();
    const og = ogImage(html);
    if (!og) {
      results.push(`${m.id}\tNO_OG`);
      continue;
    }
    const img = await fetch(og, { redirect: 'follow' });
    if (!img.ok) {
      results.push(`${m.id}\tIMG_${img.status}`);
      continue;
    }
    const buf = Buffer.from(await img.arrayBuffer());
    // 표시 크기(220px CSS)의 2배 여유인 최대폭 880px로 줄여 저장한다(확장자는 .jpg 유지).
    const processed = await sharp(buf).rotate().resize({ width: 880, withoutEnlargement: true }).jpeg({ quality: 84 }).toBuffer();
    await writeFile(`${dir}/${m.id}.jpg`, processed);
    results.push(`${m.id}\tOK\t${buf.length}->${processed.length}`);
  } catch (e) {
    results.push(`${m.id}\tERR\t${e.message}`);
  }
}
console.log(results.join('\n'));