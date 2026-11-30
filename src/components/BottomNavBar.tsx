import { Compass, Shield, Sparkles, Swords, Users } from 'lucide-react';
import { useGame, type NavTab } from '../context/GameContext';
import { soundEngine } from '../utils/soundEngine';
import { FantasyIcon } from './FantasyIcon';

const TABS: { id: NavTab; labelTh: string; icon: typeof Swords }[] = [
  { id: 'battle', labelTh: 'สนามรบ', icon: Swords },
  { id: 'adventure', labelTh: 'ผจญภัย', icon: Compass },
  { id: 'characters', labelTh: 'ตัวละคร', icon: Users },
  { id: 'formation', labelTh: 'จัดทีม', icon: Shield },
  { id: 'summon', labelTh: 'อัญเชิญ', icon: Sparkles },
];

export function BottomNavBar() {
  const { activeTab, setActiveTab } = useGame();

  return (
    <nav
      className="grid shrink-0 grid-cols-5 gap-1.5 border-t border-amber-400/25 bg-[#090d16]/96 px-2 pt-2 backdrop-blur-md"
      style={{ paddingBottom: 'max(0.6rem, env(safe-area-inset-bottom))' }}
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
            className={`relative flex min-h-[48px] cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl px-1 py-1.5 transition-all duration-200 ${
              active
                ? '-translate-y-1 border border-amber-400/60 bg-gradient-to-b from-amber-400/25 to-amber-500/10 text-amber-200 shadow-[0_0_18px_rgba(251,191,36,0.28)]'
                : 'border border-transparent text-slate-400 hover:bg-slate-900/70 hover:text-slate-200'
            }`}
          >
            {active && (
              <span className="absolute -top-0.5 left-1/2 h-[2.5px] w-8 -translate-x-1/2 rounded-full bg-amber-300 shadow-[0_0_10px_rgba(251,191,36,0.95)]" />
            )}
            {tab.id === 'battle' ? (
              <FantasyIcon
                src="/assets/ui/icon_battle_crest.png"
                alt="สนามรบ"
                className={`h-5 w-5 transition-transform ${
                  active ? 'scale-110 drop-shadow-[0_0_6px_rgba(251,191,36,0.85)]' : 'opacity-80'
                }`}
                fallback={
                  <Icon
                    className={`h-4.5 w-4.5 transition-transform ${
                      active ? 'scale-110 text-amber-300' : ''
                    }`}
                  />
                }
              />
            ) : tab.id === 'summon' ? (
              <FantasyIcon
                src="/assets/ui/icon_summon_ticket.png"
                alt="อัญเชิญ"
                className={`h-5 w-5 transition-transform ${
                  active ? 'scale-110 drop-shadow-[0_0_6px_rgba(251,191,36,0.85)]' : 'opacity-80'
                }`}
                fallback={
                  <Icon
                    className={`h-4.5 w-4.5 transition-transform ${
                      active ? 'scale-110 text-amber-300' : ''
                    }`}
                  />
                }
              />
            ) : (
              <Icon
                className={`h-4.5 w-4.5 transition-transform ${
                  active ? 'scale-110 text-amber-300 drop-shadow-[0_0_6px_rgba(251,191,36,0.75)]' : ''
                }`}
              />
            )}
            <span className={`text-[10px] leading-snug font-bold ${active ? 'text-amber-200' : ''}`}>
              {tab.labelTh}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
