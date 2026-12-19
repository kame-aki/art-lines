// 作品データ（src/content/works）の source を読み、画像を取得して src/assets/works に保存する。
//   npm run images                     まだない画像だけ取得
//   npm run images -- --force          すべて取り直す
//   npm run images -- vermeer/the-milkmaid   指定した作品だけ取り直す
import { createHash } from 'node:crypto';
import { access, glob, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import sharp from 'sharp';

const MAX_SIDE = 2800; // 保存する画像の長辺（px）。サイト全体を1GB以内に収めるため縮小する
const QUALITY = 88;
const WAIT_MS = 1500; // 相手のサーバーに負担をかけないよう、1件ごとに待つ
const RATIO_TOLERANCE = 0.06; // 画像と実物の縦横比がこれ以上違えば、別の絵や切り抜きを疑う
const USER_AGENT = 'art-lines-image-fetcher/0.1 (https://github.com/kame-aki/art-lines)';

const root = path.resolve(import.meta.dirname, '..');
const worksDir = path.join(root, 'src/content/works');
const assetsDir = path.join(root, 'src/assets/works');
const args = process.argv.slice(2);
const force = args.includes('--force');
const only = new Set(args.filter((a) => !a.startsWith('--')));

const exists = (file) => access(file).then(() => true, () => false);

async function request(url) {
  for (let attempt = 1; ; attempt++) {
    let reason;
    try {
      const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT }, signal: AbortSignal.timeout(180_000) });
      if (res.ok) return res;
      reason = `HTTP ${res.status}`;
      if (res.status !== 429 && res.status < 500) throw Object.assign(new Error(reason), { fatal: true });
    } catch (error) {
      if (error.fatal) throw new Error(`${error.message}: ${url}`);
      reason ??= error.message;
    }
    if (attempt === 4) throw new Error(`${reason}: ${url}`);
    await sleep(WAIT_MS * 4 ** attempt);
  }
}

/** source から、元画像のURLと確認用の情報を得る */
async function resolve(source) {
  if (source.type === 'nga') {
    // IIIF。元は2万px超なので、必要な大きさだけ受け取る
    return { url: `https://api.nga.gov/iiif/${source.uuid}/full/!${MAX_SIDE},${MAX_SIDE}/0/default.jpg` };
  }
  if (source.type === 'met') {
    const object = await (await request(`https://collectionapi.metmuseum.org/public/collection/v1/objects/${source.objectId}`)).json();
    if (!object.isPublicDomain || !object.primaryImage) throw new Error('Metで自由利用の画像として公開されていません');
    return { url: object.primaryImage };
  }
  const query = new URLSearchParams({
    action: 'query', format: 'json', formatversion: '2', prop: 'imageinfo',
    iiprop: 'url|sha1|extmetadata', iiextmetadatafilter: 'LicenseShortName', titles: `File:${source.file}`,
  });
  const info = (await (await request(`https://commons.wikimedia.org/w/api.php?${query}`)).json()).query.pages[0].imageinfo?.[0];
  if (!info) throw new Error(`Commonsにファイルがありません: ${source.file}`);
  const license = info.extmetadata?.LicenseShortName?.value;
  if (license !== 'Public domain' && license !== 'CC0') throw new Error(`Commonsの利用条件が変わっています: ${license}`);
  return { url: info.url, sha1: source.sha1 };
}

async function collect(id, work) {
  const { url, sha1 } = await resolve(work.source);
  const original = Buffer.from(await (await request(url)).arrayBuffer());
  const warnings = [];

  if (sha1 && createHash('sha1').update(original).digest('hex') !== sha1) {
    warnings.push('選んだ時とファイルの中身が違います（Commonsで差し替えられた可能性）');
  }

  const { data, info } = await sharp(original, { limitInputPixels: false })
    .autoOrient()
    .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: 'inside', withoutEnlargement: true })
    .toColorspace('srgb')
    .jpeg({ quality: QUALITY, mozjpeg: true })
    .toBuffer({ resolveWithObject: true });

  const real = work.sizeCm.width / work.sizeCm.height;
  const diff = Math.abs(info.width / info.height / real - 1);
  if (diff > RATIO_TOLERANCE) warnings.push(`縦横比が実物と${(diff * 100).toFixed(1)}%違います`);

  const file = path.join(assetsDir, `${id}.jpg`);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, data);
  return { text: `${info.width}×${info.height}px ${(data.length / 1e6).toFixed(1)}MB`, warnings };
}

const ids = (await Array.fromAsync(glob('*/*.json', { cwd: worksDir }))).map((f) => f.replace(/\.json$/, '').replaceAll('\\', '/')).sort();
for (const id of only) if (!ids.includes(id)) throw new Error(`作品データがありません: ${id}`);

const count = { ok: 0, skipped: 0 };
const problems = [];
for (const id of ids) {
  if (only.size ? !only.has(id) : !force && (await exists(path.join(assetsDir, `${id}.jpg`)))) {
    count.skipped++;
    continue;
  }
  const work = JSON.parse(await readFile(path.join(worksDir, `${id}.json`), 'utf8'));
  try {
    const { text, warnings } = await collect(id, work);
    count.ok++;
    console.log(`取得  ${work.title}  ${text}`);
    problems.push(...warnings.map((w) => `注意  ${work.title}（${id}）: ${w}`));
  } catch (error) {
    problems.push(`失敗  ${work.title}（${id}）: ${error.message}`);
    process.exitCode = 1;
  }
  await sleep(WAIT_MS);
}

const failed = problems.filter((p) => p.startsWith('失敗')).length;
console.log(`\n取得 ${count.ok}点、取得済み・対象外 ${count.skipped}点、失敗 ${failed}点`);
if (problems.length) console.log(problems.join('\n'));
