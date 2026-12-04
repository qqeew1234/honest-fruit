import { readFile, mkdir, writeFile } from 'node:fs/promises';

const json = JSON.parse(
  await readFile('C:/Users/qqeew/Projects/honest-fruit/dist/client/models.json', 'utf8'),
);

const dir = 'C:/Users/qqeew/Projects/honest-fruit/public/images';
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
    await writeFile(`${dir}/${m.id}.jpg`, buf);
    results.push(`${m.id}\tOK\t${buf.length}`);
  } catch (e) {
    results.push(`${m.id}\tERR\t${e.message}`);
  }
}
console.log(results.join('\n'));