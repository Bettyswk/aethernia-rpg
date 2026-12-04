const PRELOAD_IMAGE_URLS: string[] = [
  // Patch 1.2 Cover & Backgrounds
  '/assets/ui/patch_1_2_cover.png',
  '/assets/backgrounds/title_bg.png',
  '/assets/backgrounds/bg_chapter1.png',
  '/assets/backgrounds/bg_chapter2.png',
  '/assets/backgrounds/bg_chapter3.png',
  '/assets/backgrounds/bg_chapter4.png',

  // MYTHIC Limited Heroes (Astrea & Sirius) + Ver 1.3 Banners & Backgrounds
  '/assets/characters/astrea_cutin.png',
  '/assets/characters/astrea_pixel.png',
  '/assets/weapons/wpn_astrea.png',
  '/assets/ui/banner_astrea.png',
  '/assets/characters/sirius_cutin.png',
  '/assets/characters/sirius_pixel.png',
  '/assets/weapons/wpn_sirius.png',
  '/assets/ui/banner_sirius.png',
  '/assets/ui/banner_parallel_rift.png',
  '/assets/ui/banner_story_ch8.png',
  '/assets/ui/banner_aurora_quest.png',
  '/assets/ui/banner_gem_market.png',
  '/assets/backgrounds/bg_abyssal_trench.png',
  '/assets/backgrounds/bg_chronos_tower.png',
  '/assets/backgrounds/bg_shattered_mirror_p1.png',
  '/assets/backgrounds/bg_shattered_mirror_p2.png',
  '/assets/backgrounds/bg_gem_market.png',
  '/assets/backgrounds/bg_parallel_rift.png',
  '/assets/backgrounds/bg_observatory_lounge.png',
  '/assets/backgrounds/bg_blank_horizon.png',

  // 8 Limited 5★ Main Characters (Cut-in 2D Art + Sprites)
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

  // 8 New Standard 5★ & 4★ Characters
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
  // 5 Expansion Heroes (Cassandra, Seraphine, Raven, Kyle, Lyra)
  '/assets/characters/cassandra_cutin.png',
  '/assets/characters/cassandra_pixel.png',
  '/assets/characters/seraphine_cutin.png',
  '/assets/characters/seraphine_pixel.png',
  '/assets/characters/raven_cutin.png',
  '/assets/characters/raven_pixel.png',
  '/assets/characters/kyle_cutin.png',
  '/assets/characters/kyle_pixel.png',
  '/assets/characters/lyra_cutin.png',
  '/assets/characters/lyra_pixel.png',
  // 4 Event Heroes (Iris, Lorelei, Aurora, Kai)
  '/assets/characters/iris_cutin.png',
  '/assets/characters/iris_pixel.png',
  '/assets/characters/lorelei_cutin.png',
  '/assets/characters/lorelei_pixel.png',
  '/assets/characters/aurora_cutin.png',
  '/assets/characters/aurora_pixel.png',
  '/assets/characters/kai_cutin.png',
  '/assets/characters/kai_pixel.png',

  // 4 Chapter Bosses + 2 Endgame Bosses + 4 Chapter Mobs
  '/assets/enemies/boss_valerian.png',
  '/assets/enemies/boss_sylvanus.png',
  '/assets/enemies/boss_omega.png',
  '/assets/enemies/boss_malakor.png',
  '/assets/enemies/boss_tower_warden.png',
  '/assets/enemies/boss_astral_dragon.png',
  '/assets/enemies/mob_void_slime.png',
  '/assets/enemies/mob_thorn_wolf.png',
  '/assets/enemies/mob_steam_automaton.png',
  '/assets/enemies/mob_moon_wraith.png',

  // 8 Signature 5★ Weapons
  '/assets/weapons/wpn_luciana.png',
  '/assets/weapons/wpn_caleb.png',
  '/assets/weapons/wpn_sylphia.png',
  '/assets/weapons/wpn_fenris.png',
  '/assets/weapons/wpn_vulcan.png',
  '/assets/weapons/wpn_electra.png',
  '/assets/weapons/wpn_serena.png',
  '/assets/weapons/wpn_mordred.png',
  '/assets/weapons/wpn_cassandra.png',
  '/assets/weapons/wpn_seraphine.png',
  '/assets/weapons/wpn_raven.png',
  '/assets/weapons/wpn_kyle.png',
  '/assets/weapons/wpn_lyra.png',
  '/assets/weapons/wpn_iris.png',
  '/assets/weapons/wpn_lorelei.png',
  '/assets/weapons/wpn_aurora.png',
  '/assets/weapons/wpn_kai.png',

  // Fantasy UI Textures, Frames, NPC & World Map
  '/assets/ui/npc_merchant.png',
  '/assets/ui/world_map.png',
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
  // Match-3 Event Gems & Festival Token
  '/assets/icons/gem_fire.png',
  '/assets/icons/gem_ice.png',
  '/assets/icons/gem_wind.png',
  '/assets/icons/gem_lightning.png',
  '/assets/icons/gem_light.png',
  '/assets/icons/gem_dark.png',
  '/assets/icons/gem_bomb.png',
  '/assets/icons/gem_rainbow.png',
  '/assets/icons/icon_event_token.png',

  // 20 F2P Weapons (10 × 3★ + 10 × 4★ across 5 Weapon Types)
  '/assets/weapons/wpn_3_gs_iron.png',
  '/assets/weapons/wpn_3_gs_hammer.png',
  '/assets/weapons/wpn_3_blade_steel.png',
  '/assets/weapons/wpn_3_blade_dagger.png',
  '/assets/weapons/wpn_3_pole_iron.png',
  '/assets/weapons/wpn_3_pole_halberd.png',
  '/assets/weapons/wpn_3_ranged_bow.png',
  '/assets/weapons/wpn_3_ranged_pistol.png',
  '/assets/weapons/wpn_3_cat_wand.png',
  '/assets/weapons/wpn_3_cat_book.png',
  '/assets/weapons/wpn_4_gs_knight.png',
  '/assets/weapons/wpn_4_gs_axe.png',
  '/assets/weapons/wpn_4_blade_rapier.png',
  '/assets/weapons/wpn_4_blade_obsidian.png',
  '/assets/weapons/wpn_4_pole_lance.png',
  '/assets/weapons/wpn_4_pole_glaive.png',
  '/assets/weapons/wpn_4_ranged_longbow.png',
  '/assets/weapons/wpn_4_ranged_rifle.png',
  '/assets/weapons/wpn_4_cat_lantern.png',
  '/assets/weapons/wpn_4_cat_grimoire.png',

  // 9 Gacha & Event Banner Backgrounds
  '/assets/ui/banner_cassandra.png',
  '/assets/ui/banner_seraphine.png',
  '/assets/ui/banner_raven.png',
  '/assets/ui/banner_iris.png',
  '/assets/ui/banner_lorelei.png',
  '/assets/ui/banner_aurora.png',
  '/assets/ui/banner_weapon.png',
  '/assets/ui/banner_standard.png',
  '/assets/ui/banner_event_match3.png',
];

