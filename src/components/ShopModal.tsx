import { useMemo, useState, useSyncExternalStore } from 'react';
import {
  Check,
  Coins,
  Flame,
  Gem,
  Gift,
  Hammer,
  Package,
  ShoppingBag,
  Sparkles,
  Star,
  Sword,
  Ticket,
  Trash2,
  X,
} from 'lucide-react';
import { useGame, type ShopTab } from '../context/GameContext';
import { EQUIP_SLOTS, EQUIPMENT_SETS } from '../data/equipment';
import { GOLD_SUPPLY_OFFERS, SALVAGE_REWARDS, STARLIGHT_OFFERS } from '../data/shop';
import { UPCOMING_UI_ASSETS, UPCOMING_WEAPON_ICONS } from '../data/upcomingAssets';
import { WEAPON_MAP } from '../data/weapons';
import type { EquipSlot, EquipmentSetId } from '../types/equipment';
import { performanceSettings } from '../utils/performanceSettings';
import { soundEngine } from '../utils/soundEngine';
import { ArtifactIcon } from './ArtifactIcon';
import { FantasyIcon } from './FantasyIcon';
import { HeroPortrait } from './HeroPortrait';

export function ShopModal() {
  const {
    state,
    effectiveDateStr,
    shopOpen,
    shopTab,
    closeShop,
    setShopTab,
    canClaimDailyFreeSupply,
    buyGoldSupplyItem,
    buyStarlightItem,
    salvageUnequippedArtifacts,
    salvageExcess3StarWeapons,
    craftCustom5StarArtifact,
  } = useGame();

  const perf = useSyncExternalStore(performanceSettings.subscribe, performanceSettings.getSnapshot);
  const isLowGfx = perf.graphicsQuality === 'low';

  const setIds = Object.keys(EQUIPMENT_SETS) as EquipmentSetId[];
  const [craftSetId, setCraftSetId] = useState<EquipmentSetId>(setIds[0] ?? 'solarion_flame');
  const [craftSlot, setCraftSlot] = useState<EquipSlot>('head');

  // Pre-calculate live salvage previews (unequipped 3★-4★ artifacts & excess R5 3★ weapons)
  const salvagePreview = useMemo(() => {
    const equippedArtifactUids = new Set<string>();
    Object.values(state.heroEquipment).forEach((loadout) => {
      Object.values(loadout).forEach((uid) => {
        if (uid) equippedArtifactUids.add(uid);
      });
    });

    const salvageableArtifacts = state.equipmentBag.filter(
      (item) =>
        !equippedArtifactUids.has(item.uid) && (item.rarity === 'rare' || item.rarity === 'epic'),
    );
    const essencePreview = salvageableArtifacts.reduce(
      (sum, item) =>
        sum +
        (item.rarity === 'epic'
          ? SALVAGE_REWARDS.artifactEpicEssence
          : SALVAGE_REWARDS.artifactRareEssence),
      0,
    );

    const equippedWeaponUids = new Set(
      Object.values(state.heroEquippedWeapons).filter((uid): uid is string => Boolean(uid)),
    );
    const salvageableWeapons = state.weaponBag.filter((w) => {
      if (equippedWeaponUids.has(w.uid)) return false;
      const def = WEAPON_MAP[w.weaponId];
      return def?.rarity === 3 && w.refinement >= 5;
    });
    const dustPreview = salvageableWeapons.length * SALVAGE_REWARDS.weapon3ExcessDust;

    return {
      artifactCount: salvageableArtifacts.length,
      essencePreview,
      weaponCount: salvageableWeapons.length,
      dustPreview,
    };
  }, [state.heroEquipment, state.equipmentBag, state.heroEquippedWeapons, state.weaponBag]);

  if (!shopOpen) return null;

  const today = effectiveDateStr;
  const monthKey = today.slice(0, 7);
  const dailyPurchases =
    state.shop?.dailyResetStr === today ? (state.shop.dailyPurchases ?? {}) : {};
  const monthlyPurchases =
    state.shop?.monthResetStr === monthKey ? (state.shop.monthlyPurchases ?? {}) : {};

  const starlightDust = state.resources.starlightDust ?? 0;
  const relicEssence = state.resources.relicEssence ?? 0;

  const overlayClass = isLowGfx ? 'bg-slate-950/92' : 'bg-slate-950/80 backdrop-blur-sm';
  const modalShellClass = isLowGfx
    ? 'border border-amber-300/60 bg-[#090e1c]'
    : 'border border-amber-300/60 bg-gradient-to-b from-[#0d152b]/98 to-[#070b15]/98 shadow-[0_0_40px_rgba(251,191,36,0.2)] backdrop-blur-xl';

  const tabs: { id: ShopTab; label: string; icon: typeof Coins; hasBadge?: boolean }[] = [
    { id: 'supply', label: 'ตลาดเสบียง', icon: Coins, hasBadge: canClaimDailyFreeSupply },
    { id: 'starlight', label: 'ร้านค้าดารา', icon: Star },
    { id: 'salvage', label: 'โรงหลอม & ย่อย', icon: Hammer },
  ];

  return (
    <div
      className={`absolute inset-0 z-50 flex items-center justify-center p-2.5 text-slate-100 ${overlayClass}`}
    >
      <div
        className={`flex max-h-[88dvh] w-full max-w-[440px] flex-col overflow-hidden rounded-3xl ${modalShellClass}`}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-amber-300/25 bg-slate-950/65 px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl border border-amber-300/60 bg-gradient-to-br from-amber-500/30 to-orange-600/20 text-amber-300">
              <FantasyIcon
                src={UPCOMING_UI_ASSETS.npcMerchant}
                alt="NPC Merchant"
                className="h-9 w-9 object-cover"
                fallback={<ShoppingBag className="h-4.5 w-4.5" />}
              />
            </div>
            <div>
              <h2 className="font-display text-sm leading-relaxed font-black text-amber-200">
                ร้านค้าดารา & โรงหลอม
              </h2>
              <p className="text-[10px] leading-snug text-slate-300">
                แลกเสบียง อาวุธประจำตัว ย่อยเกลือ และหลอมอาร์ติแฟกต์ 5★
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              closeShop();
            }}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-slate-700/80 bg-slate-900/90 text-slate-300 hover:border-amber-300/60 hover:text-white"
            aria-label="ปิดร้านค้า"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 4-Currency Summary Strip */}
        <div className="grid shrink-0 grid-cols-4 gap-1.5 border-b border-amber-400/15 bg-slate-950/80 px-3 py-2">
          <div className="flex items-center justify-center gap-1 rounded-xl border border-amber-400/25 bg-slate-900/80 px-1.5 py-1">
            <Coins className="h-3.5 w-3.5 shrink-0 text-amber-400" />
            <span className="truncate font-mono text-[10px] font-black text-amber-100">
              {state.resources.gold.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center justify-center gap-1 rounded-xl border border-violet-400/25 bg-slate-900/80 px-1.5 py-1">
            <Gem className="h-3.5 w-3.5 shrink-0 text-violet-400" />
            <span className="truncate font-mono text-[10px] font-black text-violet-100">
              {state.resources.astralGems.toLocaleString()}
            </span>
          </div>
          <div
            className="flex items-center justify-center gap-1 rounded-xl border border-sky-400/30 bg-slate-900/80 px-1.5 py-1"
            title="เศษแสงดารา (Starlight Dust)"
          >
            <Star className="h-3.5 w-3.5 shrink-0 text-sky-300" />
            <span className="truncate font-mono text-[10px] font-black text-sky-100">
              {starlightDust.toLocaleString()}
            </span>
          </div>
          <div
            className="flex items-center justify-center gap-1 rounded-xl border border-emerald-400/30 bg-slate-900/80 px-1.5 py-1"
            title="ผงผลึกอาร์ติแฟกต์ (Relic Essence)"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
            <span className="truncate font-mono text-[10px] font-black text-emerald-100">
              {relicEssence.toLocaleString()}
            </span>
          </div>
        </div>

        {/* 3 Main Tabs */}
        <div className="grid shrink-0 grid-cols-3 gap-1.5 border-b border-amber-400/20 bg-slate-950/75 px-3 py-2">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = shopTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setShopTab(t.id);
                }}
                className={`relative flex min-h-[38px] cursor-pointer items-center justify-center gap-1 rounded-xl border px-2 py-1.5 text-[11px] leading-relaxed font-bold transition-all ${
                  active
                    ? 'border-amber-300 bg-gradient-to-r from-amber-500/30 to-amber-400/20 text-amber-100 shadow-[0_0_12px_rgba(251,191,36,0.28)]'
                    : 'border-slate-800 bg-slate-900/80 text-slate-300 hover:border-amber-400/40'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${active ? 'text-amber-300' : 'text-slate-400'}`} />
                <span className="truncate">{t.label}</span>
                {t.hasBadge && (
                  <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-rose-500 ring-2 ring-slate-950" />
                )}
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div className="min-h-0 flex-1 overflow-y-auto p-3.5 leading-relaxed">
          {/* ============================================================== */}
          {/* TAB 1: ตลาดเสบียง (Gold Market + Daily Free Supply Pouch)       */}
          {/* ============================================================== */}
          {shopTab === 'supply' && (
            <div className="space-y-2.5">
              {GOLD_SUPPLY_OFFERS.map((offer) => {
                const bought = dailyPurchases[offer.id] ?? 0;
                const remaining = Math.max(0, offer.maxDaily - bought);
                const soldOut = remaining <= 0;
                const canAfford = state.resources.gold >= offer.goldCost;

                return (
                  <div
                    key={offer.id}
                    className={`rounded-2xl border p-3 ${
                      offer.isFreeDaily && !soldOut
                        ? 'border-amber-300 bg-gradient-to-r from-amber-950/60 to-slate-950 shadow-[0_0_16px_rgba(251,191,36,0.28)]'
                        : soldOut
                          ? 'border-slate-800 bg-slate-950/60 opacity-65'
                          : 'border-amber-400/25 bg-slate-950/80'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          {offer.isFreeDaily ? (
                            <Gift className="h-4 w-4 shrink-0 text-amber-300" />
                          ) : (
                            <Package className="h-4 w-4 shrink-0 text-cyan-300" />
                          )}
                          <h4 className="truncate text-xs leading-relaxed font-black text-white">
                            {offer.nameTh}
                          </h4>
                        </div>
                        <p className="mt-0.5 text-[10.5px] leading-relaxed text-slate-300">
                          {offer.descTh}
                        </p>
                        <p className="mt-1 font-mono text-[10px] text-amber-300/90">
                          โควตาวันนี้: เหลือ {remaining}/{offer.maxDaily}
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={soldOut || !canAfford}
                        onClick={() => buyGoldSupplyItem(offer.id)}
                        className={`flex min-h-[42px] shrink-0 items-center justify-center gap-1 rounded-xl px-3 text-[11px] font-black ${
                          soldOut
                            ? 'cursor-not-allowed border border-slate-800 bg-slate-900 text-slate-500'
                            : !canAfford
                              ? 'cursor-not-allowed border border-rose-500/40 bg-rose-950/40 text-rose-300'
                              : 'rpg-btn-gold cursor-pointer'
                        }`}
                      >
                        {soldOut ? (
                          <>
                            <Check className="h-3.5 w-3.5" /> หมดแล้ว
                          </>
                        ) : offer.goldCost === 0 ? (
                          'รับฟรี!'
                        ) : (
                          <>
                            <Coins className="h-3.5 w-3.5" />
                            {offer.goldCost.toLocaleString()}
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ============================================================== */}
          {/* TAB 2: ร้านค้าดารา (Starlight Dust Exchange)                    */}
          {/* ============================================================== */}
          {shopTab === 'starlight' && (
            <div className="space-y-3">
              <div className="rounded-xl border border-sky-400/35 bg-sky-950/30 px-3 py-2 text-[11px] leading-relaxed text-sky-100">
                <span className="font-bold text-sky-300">เศษแสงดารา (Starlight Dust)</span> ได้รับอัตโนมัติจากการสุ่มกาชา
                (3★ +5, 4★ +20, 5★ ซ้ำ +50, ซ้ำเกิน E6 +80) และจากการย่อยอาวุธ 3★ R5
              </div>

              {/* Section A: Tickets */}
              <div className="space-y-2">
                <p className="flex items-center gap-1 text-[11px] font-black text-amber-300">
                  <Ticket className="h-3.5 w-3.5" /> ตั๋วอัญเชิญรายเดือน
                </p>
                {STARLIGHT_OFFERS.filter((o) => o.category === 'ticket').map((offer) => {
                  const bought = monthlyPurchases[offer.id] ?? 0;
                  const maxM = offer.maxMonthly ?? 99;
                  const soldOut = bought >= maxM;
                  const canAfford = starlightDust >= offer.dustCost;

                  return (
                    <div
                      key={offer.id}
                      className="flex items-center justify-between gap-2 rounded-2xl border border-amber-400/25 bg-slate-950/80 p-2.5"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs leading-relaxed font-black text-white">
                          {offer.nameTh}
                        </p>
                        <p className="text-[10px] leading-snug text-slate-300">{offer.descTh}</p>
                        <p className="mt-0.5 font-mono text-[9.5px] text-sky-300">
                          เดือนนี้: เหลือ {Math.max(0, maxM - bought)}/{maxM}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={soldOut || !canAfford}
                        onClick={() => buyStarlightItem(offer.id)}
                        className={`flex min-h-[38px] shrink-0 items-center gap-1 rounded-xl px-3 text-[11px] font-black ${
                          soldOut
                            ? 'cursor-not-allowed bg-slate-900 text-slate-500'
                            : canAfford
                              ? 'rpg-btn-gold cursor-pointer'
                              : 'cursor-not-allowed border border-slate-700 bg-slate-900 text-slate-400'
                        }`}
                      >
                        <Star className="h-3 w-3" />
                        {soldOut ? 'ครบแล้ว' : offer.dustCost}
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Section B: 4★ Heroes */}
              <div className="space-y-2">
                <p className="flex items-center gap-1 text-[11px] font-black text-violet-300">
                  <Sparkles className="h-3.5 w-3.5" /> แลกตัวละคร 4★ ประจำร้านค้า
                </p>
                <div className="grid grid-cols-1 gap-2">
                  {STARLIGHT_OFFERS.filter((o) => o.category === 'hero4').map((offer) => {
                    const bought = monthlyPurchases[offer.id] ?? 0;
                    const maxM = offer.maxMonthly ?? 2;
                    const soldOut = bought >= maxM;
                    const canAfford = starlightDust >= offer.dustCost;

                    return (
                      <div
                        key={offer.id}
                        className="flex items-center gap-2.5 rounded-2xl border border-violet-400/30 bg-slate-950/80 p-2.5"
                      >
                        {offer.heroId && (
                          <HeroPortrait
                            heroId={offer.heroId}
                            variant="avatar"
                            className="h-11 w-11 shrink-0 rounded-xl border border-violet-400/60"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs leading-relaxed font-black text-white">
                            {offer.nameTh}
                          </p>
                          <p className="truncate text-[10px] leading-snug text-slate-300">
                            {offer.descTh}
                          </p>
                          <p className="font-mono text-[9.5px] text-violet-300">
                            เดือนนี้: เหลือ {Math.max(0, maxM - bought)}/{maxM}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={soldOut || !canAfford}
                          onClick={() => buyStarlightItem(offer.id)}
                          className={`flex min-h-[38px] shrink-0 items-center gap-1 rounded-xl px-3 text-[11px] font-black ${
                            soldOut
                              ? 'cursor-not-allowed bg-slate-900 text-slate-500'
                              : canAfford
                                ? 'rpg-btn-gold cursor-pointer'
                                : 'cursor-not-allowed border border-slate-700 bg-slate-900 text-slate-400'
                          }`}
                        >
                          <Star className="h-3 w-3" />
                          {soldOut ? 'ครบแล้ว' : offer.dustCost}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Section C: 8 Signature 5★ Weapons (1/month each) */}
              <div className="space-y-2">
                <p className="flex items-center gap-1 text-[11px] font-black text-amber-300">
                  <Sword className="h-3.5 w-3.5" /> อาวุธประจำตัว 5★ (จำกัด 1 ชิ้น/เดือน)
                </p>
                {STARLIGHT_OFFERS.filter((o) => o.category === 'weapon5').map((offer) => {
                  const bought = monthlyPurchases[offer.id] ?? 0;
                  const maxM = offer.maxMonthly ?? 1;
                  const soldOut = bought >= maxM;
                  const canAfford = starlightDust >= offer.dustCost;

                  return (
                    <div
                      key={offer.id}
                      className="flex items-center justify-between gap-2 rounded-2xl border border-amber-300/35 bg-slate-950/80 p-2.5"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-amber-300/50 bg-amber-950/40">
                        <FantasyIcon
                          src={offer.weaponId ? (UPCOMING_WEAPON_ICONS[offer.weaponId] ?? '') : ''}
                          alt={offer.nameTh}
                          className="h-9 w-9 object-contain"
                          fallback={<Sword className="h-4.5 w-4.5 text-amber-300" />}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs leading-relaxed font-black text-amber-200">
                          {offer.nameTh}
                        </p>
                        <p className="line-clamp-2 text-[10px] leading-snug text-slate-300">
                          {offer.descTh}
                        </p>
                        <p className="mt-0.5 font-mono text-[9.5px] text-amber-300/80">
                          โควตาเดือนนี้: {Math.max(0, maxM - bought)}/{maxM}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={soldOut || !canAfford}
                        onClick={() => buyStarlightItem(offer.id)}
                        className={`flex min-h-[38px] shrink-0 items-center gap-1 rounded-xl px-3 text-[11px] font-black ${
                          soldOut
                            ? 'cursor-not-allowed bg-slate-900 text-slate-500'
                            : canAfford
                              ? 'rpg-btn-gold cursor-pointer'
                              : 'cursor-not-allowed border border-slate-700 bg-slate-900 text-slate-400'
                        }`}
                      >
                        <Star className="h-3 w-3" />
                        {soldOut ? 'แลกแล้ว' : offer.dustCost}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* TAB 3: โรงหลอม & ย่อยเกลือ (Salvage & Custom 5★ Artifact Craft) */}
          {/* ============================================================== */}
          {shopTab === 'salvage' && (
            <div className="space-y-3.5">
              {/* Top: Salvage Quick Actions with Live Yield Preview */}
              <div className="space-y-2 rounded-2xl border border-amber-300/35 bg-slate-950/80 p-3">
                <h3 className="font-display flex items-center gap-1.5 text-xs font-black text-amber-200">
                  <Trash2 className="h-4 w-4 text-rose-300" />
                  ย่อยอุปกรณ์ส่วนเกิน (เฉพาะชิ้นที่ไม่ได้สวมใส่)
                </h3>

                {/* Salvage 3★-4★ Artifacts */}
                <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/80 p-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs leading-relaxed font-bold text-white">
                      ย่อยอาร์ติแฟกต์ 3★–4★ ทั้งหมด
                    </p>
                    <p className="text-[10px] leading-snug text-emerald-300">
                      พบ {salvagePreview.artifactCount} ชิ้น → คาดว่าจะได้รับ{' '}
                      <span className="font-mono font-black">
                        +{salvagePreview.essencePreview.toLocaleString()} ผงผลึก
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={salvagePreview.artifactCount === 0}
                    onClick={salvageUnequippedArtifacts}
                    className={`min-h-[38px] shrink-0 rounded-xl px-3 text-[11px] font-black ${
                      salvagePreview.artifactCount > 0
                        ? 'rpg-btn-gold cursor-pointer'
                        : 'cursor-not-allowed bg-slate-800 text-slate-500'
                    }`}
                  >
                    ย่อยทั้งหมด
                  </button>
                </div>

                {/* Salvage Excess R5 3★ Weapons */}
                <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/80 p-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs leading-relaxed font-bold text-white">
                      ย่อยอาวุธ 3★ ที่ขัดเกลาเต็ม R5
                    </p>
                    <p className="text-[10px] leading-snug text-sky-300">
                      พบ {salvagePreview.weaponCount} ชิ้น → คาดว่าจะได้รับ{' '}
                      <span className="font-mono font-black">
                        +{salvagePreview.dustPreview} เศษแสงดารา
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={salvagePreview.weaponCount === 0}
                    onClick={salvageExcess3StarWeapons}
                    className={`min-h-[38px] shrink-0 rounded-xl px-3 text-[11px] font-black ${
                      salvagePreview.weaponCount > 0
                        ? 'rpg-btn-arcane cursor-pointer'
                        : 'cursor-not-allowed bg-slate-800 text-slate-500'
                    }`}
                  >
                    ย่อยอาวุธ
                  </button>
                </div>
              </div>

              {/* Bottom: Custom 5★ Artifact Selector Forge */}
              <div className="space-y-2.5 rounded-2xl border border-emerald-400/40 bg-gradient-to-b from-emerald-950/35 to-slate-950/90 p-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-display flex items-center gap-1.5 text-xs font-black text-emerald-200">
                    <Flame className="h-4 w-4 text-amber-300" />
                    หลอมกล่องเลือกอาร์ติแฟกต์ 5★ (กำหนดเอง)
                  </h3>
                  <span className="rounded-full border border-emerald-400/40 bg-emerald-950/70 px-2 py-0.5 font-mono text-[10px] font-black text-emerald-200">
                    ใช้ {SALVAGE_REWARDS.custom5StarCraftCost} ผงผลึก
                  </span>
                </div>

                {/* Pick Set */}
                <div>
                  <p className="mb-1 text-[10.5px] font-bold text-amber-200">1. เลือกเซ็ตอาร์ติแฟกต์:</p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {setIds.map((sid) => {
                      const active = craftSetId === sid;
                      return (
                        <button
                          key={sid}
                          type="button"
                          onClick={() => setCraftSetId(sid)}
                          className={`cursor-pointer rounded-xl border px-2 py-1.5 text-left text-[10px] leading-snug font-bold ${
                            active
                              ? 'border-amber-300 bg-amber-500/25 text-amber-100'
                              : 'border-slate-800 bg-slate-900/80 text-slate-300 hover:border-slate-600'
                          }`}
                        >
                          {EQUIPMENT_SETS[sid].nameTh}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Pick Slot (All 6 Slots) */}
                <div>
                  <p className="mb-1 text-[10.5px] font-bold text-cyan-200">
                    2. เลือกช่องสวมใส่ (ครบทั้ง 6 ช่อง):
                  </p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {EQUIP_SLOTS.map((slot) => {
                      const active = craftSlot === slot.id;
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          onClick={() => setCraftSlot(slot.id)}
                          className={`flex cursor-pointer flex-col items-center gap-1 rounded-xl border px-2 py-1.5 text-center text-[10px] leading-snug font-bold ${
                            active
                              ? 'border-cyan-300 bg-cyan-500/25 text-cyan-100'
                              : 'border-slate-800 bg-slate-900/80 text-slate-300 hover:border-slate-600'
                          }`}
                        >
                          <ArtifactIcon
                            setId={craftSetId}
                            slot={slot.id}
                            rarity="legendary"
                            className="h-7 w-7 rounded-lg"
                          />
                          <span>{slot.labelTh}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={relicEssence < SALVAGE_REWARDS.custom5StarCraftCost}
                  onClick={() => craftCustom5StarArtifact(craftSetId, craftSlot)}
                  className={`flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-2xl py-2.5 text-xs font-black ${
                    relicEssence >= SALVAGE_REWARDS.custom5StarCraftCost
                      ? 'rpg-btn-gold cursor-pointer'
                      : 'cursor-not-allowed border border-slate-800 bg-slate-900/80 text-slate-500'
                  }`}
                >
                  <Hammer className="h-4 w-4" />
                  หลอมอาร์ติแฟกต์ 5★ ทันที ({relicEssence}/{SALVAGE_REWARDS.custom5StarCraftCost} ผงผลึก)
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
