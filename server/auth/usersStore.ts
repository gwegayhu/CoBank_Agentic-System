import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { AuthUser, UserRole } from '../../src/types/banking.ts';

export interface StoredUserRecord {
  id: string;
  fullName: string;
  username: string;
  email: string;
  phone: string;
  department: string;
  title: string;
  role: UserRole;
  avatarUrl: string;
  permissions: string[];
  passwordHash: string | null; // Format: scrypt$<saltHex>$<hashHex>
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DepartmentDefinition {
  id: string;
  name: string;
  defaultRole: UserRole;
}

export const BANKING_DEPARTMENTS: DepartmentDefinition[] = [
  { id: 'executive', name: 'Executive Office', defaultRole: 'Executive (CEO Office)' },
  { id: 'operations', name: 'Operations & Reconciliation', defaultRole: 'Operations Officer' },
  { id: 'financial', name: 'Financial Intelligence', defaultRole: 'Executive (CEO Office)' },
  { id: 'risk', name: 'Risk Intelligence', defaultRole: 'Risk & Compliance Officer' },
  { id: 'fraud', name: 'Fraud & Financial Crime', defaultRole: 'Risk & Compliance Officer' },
  { id: 'scam', name: 'Scam Defense & Cyber SOC', defaultRole: 'Risk & Compliance Officer' },
  { id: 'customer', name: 'Customer Intelligence', defaultRole: 'Operations Officer' },
  { id: 'credit', name: 'Credit Intelligence', defaultRole: 'Risk & Compliance Officer' },
  { id: 'treasury', name: 'Treasury Intelligence', defaultRole: 'Executive (CEO Office)' },
  { id: 'regulatory', name: 'Regulatory Intelligence', defaultRole: 'Risk & Compliance Officer' },
  { id: 'knowledge', name: 'Knowledge Base', defaultRole: 'Platform Administrator' },
  { id: 'strategic', name: 'Strategic Intelligence', defaultRole: 'Executive (CEO Office)' },
  { id: 'infrastructure', name: 'Infrastructure Intelligence', defaultRole: 'Operations Officer' },
  { id: 'appdb', name: 'App & Database Intelligence', defaultRole: 'Operations Officer' },
  { id: 'platform-admin', name: 'Platform Administration', defaultRole: 'Platform Administrator' },
];

export const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  'Executive (CEO Office)': ['*'],
  'Operations Officer': ['executive', 'operations', 'customer', 'infrastructure', 'appdb', 'knowledge', 'copilot', 'reports'],
  'Risk & Compliance Officer': ['executive', 'risk', 'fraud', 'scam', 'credit', 'regulatory', 'knowledge', 'copilot', 'reports'],
  'Platform Administrator': ['*'],
};

const AVATAR_SARA = '/src/assets/images/avatar_sara_alemu_1797792767035.jpg';
const AVATAR_DAWIT = '/src/assets/images/avatar_dawit_bekele_1797792768957.jpg';

const USERS_FILE = path.resolve(process.cwd(), 'data', 'users.json');
const SCRYPT_KEY_LEN = 64;
const DUMMY_SALT = '00000000000000000000000000000000';
const DUMMY_HASH = crypto.scryptSync('invalid-timing-equal-probe', DUMMY_SALT, SCRYPT_KEY_LEN).toString('hex');

