export interface AccountRecord {
  uid: string; // 9-digit unique numeric UID
  username: string;
  password: string;
  displayName: string;
  createdAt: number;
}

const ACCOUNTS_KEY = 'aethernia_accounts';
const ACTIVE_UID_KEY = 'aethernia_active_uid';

export function getSaveKeyForUid(uid: string): string {
  return `aethernia_save_${uid}`;
}

export function listAccounts(): AccountRecord[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as AccountRecord[]) : [];
  } catch {
    return [];
  }
}

function saveAccounts(accounts: AccountRecord[]): void {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // ignore storage quota errors
  }
}

export function getActiveUid(): string | null {
  try {
    return localStorage.getItem(ACTIVE_UID_KEY);
  } catch {
    return null;
  }
}

export function setActiveUid(uid: string | null): void {
  try {
    if (uid) {
      localStorage.setItem(ACTIVE_UID_KEY, uid);
    } else {
      localStorage.removeItem(ACTIVE_UID_KEY);
    }
  } catch {
    // ignore
  }
}

export function getActiveAccount(): AccountRecord | null {
  const uid = getActiveUid();
  if (!uid) return null;
  return listAccounts().find((a) => a.uid === uid) ?? null;
}

function generateUniqueUid9(existing: AccountRecord[]): string {
  const used = new Set(existing.map((a) => a.uid));
  for (let i = 0; i < 50; i++) {
    const num = Math.floor(100_000_000 + Math.random() * 900_000_000);
    const candidate = String(num);
    if (!used.has(candidate)) return candidate;
  }
  return String(Date.now()).slice(-9).padStart(9, '8');
}

export function registerAccount(
  usernameRaw: string,
  passwordRaw: string,
  displayNameRaw: string,
): { ok: true; account: AccountRecord } | { ok: false; error: string } {
  const username = usernameRaw.trim();
  const password = passwordRaw.trim();
  const displayName = displayNameRaw.trim() || username;

  if (username.length < 3) {
    return { ok: false, error: 'ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร' };
  }
  if (password.length < 4) {
    return { ok: false, error: 'รหัสผ่านต้องมีอย่างน้อย 4 ตัวอักษร' };
  }

  const accounts = listAccounts();
  if (accounts.some((a) => a.username.toLowerCase() === username.toLowerCase())) {
    return { ok: false, error: 'ชื่อผู้ใช้นี้ถูกใช้งานแล้ว กรุณาใช้ชื่ออื่น' };
  }

  const account: AccountRecord = {
    uid: generateUniqueUid9(accounts),
    username,
    password,
    displayName,
    createdAt: Date.now(),
  };

  saveAccounts([account, ...accounts]);
  setActiveUid(account.uid);
  return { ok: true, account };
}

export function loginAccount(
  usernameRaw: string,
  passwordRaw: string,
): { ok: true; account: AccountRecord } | { ok: false; error: string } {
  const username = usernameRaw.trim();
  const password = passwordRaw.trim();
  const accounts = listAccounts();
  const found = accounts.find(
    (a) => a.username.toLowerCase() === username.toLowerCase() && a.password === password,
  );
  if (!found) {
    return { ok: false, error: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' };
  }
  setActiveUid(found.uid);
  return { ok: true, account: found };
}

export function quickSwitchAccount(uid: string): AccountRecord | null {
  const found = listAccounts().find((a) => a.uid === uid) ?? null;
  if (found) {
    setActiveUid(found.uid);
  }
  return found;
}

export function logoutAccount(): void {
  setActiveUid(null);
}
