/**
 * 色のテーマ。中身は src/styles/themes.css にある。
 * サイト全体の色を変えるときは siteTheme を書き換える。
 * 画家の展示室だけ変えるときは <Base theme="navy"> のように指定する。
 */
export const themes = ['sumi', 'charcoal', 'cool', 'green', 'navy', 'bordeaux', 'kuro', 'umber', 'sepia', 'beige'] as const;
export type Theme = (typeof themes)[number];

export const siteTheme: Theme = 'sumi';
