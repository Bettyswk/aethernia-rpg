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
};

export const UPCOMING_UI_ASSETS = {
  npcMerchant: '/assets/ui/npc_merchant.png',
  worldMap: '/assets/ui/world_map.png',
} as const;

/** Maps chapter (1..4) to its upcoming mob sprite key for BattleScene automatic pickup. */
export function getMobSpriteKeyForChapter(chapter: 1 | 2 | 3 | 4): keyof typeof UPCOMING_ENEMY_SPRITES {
  if (chapter === 1) return 'mob_void_slime';
  if (chapter === 2) return 'mob_thorn_wolf';
  if (chapter === 3) return 'mob_steam_automaton';
  return 'mob_moon_wraith';
}