let preloadStarted = false;
let loadedCount = 0;
const retainedImages: HTMLImageElement[] = [];
const progressListeners = new Set<(pct: number) => void>();

export function getPreloadProgress(): number {
  if (PRELOAD_IMAGE_URLS.length === 0) return 100;
  return Math.min(100, Math.round((loadedCount / PRELOAD_IMAGE_URLS.length) * 100));
}

export function subscribePreloadProgress(listener: (pct: number) => void): () => void {
  progressListeners.add(listener);
  listener(getPreloadProgress());
  return () => progressListeners.delete(listener);
}

/**
 * Preloads all game character, background, boss, and UI images into browser cache
 * right from startup while emitting live 0-100% progress for AstralLoader.
 */
export function preloadGameImages(): void {
  if (preloadStarted || typeof window === 'undefined' || typeof Image === 'undefined') return;
  preloadStarted = true;

  const notify = () => {
    const pct = getPreloadProgress();
    progressListeners.forEach((cb) => cb(pct));
  };

  PRELOAD_IMAGE_URLS.forEach((url) => {
    const img = new Image();
    img.decoding = 'async';
    const done = () => {
      loadedCount += 1;
      notify();
    };
    img.onload = done;
    img.onerror = done;
    img.src = url.startsWith('/') ? `.${url}` : url;
    retainedImages.push(img);
  });
}
