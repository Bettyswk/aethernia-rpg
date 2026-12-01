/**
 * Centralized registry of upcoming 20 art assets (Enemies/Bosses, 5★ Signature Weapons, UI).
 * All UI & Phaser consumers automatically fall back to crisp procedural graphics or icons
 * via onError / hasLoadedTexture() until each PNG is placed in public/assets/.
 */
export const UPCOMING_ENEMY_SPRITES = {
  mob_void_slime: '/assets/enemies/mob_void_slime.png',
  mob_thorn_wolf: '/assets/enemies/mob_thorn_wolf.png',
  mob_steam_automaton: '/assets/enemies/mob_steam_automaton.png',
  mob_moon_wraith: '/assets/enemies/mob_moon_wraith.png',
  boss_valerian: '/assets/enemies/boss_valerian.png',
  boss_sylvanus: '/assets/enemies/boss_sylvanus.png',
  boss_omega: '/assets/enemies/boss_omega.png',
  boss_malakor: '/assets/enemies/boss_malakor.png',
  boss_tower_warden: '/assets/enemies/boss_tower_warden.png',
  boss_astral_dragon: '/assets/enemies/boss_astral_dragon.png',
} as const;

export const UPCOMING_WEAPON_ICONS: Record<string, string> = {
  wpn_luciana_5: '/assets/weapons/wpn_luciana.png',
  wpn_caleb_5: '/assets/weapons/wpn_caleb.png',
  wpn_sylphia_5: '/assets/weapons/wpn_sylphia.png',
  wpn_fenris_5: '/assets/weapons/wpn_fenris.png',
  wpn_vulcan_5: '/assets/weapons/wpn_vulcan.png',
  wpn_electra_5: '/assets/weapons/wpn_electra.png',
  wpn_serena_5: '/assets/weapons/wpn_serena.png',
  wpn_mordred_5: '/assets/weapons/wpn_mordred.png',
  wpn_cassandra_5: '/assets/weapons/wpn_cassandra.png',
  wpn_seraphine_5: '/assets/weapons/wpn_seraphine.png',
  wpn_raven_5: '/assets/weapons/wpn_raven.png',
  wpn_kyle_4: '/assets/weapons/wpn_kyle.png',
  wpn_lyra_4: '/assets/weapons/wpn_lyra.png',
};

export const UPCOMING_UI_ASSETS = {
  npcMerchant: '/assets/ui/npc_merchant.png',
  worldMap: '/assets/ui/world_map.png',
} as const;

export const UPCOMING_MC_ASSETS = {
  malePortrait: '/assets/mc/mc_male_portrait.png',
  femalePortrait: '/assets/mc/mc_female_portrait.png',
  maleSprite: '/assets/mc/mc_male_sprite.png',
  femaleSprite: '/assets/mc/mc_female_sprite.png',
} as const;

export const UPCOMING_MAP_PROPS = {
  tree: '/assets/map/prop_tree.png',
  ruin: '/assets/map/prop_ruin.png',
  chest: '/assets/map/prop_chest.png',
  anchor: '/assets/map/prop_anchor.png',
  crystal: '/assets/map/prop_crystal.png',
  shrine: '/assets/map/prop_shrine.png',
} as const;

export const UPCOMING_UI_TEXTURES = {
  slate: '/assets/ui_textures/tex_slate.png',
  astral: '/assets/ui_textures/tex_astral.png',
  frame5Star: '/assets/ui_textures/frame_5star.png',
  frame4Star: '/assets/ui_textures/frame_4star.png',
} as const;

export const UPCOMING_HUD_ICONS = {
  gold: '/assets/icons/icon_gold.png',
  gem: '/assets/icons/icon_gem.png',
  soulShard: '/assets/icons/icon_soul_shard.png',
  ticketStd: '/assets/icons/icon_ticket_std.png',
  ticketLim: '/assets/icons/icon_ticket_lim.png',
  starlightDust: '/assets/icons/icon_starlight_dust.png',
  relicEssence: '/assets/icons/icon_relic_essence.png',
  battle: '/assets/icons/icon_battle.png',
  explore: '/assets/icons/icon_explore.png',
  summon: '/assets/icons/icon_summon.png',
  heroes: '/assets/icons/icon_heroes.png',
  bag: '/assets/icons/icon_bag.png',
  shop: '/assets/icons/icon_shop.png',
  events: '/assets/icons/icon_events.png',
} as const;

/** 12 Artifact Icons across the 2 core sets (Solarion Flame & Astral Storm) + graceful fallback for others. */
export const UPCOMING_ARTIFACT_ICONS: Record<string, string> = {
  solarion_flame_head: '/assets/artifacts/art_sol_head.png',
  solarion_flame_hands: '/assets/artifacts/art_sol_hands.png',
  solarion_flame_body: '/assets/artifacts/art_sol_body.png',
  solarion_flame_feet: '/assets/artifacts/art_sol_feet.png',
  solarion_flame_relic: '/assets/artifacts/art_sol_relic.png',
  solarion_flame_weapon: '/assets/artifacts/art_sol_weapon.png',
  astral_storm_head: '/assets/artifacts/art_ast_head.png',
  astral_storm_hands: '/assets/artifacts/art_ast_hands.png',
  astral_storm_body: '/assets/artifacts/art_ast_body.png',
  astral_storm_feet: '/assets/artifacts/art_ast_feet.png',
  astral_storm_relic: '/assets/artifacts/art_ast_relic.png',
  astral_storm_weapon: '/assets/artifacts/art_ast_weapon.png',
  glacial_bastion_head: '/assets/artifacts/art_frost_head.png',
  glacial_bastion_hands: '/assets/artifacts/art_frost_hands.png',
  glacial_bastion_body: '/assets/artifacts/art_frost_body.png',
  glacial_bastion_feet: '/assets/artifacts/art_frost_feet.png',
  glacial_bastion_relic: '/assets/artifacts/art_frost_relic.png',
  glacial_bastion_weapon: '/assets/artifacts/art_frost_weapon.png',
  void_stalker_head: '/assets/artifacts/art_void_head.png',
  void_stalker_hands: '/assets/artifacts/art_void_hands.png',
  void_stalker_body: '/assets/artifacts/art_void_body.png',
  void_stalker_feet: '/assets/artifacts/art_void_feet.png',
  void_stalker_relic: '/assets/artifacts/art_void_relic.png',
  void_stalker_weapon: '/assets/artifacts/art_void_weapon.png',
};

export function getArtifactIconPath(setId: string, slot: string): string {
  return UPCOMING_ARTIFACT_ICONS[`${setId}_${slot}`] ?? `/assets/artifacts/art_${setId}_${slot}.png`;
}

/** Maps chapter (1..4) to its upcoming mob sprite key for BattleScene automatic pickup. */
export function getMobSpriteKeyForChapter(chapter: 1 | 2 | 3 | 4): keyof typeof UPCOMING_ENEMY_SPRITES {
  if (chapter === 1) return 'mob_void_slime';
  if (chapter === 2) return 'mob_thorn_wolf';
  if (chapter === 3) return 'mob_steam_automaton';
  return 'mob_moon_wraith';
}
