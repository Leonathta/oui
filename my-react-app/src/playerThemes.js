/** Switch theme: set `theme` on a song entry, or change DEFAULT_PLAYER_THEME */
export const DEFAULT_PLAYER_THEME = "creamJazz";

export const PLAYER_THEME_CLASS = {
  olive: "snp-theme-olive",
  creamJazz: "snp-theme-cream-jazz",
  burgundy: "snp-theme-burgundy",
  dustyBlue: "snp-theme-dusty-blue",
  mustard: "snp-theme-mustard",
  dustyRose: "snp-theme-dusty-rose",
  crimson: "snp-theme-crimson",
};

export function getThemeClass(themeKey) {
  return PLAYER_THEME_CLASS[themeKey] ?? PLAYER_THEME_CLASS[DEFAULT_PLAYER_THEME];
}
