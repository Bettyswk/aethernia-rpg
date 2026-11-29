import { Backpack, Compass, Shield, Sparkles, Swords, Users } from 'lucide-react';
import { useGame, type NavTab } from '../context/GameContext';
import { soundEngine } from '../utils/soundEngine';
import { FantasyIcon } from './FantasyIcon';

const TABS: { id: NavTab; labelTh: string; icon: typeof Swords }[] = [
  { id: 'battle', labelTh: 'สนามรบ', icon: Swords },
  { id: 'adventure', labelTh: 'ผจญภัย', icon: Compass },
  { id: 'summon', labelTh: 'อัญเชิญ', icon: Sparkles },
  { id: 'characters', labelTh: 'ตัวละคร', icon: Users },
  { id: 'formation', labelTh: 'จัดทีม', icon: Shield },
  { id: 'inventory', labelTh: 'กระเป๋า', icon: Backpack },
];

export function BottomNavBar() {
  const { activeTab, setActiveTab } = useGame();

  return (
    <nav
      className="grid shrink-0 grid-cols-6 gap-1 border-t border-amber-400/25 bg-[#090d16]/95 px-1.5 pt-1.5 backdrop-blur-md"
      style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}
    >
      {TABS.map((tab) => {
        const Icon = tab.icon;
        const active = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setActiveTab(tab.id);
            }}
            className={`relative flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 transition-all duration-200 ${
              active
                ? '-translate-y-1.5 border border-amber-400/55 bg-gradient-to-b from-amber-400/25 to-amber-500/10 text-amber-200 shadow-[0_0_16px_rgba(251,191,36,0.32)]'
                : 'border border-transparent text-slate-400 hover:bg-slate-900/70 hover:text-slate-200'
            }`}
          >
            {active && (
              <span className="absolute -top-0.5 left-1/2 h-[2px] w-7 -translate-x-1/2 rounded-full bg-amber-300 shadow-[0_0_8px_rgba(251,191,36,0.95)]" />
            )}
            {tab.id === 'battle' ? (
              <FantasyIcon
                src="/assets/ui/icon_battle_crest.png"
                alt="สนามรบ"
                className={`h-4.5 w-4.5 transition-transform ${active ? 'scale-115 drop-shadow-[0_0_6px_rgba(251,191,36,0.85)]' : 'opacity-80'}`}
                fallback={
                  <Icon
                    className={`h-4 w-4 transition-transform ${
                      active ? 'scale-110 text-amber-300 drop-shadow-[0_0_6px_rgba(251,191,36,0.75)]' : ''
                    }`}
                  />
                }
              />
            ) : tab.id === 'summon' ? (
              <FantasyIcon
                src="/assets/ui/icon_summon_ticket.png"
                alt="อัญเชิญ"
                className={`h-4.5 w-4.5 transition-transform ${active ? 'scale-115 drop-shadow-[0_0_6px_rgba(251,191,36,0.85)]' : 'opacity-80'}`}
                fallback={
                  <Icon
                    className={`h-4 w-4 transition-transform ${
                      active ? 'scale-110 text-amber-300 drop-shadow-[0_0_6px_rgba(251,191,36,0.75)]' : ''
                    }`}
                  />
                }
              />
            ) : (
              <Icon
                className={`h-4 w-4 transition-transform ${
                  active ? 'scale-110 text-amber-300 drop-shadow-[0_0_6px_rgba(251,191,36,0.75)]' : ''
                }`}
              />
            )}
            <span className={`text-[9px] font-bold ${active ? 'text-amber-200' : ''}`}>{tab.labelTh}</span>
          </button>
        );
      })}
    </nav>
  );
}
