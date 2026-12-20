import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { themes } from './lib/theme';

// 画家のグループ（バロック、印象派など）。画家一覧はこの order の順に並ぶ
const movements = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/movements' }),
  schema: z.object({
    name: z.string(),
    nameEn: z.string(),
    // 時代（1600–1750 など）
    period: z.string(),
    // 見出しの下に添える一行の解説
    lead: z.string(),
    order: z.number(),
    // 画家一覧でのグループの背景色。src/styles/themes.css のテーマ名
    theme: z.enum(themes),
    // グループの背景の演出。spotlight：左上から光が差し、見出しの文字が右へ行くほど闇に沈む
    effect: z.enum(['spotlight']).optional(),
  }),
});

const artists = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/artists' }),
  schema: z.object({
    name: z.string(),
    // 画家の出身の言語での名前。画家一覧のバナーに出す
    nameNative: z.string(),
    // nameNative の言語（nl、fr など）
    lang: z.string(),
    nameEn: z.string(),
    born: z.number(),
    died: z.number(),
    place: z.string(),
    movement: reference('movements'),
    status: z.enum(['open', 'coming']),
    summary: z.string(),
    // 画家の名前に使うフォント。src/styles/fonts.css で読み込んだもの
    font: z.string(),
    // 画家一覧のバナー
    banner: z.object({
      work: reference('works'),
      // cover：絵を横幅いっぱいに敷く。placed：絵を縮めて置き、端をまわりへ溶かす
      layout: z.enum(['cover', 'placed']).default('cover'),
      // 絵のどこを見せるか（CSS の object-position）。縦が 0% で上端、100% で下端
      // placed のときは、絵をバナーのどこに置くか。横が 0% で左端、100% で右端
      position: z.string(),
      // 拡大する倍率。position の点を中心に拡大する。名前を絵の空いたところに置きたいときに使う
      // placed のときは、絵の高さがバナーの高さの何倍か
      zoom: z.number().min(1).default(1),
      // placed のとき、絵の幅をバナーの幅の割合で決める（50% など）。書くと zoom の代わりにこちらを使う
      width: z.string().regex(/^\d+(\.\d+)?%$/).optional(),
      // placed のとき、PC幅（768px以上）でだけ使う position と width。スマホとPCで構図を変えたいときに使う
      wide: z.object({ position: z.string(), width: z.string().regex(/^\d+(\.\d+)?%$/) }).optional(),
      // （wide.width は 100% を超えてもよい。はみ出した分はバナーの左右の端で溶かす）
      // placed のとき、絵の上下をぼかす強さ。1 で標準、小さいほどぼかしが薄く、絵の上下まではっきり見える
      fade: z.number().gt(0).max(1).default(1),
      // placed のとき、絵のまわりを塗る色。省略するとグループの背景がそのまま見える
      fill: z.string().optional(),
      // 名前を置く場所
      place: z.enum(['top-left', 'top-right', 'bottom-left', 'bottom-right']),
      // 名前の色。light は暗い絵の上、dark は明るい絵の上
      tone: z.enum(['light', 'dark']),
    }),
    chapters: z.array(z.object({ id: z.string(), title: z.string() })),
  }),
});

const works = defineCollection({
  loader: glob({ pattern: '*/*.json', base: './src/content/works' }),
  schema: z.object({
    artist: reference('artists'),
    chapter: z.string(),
    order: z.number(),
    title: z.string(),
    titleEn: z.string(),
    year: z.string(),
    medium: z.string(),
    sizeCm: z.object({ height: z.number(), width: z.number() }),
    museum: z.string(),
    city: z.string(),
    note: z.string().optional(),
    rights: z.object({
      // free: 自由に使える / noncommercial: 非営利のみ / commons: 所蔵館は自由利用を認めておらず、Commonsの表記による
      level: z.enum(['free', 'noncommercial', 'commons']),
      terms: z.string(),
      credit: z.string(),
      // 所蔵館の公式ページや公式データで利用条件を確認したか
      confirmed: z.boolean(),
    }),
    source: z.discriminatedUnion('type', [
      z.object({ type: z.literal('commons'), file: z.string(), sha1: z.string(), from: z.string() }),
      z.object({ type: z.literal('met'), objectId: z.number() }),
      z.object({ type: z.literal('nga'), objectId: z.number(), uuid: z.string() }),
    ]),
  }),
});

export const collections = { movements, artists, works };
