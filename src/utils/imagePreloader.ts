const PRELOAD_IMAGE_URLS: string[] = [
  // Backgrounds
  '/assets/backgrounds/title_bg.png',
  '/assets/backgrounds/bg_chapter1.png',
  '/assets/backgrounds/bg_chapter2.png',
  '/assets/backgrounds/bg_chapter3.png',
  '/assets/backgrounds/bg_chapter4.png',

  // 8 Limited 5★ Main Characters (Cut-in 2D Art + Pixel Sprites)
  '/assets/characters/luciana_cutin.png',
  '/assets/characters/luciana_pixel.png',
  '/assets/characters/caleb_cutin.png',
  '/assets/characters/caleb_pixel.png',
  '/assets/characters/sylphia_cutin.png',
  '/assets/characters/sylphia_pixel.png',
  '/assets/characters/fenris_cutin.png',
  '/assets/characters/fenris_pixel.png',
  '/assets/characters/vulcan_cutin.png',
  '/assets/characters/vulcan_pixel.png',
  '/assets/characters/electra_cutin.png',
  '/assets/characters/electra_pixel.png',
  '/assets/characters/serena_cutin.png',
  '/assets/characters/serena_pixel.png',
  '/assets/characters/mordred_cutin.png',
  '/assets/characters/mordred_pixel.png',

  // 8 New Standard 5★ & 4★ Characters (Cut-in 2D Art + Pixel Sprites)
  '/assets/characters/aurelia_cutin.png',
  '/assets/characters/aurelia_pixel.png',
  '/assets/characters/orion_cutin.png',
  '/assets/characters/orion_pixel.png',
  '/assets/characters/gustav_cutin.png',
  '/assets/characters/gustav_pixel.png',
  '/assets/characters/lilith_cutin.png',
  '/assets/characters/lilith_pixel.png',
  '/assets/characters/roland_cutin.png',
  '/assets/characters/roland_pixel.png',
  '/assets/characters/mia_cutin.png',
  '/assets/characters/mia_pixel.png',
  '/assets/characters/timmy_cutin.png',
  '/assets/characters/timmy_pixel.png',
  '/assets/characters/vesper_cutin.png',
  '/assets/characters/vesper_pixel.png',

  // 4 Chapter Bosses
  '/assets/enemies/boss_valerian.png',
  '/assets/enemies/boss_sylvanus.png',
  '/assets/enemies/boss_omega.png',
  '/assets/enemies/boss_malakor.png',

  // Fantasy UI Textures, Frames & Icons
  '/assets/ui/tex_astral_stone.png',
  '/assets/ui/tex_grimoire_parchment.png',
  '/assets/ui/btn_primary_gold.png',
  '/assets/ui/btn_secondary_arcane.png',
  '/assets/ui/btn_ultimate_orb.png',
  '/assets/ui/frame_panel_ornate.png',
  '/assets/ui/frame_card_5star.png',
  '/assets/ui/frame_card_4star.png',
  '/assets/ui/icon_gold_coin.png',
  '/assets/ui/icon_soul_shard.png',
  '/assets/ui/icon_skill_tome.png',
  '/assets/ui/icon_astral_gem.png',
  '/assets/ui/icon_grimoire_codex.png',
  '/assets/ui/icon_idle_chest.png',
  '/assets/ui/icon_battle_crest.png',
  '/assets/ui/icon_summon_ticket.png',
];

let preloadStarted = false;
const retainedImages: HTMLImageElement[] = [];

/**
 * Preloads all game character, background, boss, and UI images into browser cache
 * right from the Title Screen so Cut-ins and modals open instantaneously with zero delay.
 */
export function preloadGameImages(): void {
  if (preloadStarted || typeof window === 'undefined' || typeof Image === 'undefined') return;
  preloadStarted = true;

  PRELOAD_IMAGE_URLS.forEach((url) => {
    const img = new Image();
    img.decoding = 'async';
    img.src = url.startsWith('/') ? `.${url}` : url;
    retainedImages.push(img);
  });
}
