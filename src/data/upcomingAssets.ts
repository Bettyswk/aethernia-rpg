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
  wpn_astrea: '/assets/weapons/wpn_astrea.png',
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
  wpn_iris_5: '/assets/weapons/wpn_iris.png',
  wpn_lorelei_5: '/assets/weapons/wpn_lorelei.png',
  wpn_aurora_5: '/assets/weapons/wpn_aurora.png',
  wpn_kai_4: '/assets/weapons/wpn_kai.png',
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
  gem: '/assets/icons/icon_stargem.png',
  soulShard: '/assets/icons/icon_shard.png',
  ticketStd: '/assets/icons/ticket_astral.png',
  ticketLim: '/assets/icons/ticket_eclipse.png',
  starlightDust: '/assets/icons/icon_dust.png',
  relicEssence: '/assets/icons/icon_essence.png',
  battle: '/assets/ui/icon_battle_crest.png',
  explore: '/assets/map/prop_anchor.png',
  summon: '/assets/ui/icon_summon_ticket.png',
  heroes: '/assets/icons/icon_tome.png',
  bag: '/assets/icons/icon_chest.png',
  shop: '/assets/icons/icon_shop.png',
  events: '/assets/icons/icon_trophy.png',
} as const;

/** 24 Real Artifact Icons mapped 1:1 to public/assets/artifacts/ across all 4 core & expansion sets. */
export const UPCOMING_ARTIFACT_ICONS: Record<string, string> = {
  solarion_flame_head: '/assets/artifacts/art_solar_crown.png',
  solarion_flame_hands: '/assets/artifacts/art_solar_ring.png',
  solarion_flame_body: '/assets/artifacts/art_solar_pendant.png',
  solarion_flame_feet: '/assets/artifacts/art_solar_earring.png',
  solarion_flame_relic: '/assets/artifacts/art_solar_compass.png',
  solarion_flame_weapon: '/assets/artifacts/art_solar_hourglass.png',
  astral_storm_head: '/assets/artifacts/art_astral_amulet.png',
  astral_storm_hands: '/assets/artifacts/art_astral_ring.png',
  astral_storm_body: '/assets/artifacts/art_astral_brooch.png',
  astral_storm_feet: '/assets/artifacts/art_astral_vial.png',
  astral_storm_relic: '/assets/artifacts/art_astral_orb.png',
  astral_storm_weapon: '/assets/artifacts/art_astral_charm.png',
  glacial_bastion_head: '/assets/artifacts/art_frost_crown.png',
  glacial_bastion_hands: '/assets/artifacts/art_frost_ring.png',
  glacial_bastion_body: '/assets/artifacts/art_frost_pendant.png',
  glacial_bastion_feet: '/assets/artifacts/art_frost_earring.png',
  glacial_bastion_relic: '/assets/artifacts/art_frost_compass.png',
  glacial_bastion_weapon: '/assets/artifacts/art_frost_hourglass.png',
  void_stalker_head: '/assets/artifacts/art_void_crown.png',
  void_stalker_hands: '/assets/artifacts/art_void_ring.png',
  void_stalker_body: '/assets/artifacts/art_void_pendant.png',
  void_stalker_feet: '/assets/artifacts/art_void_earring.png',
  void_stalker_relic: '/assets/artifacts/art_void_orb.png',
  void_stalker_weapon: '/assets/artifacts/art_void_charm.png',
};

export function getArtifactIconPath(setId: string, slot: string): string {
  return UPCOMING_ARTIFACT_ICONS[`${setId}_${slot}`] ?? `/assets/artifacts/art_${setId}_${slot}.png`;
}

/** Maps chapter (1..8) to its mob sprite key for BattleScene & ExplorationScene automatic pickup. */
export function getMobSpriteKeyForChapter(
  chapter: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8,
): keyof typeof UPCOMING_ENEMY_SPRITES {
  if (chapter === 1) return 'mob_void_slime';
  if (chapter === 2) return 'mob_thorn_wolf';
  if (chapter === 3 || chapter === 5) return 'mob_steam_automaton';
  return 'mob_moon_wraith';
}
