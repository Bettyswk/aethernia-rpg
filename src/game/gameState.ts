export interface GameSnapshot {
  gold: number;
  totalGoldEarned: number;
  atkLevel: number;
  baseAtk: number;
  nextAtkGain: number;
  atkUpgradeCost: number;
  stage: number;
  killsInStage: number;
  killsPerStage: number;
  totalKills: number;
  currentMonsterName: string;
  lastUpgradeAt: number;
}

type Listener = () => void;

const KILLS_PER_STAGE = 5;

function calcBaseAtk(level: number): number {
  return 10 + (level - 1) * 6;
}

function calcUpgradeCost(level: number): number {
  return Math.floor(15 * Math.pow(1.32, level - 1));
}

class GameStateStore {
  private listeners = new Set<Listener>();
  private state: GameSnapshot = {
    gold: 0,
    totalGoldEarned: 0,
    atkLevel: 1,
    baseAtk: calcBaseAtk(1),
    nextAtkGain: 6,
    atkUpgradeCost: calcUpgradeCost(1),
    stage: 1,
    killsInStage: 0,
    killsPerStage: KILLS_PER_STAGE,
    totalKills: 0,
    currentMonsterName: 'สไลม์มรกต',
    lastUpgradeAt: 0,
  };

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getSnapshot = (): GameSnapshot => {
    return this.state;
  };

  private emit(): void {
    this.listeners.forEach((listener) => listener());
  }

  addGold(amount: number): void {
    if (amount <= 0) return;
    this.state = {
      ...this.state,
      gold: this.state.gold + amount,
      totalGoldEarned: this.state.totalGoldEarned + amount,
    };
    this.emit();
  }

  setCurrentMonsterName(name: string): void {
    if (this.state.currentMonsterName === name) return;
    this.state = {
      ...this.state,
      currentMonsterName: name,
    };
    this.emit();
  }

  registerKill(): void {
    const nextKills = this.state.killsInStage + 1;
    const leveledStage = nextKills >= KILLS_PER_STAGE;
    this.state = {
      ...this.state,
      totalKills: this.state.totalKills + 1,
      stage: leveledStage ? this.state.stage + 1 : this.state.stage,
      killsInStage: leveledStage ? 0 : nextKills,
    };
    this.emit();
  }

  upgradeAtk(): boolean {
    if (this.state.gold < this.state.atkUpgradeCost) {
      return false;
    }
    const nextLevel = this.state.atkLevel + 1;
    this.state = {
      ...this.state,
      gold: this.state.gold - this.state.atkUpgradeCost,
      atkLevel: nextLevel,
      baseAtk: calcBaseAtk(nextLevel),
      atkUpgradeCost: calcUpgradeCost(nextLevel),
      lastUpgradeAt: Date.now(),
    };
    this.emit();
    return true;
  }
}

export const gameState = new GameStateStore();
