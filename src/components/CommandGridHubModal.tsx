import { useSyncExternalStore } from 'react';
import {
  Backpack,
  BookOpen,
  ClipboardList,
  Compass,
  Crown,
  Flame,
  Heart,
  Landmark,
  Layers,
  Mail,
  Settings,
  Shield,
  ShoppingBag,
  Sparkles,
  Swords,
  Users,
  X,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { audioEngine } from '../utils/audioEngine';
import { performanceSettings } from '../utils/performanceSettings';
import { CelestialCorners } from './CelestialCorners';

interface CommandGridHubModalProps {
  open: boolean;
  onClose: () => void;
  onOpenQuests: () => void;
  onOpenSettings: () => void;
  claimableQuestCount: number;
  eventsHubBadgeCount: number;
}

export function CommandGridHubModal({
  open,
  onClose,
  onOpenQuests,
  onOpenSettings,
  claimableQuestCount,
  eventsHubBadgeCount,
}: CommandGridHubModalProps) {
  const {
    setActiveTab,
    openCodex,
    openLabyrinth,
    openDragonRaid,
    openParallelRift,
    openEventsHub,
    openArtifactDungeon,
    openShop,
    openMailbox,
    startAstreaStoryQuest,
    unreadOrUnclaimedMailCount,
    canClaimDailyFreeSupply,
  } = useGame();

  const perf = useSyncExternalStore(
    performanceSettings.subscribe,
    performanceSettings.getSnapshot,
  );
  const blurCls = perf.graphicsQuality === 'high' ? 'backdrop-blur-md' : '';

  if (!open) return null;

  const runAction = (fn: () => void) => {
    audioEngine.playUiTap();
    onClose();
    fn();
  };

  const groups: {
    title: string;
    subtitle: string;
    borderCls: string;
    titleCls: string;
    items: {
      label: string;
      icon: typeof Users;
      iconCls: string;
      badge?: number;
      dot?: boolean;
      onClick: () => void;
    }[];
  }[] = [
    {
      title: 'กลุ่มพัฒนาทีม',
      subtitle: 'อัปเกรดตัวละคร อาวุธ คัมภีร์ และสายสัมพันธ์',
      borderCls: 'border-amber-400/35 bg-amber-950/15',
      titleCls: 'text-amber-200',
      items: [
        {
          label: 'ตัวละคร',
          icon: Users,
          iconCls: 'text-amber-300 bg-amber-500/20 border-amber-400/40',
          onClick: () => runAction(() => setActiveTab('characters')),
        },
        {
          label: 'ดันเจี้ยนอาร์ติแฟกต์',
          icon: Shield,
          iconCls: 'text-cyan-300 bg-cyan-500/20 border-cyan-400/40',
          onClick: () => runAction(openArtifactDungeon),
        },
        {
          label: 'คัมภีร์ Codex',
          icon: BookOpen,
          iconCls: 'text-violet-300 bg-violet-500/20 border-violet-400/40',
          onClick: () => runAction(openCodex),
        },
        {
          label: 'สายสัมพันธ์',
          icon: Heart,
          iconCls: 'text-pink-300 bg-pink-500/20 border-pink-400/40',
          onClick: () => runAction(() => setActiveTab('characters')),
        },
        {
          label: 'จัดทีม 4 ช่อง',
          icon: Swords,
          iconCls: 'text-emerald-300 bg-emerald-500/20 border-emerald-400/40',
          onClick: () => runAction(() => setActiveTab('formation')),
        },
      ],
    },
    {
      title: 'กลุ่มโหมดท้าทาย',
      subtitle: 'ดันเจี้ยน Endgame บอสโลก และบทตำนาน',
      borderCls: 'border-fuchsia-400/35 bg-fuchsia-950/15',
      titleCls: 'text-fuchsia-200',
      items: [
        {
          label: 'เขาวงกตดาราจักร',
          icon: Compass,
          iconCls: 'text-fuchsia-300 bg-fuchsia-500/20 border-fuchsia-400/40',
          onClick: () => runAction(openLabyrinth),
        },
        {
          label: 'รอยแยกคู่ขนาน',
          icon: Layers,
          iconCls: 'text-violet-200 bg-violet-500/25 border-violet-400/50',
          onClick: () => runAction(openParallelRift),
        },
        {
          label: 'หอคอย & แผนที่',
          icon: Landmark,
          iconCls: 'text-sky-300 bg-sky-500/20 border-sky-400/40',
          onClick: () => runAction(() => setActiveTab('adventure')),
        },
        {
          label: 'บอสโลกมังกร',
          icon: Crown,
          iconCls: 'text-amber-300 bg-amber-500/20 border-amber-400/45',
          onClick: () => runAction(openDragonRaid),
        },
        {
          label: 'ทดลองตัวละคร',
          icon: Sparkles,
          iconCls: 'text-cyan-300 bg-cyan-500/20 border-cyan-400/40',
          badge: eventsHubBadgeCount > 0 ? eventsHubBadgeCount : undefined,
          onClick: () => runAction(() => openEventsHub('trial')),
        },
        {
          label: 'เควสต์ตำนาน',
          icon: Flame,
          iconCls: 'text-rose-300 bg-rose-500/20 border-rose-400/40',
          onClick: () => runAction(() => startAstreaStoryQuest('astrea_q1')),
        },
      ],
    },
    {
      title: 'กลุ่มร้านค้า & ระบบ',
      subtitle: 'ร้านค้า จดหมาย ภารกิจ กระเป๋า และตั้งค่าตู้เพลง',
      borderCls: 'border-cyan-400/35 bg-cyan-950/15',
      titleCls: 'text-cyan-200',
      items: [
        {
          label: 'ร้านค้าดารา',
          icon: ShoppingBag,
          iconCls: 'text-amber-300 bg-amber-500/20 border-amber-400/40',
          dot: canClaimDailyFreeSupply,
          onClick: () => runAction(() => openShop('supply')),
        },
        {
          label: 'กล่องจดหมาย',
          icon: Mail,
          iconCls: 'text-emerald-300 bg-emerald-500/20 border-emerald-400/40',
          badge: unreadOrUnclaimedMailCount > 0 ? unreadOrUnclaimedMailCount : undefined,
          onClick: () => runAction(openMailbox),
        },
        {
          label: 'ภารกิจรายวัน',
          icon: ClipboardList,
          iconCls: 'text-sky-300 bg-sky-500/20 border-sky-400/40',
          badge: claimableQuestCount > 0 ? claimableQuestCount : undefined,
          onClick: () => runAction(onOpenQuests),
        },
        {
          label: 'กระเป๋าไอเทม',
          icon: Backpack,
          iconCls: 'text-orange-300 bg-orange-500/20 border-orange-400/40',
          onClick: () => runAction(() => setActiveTab('inventory')),
        },
        {
          label: 'ตั้งค่า & ตู้เพลง',
          icon: Settings,
          iconCls: 'text-cyan-200 bg-cyan-500/20 border-cyan-400/40',
          onClick: () => runAction(onOpenSettings),
        },
      ],
    },
  ];

  return (
    <div
      style={{
        paddingTop: 'max(0.75rem, env(safe-area-inset-top))',
        paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))',
      }}
      className={`absolute inset-0 z-50 flex flex-col bg-[#060910]/94 px-2.5 text-slate-100 transition-opacity duration-150 ${blurCls}`}
    >
      <div className="modal-enter celestial-card relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl p-3.5">
        <CelestialCorners />
        {/* Header */}
        <div className="mb-3 flex shrink-0 items-center justify-between border-b border-amber-400/25 pb-2.5">
          <div>
            <h2 className="font-display text-sm leading-relaxed font-black text-amber-200">
              ✦ ศูนย์บัญชาการ (Command Grid Hub)
            </h2>
            <p className="text-[10px] leading-relaxed text-slate-300">
              เข้าถึงทุกโหมดและระบบจัดการทีมได้ทันทีในแตะเดียว
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              audioEngine.playUiTap();
              onClose();
            }}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-200 transition-transform active:scale-95 hover:border-amber-300 hover:text-white"
            aria-label="ปิดศูนย์บัญชาการ"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* 3 Color-Coded 3-Column Grid Sections */}
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-0.5">
          {groups.map((grp) => (
            <div key={grp.title} className={`rounded-2xl border p-2.5 ${grp.borderCls}`}>
              <div className="mb-2">
                <h3 className={`text-xs leading-relaxed font-black ${grp.titleCls}`}>{grp.title}</h3>
                <p className="text-[9.5px] leading-relaxed text-slate-400">{grp.subtitle}</p>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {grp.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={item.onClick}
                      className="relative flex min-h-[76px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border border-slate-800/90 bg-slate-950/85 p-2 text-center shadow transition-transform duration-150 hover:border-amber-300/60 active:scale-95"
                    >
                      <div
                        className={`flex h-9 w-9 items-center justify-center rounded-xl border ${item.iconCls}`}
                      >
                        <Icon className="h-4.5 w-4.5" />
                      </div>
                      <span className="line-clamp-2 text-[10px] leading-relaxed font-bold text-slate-100">
                        {item.label}
                      </span>
                      {item.badge !== undefined && item.badge > 0 && (
                        <span className="red-dot-pulse absolute top-1.5 right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 font-mono text-[8.5px] font-black text-white ring-2 ring-slate-950 tabular-nums">
                          {item.badge}
                        </span>
                      )}
                      {item.dot && !item.badge && (
                        <span className="red-dot-pulse absolute top-2 right-2 h-2.5 w-2.5 rounded-full bg-rose-500 ring-2 ring-slate-950" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