export function normalizeUsername(username: string): string {
  return username.trim().toLowerCase();
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, SCRYPT_KEY_LEN).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password: string, storedHash: string | null): boolean {
  if (!storedHash || !storedHash.startsWith('scrypt$')) {
    // Perform dummy derivation to equalize timing when account has no hash yet
    const probe = crypto.scryptSync(password, DUMMY_SALT, SCRYPT_KEY_LEN);
    crypto.timingSafeEqual(probe, Buffer.from(DUMMY_HASH, 'hex'));
    return false;
  }
  const parts = storedHash.split('$');
  if (parts.length !== 3) return false;
  const [, salt, hexHash] = parts;
  if (!salt || !hexHash) return false;
  try {
    const derived = crypto.scryptSync(password, salt, SCRYPT_KEY_LEN);
    const expected = Buffer.from(hexHash, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function toPublicUser(record: StoredUserRecord): AuthUser {
  return {
    id: record.id,
    name: record.fullName,
    username: record.username,
    phone: record.phone,
    email: record.email,
    role: record.role,
    department: record.department,
    title: record.title,
    avatarUrl: record.avatarUrl,
    permissions: [...record.permissions],
    active: record.active,
    passwordSet: Boolean(record.passwordHash),
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

interface SeedAccountSpec {
  id: string;
  fullName: string;
  username: string;
  phone: string;
  email: string;
  department: string;
  title: string;
  role: UserRole;
  avatarUrl: string;
}

const DEFAULT_DEPARTMENT_ACCOUNTS: SeedAccountSpec[] = [
  {
    id: 'usr-ceo',
    fullName: 'Sara Alemu',
    username: 'sara.alemu',
    phone: '+251 911 200 101',
    email: 'sara.alemu@agenticbank.example',
    department: 'Executive Office',
    title: 'Chief Executive Officer',
    role: 'Executive (CEO Office)',
    avatarUrl: AVATAR_SARA,
  },
  {
    id: 'usr-ops',
    fullName: 'Dawit Bekele',
    username: 'dawit.bekele',
    phone: '+251 911 200 102',
    email: 'dawit.bekele@agenticbank.example',
    department: 'Operations & Reconciliation',
    title: 'Head of Reconciliation',
    role: 'Operations Officer',
    avatarUrl: AVATAR_DAWIT,
  },
  {
    id: 'usr-fin',
    fullName: 'Bereket Hailu',
    username: 'bereket.hailu',
    phone: '+251 911 200 103',
    email: 'bereket.hailu@agenticbank.example',
    department: 'Financial Intelligence',
    title: 'Chief Financial Officer',
    role: 'Executive (CEO Office)',
    avatarUrl: AVATAR_DAWIT,
  },
  {
    id: 'usr-risk',
    fullName: 'Selamawit Girma',
    username: 'selam.girma',
    phone: '+251 911 200 104',
    email: 'selam.girma@agenticbank.example',
    department: 'Risk Intelligence',
    title: 'Chief Risk Officer',
    role: 'Risk & Compliance Officer',
    avatarUrl: AVATAR_SARA,
  },
  {
    id: 'usr-fraud',
    fullName: 'Abel Tadesse',
    username: 'abel.tadesse',
    phone: '+251 911 200 105',
    email: 'abel.tadesse@agenticbank.example',
    department: 'Fraud & Financial Crime',
    title: 'Head of Fraud & AML',
    role: 'Risk & Compliance Officer',
    avatarUrl: AVATAR_DAWIT,
  },
  {
    id: 'usr-scam',
    fullName: 'Meron Kebede',
    username: 'meron.kebede',
    phone: '+251 911 200 106',
    email: 'meron.kebede@agenticbank.example',
    department: 'Scam Defense & Cyber SOC',
    title: 'Cyber SOC Lead',
    role: 'Risk & Compliance Officer',
    avatarUrl: AVATAR_SARA,
  },
  {
    id: 'usr-cust',
    fullName: 'Hana Tesfaye',
    username: 'hana.tesfaye',
    phone: '+251 911 200 107',
    email: 'hana.tesfaye@agenticbank.example',
    department: 'Customer Intelligence',
    title: 'Head of Customer Experience',
    role: 'Operations Officer',
    avatarUrl: AVATAR_SARA,
  },
  {
    id: 'usr-credit',
    fullName: 'Girma Wolde',
    username: 'girma.wolde',
    phone: '+251 911 200 108',
    email: 'girma.wolde@agenticbank.example',
    department: 'Credit Intelligence',
    title: 'Chief Credit Officer',
    role: 'Risk & Compliance Officer',
    avatarUrl: AVATAR_DAWIT,
  },
  {
    id: 'usr-treasury',
    fullName: 'Eden Mulugeta',
    username: 'eden.mulugeta',
    phone: '+251 911 200 109',
    email: 'eden.mulugeta@agenticbank.example',
    department: 'Treasury Intelligence',
    title: 'Head of Treasury & FX',
    role: 'Executive (CEO Office)',
    avatarUrl: AVATAR_SARA,
  },
  {
    id: 'usr-reg',
    fullName: 'Kidist Assefa',
    username: 'kidist.assefa',
    phone: '+251 911 200 110',
    email: 'kidist.assefa@agenticbank.example',
    department: 'Regulatory Intelligence',
    title: 'Chief Compliance Officer',
    role: 'Risk & Compliance Officer',
    avatarUrl: AVATAR_SARA,
  },
  {
    id: 'usr-know',
    fullName: 'Natnael Desta',
    username: 'natnael.desta',
    phone: '+251 911 200 111',
    email: 'natnael.desta@agenticbank.example',
    department: 'Knowledge Base',
    title: 'Head of Knowledge Governance',
    role: 'Platform Administrator',
    avatarUrl: AVATAR_DAWIT,
  },
  {
    id: 'usr-strat',
    fullName: 'Feven Tekle',
    username: 'feven.tekle',
    phone: '+251 911 200 112',
    email: 'feven.tekle@agenticbank.example',
    department: 'Strategic Intelligence',
    title: 'Director of Strategy',
    role: 'Executive (CEO Office)',
    avatarUrl: AVATAR_SARA,
  },
  {
    id: 'usr-infra',
    fullName: 'Robel Getachew',
    username: 'robel.getachew',
    phone: '+251 911 200 113',
    email: 'robel.getachew@agenticbank.example',
    department: 'Infrastructure Intelligence',
    title: 'Infrastructure Operations Lead',
    role: 'Operations Officer',
    avatarUrl: AVATAR_DAWIT,
  },
  {
    id: 'usr-appdb',
    fullName: 'Tigist Solomon',
    username: 'tigist.solomon',
    phone: '+251 911 200 114',
    email: 'tigist.solomon@agenticbank.example',
    department: 'App & Database Intelligence',
    title: 'Application & DB Reliability Lead',
    role: 'Operations Officer',
    avatarUrl: AVATAR_SARA,
  },
  {
    id: 'usr-admin',
    fullName: 'Yohannes Tesfaye',
    username: 'yohannes.t',
    phone: '+251 911 200 115',
    email: 'yohannes.t@agenticbank.example',
    department: 'Platform Administration',
    title: 'Platform Architect',
    role: 'Platform Administrator',
    avatarUrl: AVATAR_DAWIT,
  },
];

function buildSeedUsers(initialPassword: string | null): StoredUserRecord[] {
  const now = new Date().toISOString();
  return DEFAULT_DEPARTMENT_ACCOUNTS.map((spec) => ({
    ...spec,
    username: normalizeUsername(spec.username),
    permissions: [...ROLE_PERMISSIONS[spec.role]],
    passwordHash: initialPassword ? hashPassword(initialPassword) : null,
    active: true,
    createdAt: now,
    updatedAt: now,
  }));
}

function saveUsersFile(users: StoredUserRecord[]): void {
  const dir = path.dirname(USERS_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const tmpFile = `${USERS_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify({ users }, null, 2), 'utf-8');
  fs.renameSync(tmpFile, USERS_FILE);
}

let usersCache: StoredUserRecord[] | null = null;

function ensureLoaded(): StoredUserRecord[] {
  if (usersCache) return usersCache;

  const envSeedPassword = process.env.SEED_USER_PASSWORD?.trim() || null;

  if (fs.existsSync(USERS_FILE)) {
    try {
      const raw = JSON.parse(fs.readFileSync(USERS_FILE, 'utf-8')) as { users?: StoredUserRecord[] };
      if (Array.isArray(raw.users) && raw.users.length > 0) {
        let mutated = false;
        const normalized = raw.users.map((u) => {
          const next = { ...u, username: normalizeUsername(u.username) };
          if (!next.passwordHash && envSeedPassword) {
            next.passwordHash = hashPassword(envSeedPassword);
            next.updatedAt = new Date().toISOString();
            mutated = true;
          }
          return next;
        });
        if (mutated) saveUsersFile(normalized);
        usersCache = normalized;
        return usersCache;
      }
    } catch {
      // Fall through to re-seed cleanly if file is corrupted
    }
  }

  usersCache = buildSeedUsers(envSeedPassword);
  saveUsersFile(usersCache);
  return usersCache;
}

export function reloadUsersFromDisk(): StoredUserRecord[] {
  usersCache = null;
  return ensureLoaded();
}

export function needsInitialPasswordSetup(): boolean {
  const users = ensureLoaded();
  return users.length > 0 && users.every((u) => !u.passwordHash);
}

export function getBootstrapStatus() {
  const users = ensureLoaded();
  return {
    needsSetup: users.length > 0 && users.every((u) => !u.passwordHash),
    departmentCount: BANKING_DEPARTMENTS.length,
    accountCount: users.length,
  };
}

export function initializeDepartmentPasswords(password: string): { updatedCount: number; adminUser: AuthUser } {
  const users = ensureLoaded();
  if (!users.every((u) => !u.passwordHash)) {
    throw new Error('Initial setup has already been completed.');
  }
  const now = new Date().toISOString();
  for (const user of users) {
    user.passwordHash = hashPassword(password);
    user.updatedAt = now;
  }
  saveUsersFile(users);
  const admin = users.find((u) => u.role === 'Platform Administrator' && u.username === 'yohannes.t')
    ?? users.find((u) => u.role === 'Platform Administrator')
    ?? users[0];
  return { updatedCount: users.length, adminUser: toPublicUser(admin) };
}

export function listPublicUsers(): AuthUser[] {
  return ensureLoaded().map(toPublicUser);
}

export function getUserRecordById(id: string): StoredUserRecord | undefined {
  return ensureLoaded().find((u) => u.id === id);
}

export function getUserRecordByUsername(username: string): StoredUserRecord | undefined {
  const key = normalizeUsername(username);
  return ensureLoaded().find((u) => u.username === key);
}

export function getDefaultAdminOrFirstUser(): AuthUser | undefined {
  const users = ensureLoaded();
  const admin = users.find((u) => u.active && u.role === 'Platform Administrator') ?? users[0];
  return admin ? toPublicUser(admin) : undefined;
}

export interface CreateUserInput {
  fullName: string;
  username: string;
  password: string;
  phone: string;
  email?: string;
  department: string;
  title?: string;
  role: UserRole;
}

export function createUserAccount(input: CreateUserInput): AuthUser {
  const users = ensureLoaded();
  const username = normalizeUsername(input.username);
  if (users.some((u) => u.username === username)) {
    throw new Error(`Username "${username}" is already taken.`);
  }
  const now = new Date().toISOString();
  const email = input.email?.trim() || `${username}@agenticbank.example`;
  const record: StoredUserRecord = {
    id: `usr-${crypto.randomBytes(5).toString('hex')}`,
    fullName: input.fullName.trim(),
    username,
    email,
    phone: input.phone.trim(),
    department: input.department.trim(),
    title: input.title?.trim() || `${input.department.trim()} Officer`,
    role: input.role,
    avatarUrl: users.length % 2 === 0 ? AVATAR_SARA : AVATAR_DAWIT,
    permissions: [...ROLE_PERMISSIONS[input.role]],
    passwordHash: hashPassword(input.password),
    active: true,
    createdAt: now,
    updatedAt: now,
  };
  users.push(record);
  saveUsersFile(users);
  return toPublicUser(record);
}

export interface UpdateUserInput {
  fullName?: string;
  phone?: string;
  email?: string;
  department?: string;
  title?: string;
  role?: UserRole;
  active?: boolean;
  password?: string;
}

export function updateUserAccount(id: string, input: UpdateUserInput, actingUserId?: string): AuthUser {
  const users = ensureLoaded();
  const target = users.find((u) => u.id === id);
  if (!target) {
    throw new Error('User account not found.');
  }
  if (input.active === false) {
    if (actingUserId && actingUserId === target.id) {
      throw new Error('You cannot deactivate your own active account.');
    }
    const activeAdmins = users.filter((u) => u.active && u.role === 'Platform Administrator');
    if (target.role === 'Platform Administrator' && activeAdmins.length <= 1) {
      throw new Error('At least one active Platform Administrator account is required.');
    }
  }
  if (input.role && input.role !== 'Platform Administrator' && target.role === 'Platform Administrator' && target.active) {
    const activeAdmins = users.filter((u) => u.active && u.role === 'Platform Administrator');
    if (activeAdmins.length <= 1) {
      throw new Error('Cannot demote the last active Platform Administrator account.');
    }
  }
  if (typeof input.fullName === 'string' && input.fullName.trim()) {
    target.fullName = input.fullName.trim();
  }
  if (typeof input.phone === 'string' && input.phone.trim()) {
    target.phone = input.phone.trim();
  }
  if (typeof input.email === 'string' && input.email.trim()) {
    target.email = input.email.trim();
  }
  if (typeof input.department === 'string' && input.department.trim()) {
    target.department = input.department.trim();
  }
  if (typeof input.title === 'string' && input.title.trim()) {
    target.title = input.title.trim();
  }
  if (input.role) {
    target.role = input.role;
    target.permissions = [...ROLE_PERMISSIONS[input.role]];
  }
  if (typeof input.active === 'boolean') {
    target.active = input.active;
  }
  if (typeof input.password === 'string' && input.password.length > 0) {
    target.passwordHash = hashPassword(input.password);
  }
  target.updatedAt = new Date().toISOString();
  saveUsersFile(users);
  return toPublicUser(target);
}

export function deleteUserAccount(id: string, actingUserId?: string): void {
  const users = ensureLoaded();
  const idx = users.findIndex((u) => u.id === id);
  if (idx === -1) {
    throw new Error('User account not found.');
  }
  const target = users[idx];
  if (actingUserId && actingUserId === target.id) {
    throw new Error('You cannot delete your own active account.');
  }
  const activeAdmins = users.filter((u) => u.active && u.role === 'Platform Administrator');
  if (target.active && target.role === 'Platform Administrator' && activeAdmins.length <= 1) {
    throw new Error('Cannot delete the last active Platform Administrator account.');
  }
  users.splice(idx, 1);
  saveUsersFile(users);
}

export function authenticateUser(username: string, password: string): AuthUser | null {
  const record = getUserRecordByUsername(username);
  if (!record || !record.active) {
    verifyPassword(password, null);
    return null;
  }
  const ok = verifyPassword(password, record.passwordHash);
  return ok ? toPublicUser(record) : null;
}

export function changeOwnPassword(userId: string, currentPassword: string, newPassword: string): AuthUser {
  const users = ensureLoaded();
  const target = users.find((u) => u.id === userId);
  if (!target || !target.active) {
    throw new Error('Account not found.');
  }
  if (!verifyPassword(currentPassword, target.passwordHash)) {
    throw new Error('Current password is incorrect.');
  }
  target.passwordHash = hashPassword(newPassword);
  target.updatedAt = new Date().toISOString();
  saveUsersFile(users);
  return toPublicUser(target);
}
