import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  DEFAULT_BALANCES, TOKENS, TOKEN_MAP,
  generateRandomAddress,
  type LivePrices, type TokenBalance, type TokenInfo,
} from './wallet-data';

export interface UserProfile {
  iconIndex: number;
  avatarType: 'emoji' | 'image';
  name: string;
  username: string;
  bio: string;
  email: string;
  twitter: string;
  discord: string;
  walletAddress: string;
}

export interface AddressEntry { address: string; name: string; timestamp?: number; isBookmarked?: boolean; }

export interface Transaction {
  id: string;
  type: 'receive' | 'send' | 'swap' | 'buy';
  token: string;
  amount: number;
  toToken?: string;
  toAmount?: number;
  status: 'confirmed' | 'pending' | 'failed';
  from: string;
  to: string;
  timestamp: number;
}

export interface Account {
  id: string;
  name: string;
  walletName: string;
  avatarIconIndex: number;
  tokenBalances: TokenBalance[];
  profile: UserProfile;
  cashBalance: number;
  transactions: Transaction[];
}

export interface BoostConfig { enabled: boolean; tokenSymbol: string; minIncrease: number; maxIncrease: number; minRefreshes: number; maxRefreshes: number; totalTimes: number; }
export interface BoostState { currentRefreshCount: number; targetRefreshCount: number; remainingTimes: number; }
export interface NotificationCoin { symbol: string; enabled: boolean; min: number; max: number; }

export interface NotificationSettings {
  pushEnabled: boolean;
  coins: NotificationCoin[];
  mode: 'Manual' | 'Auto' | 'Random' | 'Fixed';
  frequency: number;
  unit: 'ms' | 'sec' | 'min' | 'hr';
  initialDelay: number;
  isActive: boolean;
  totalTimes: number;
  remainingTimes: number;
  senderAddress: string;
}

interface WalletStore {
  isOnboarded: boolean;
  walletName: string;
  avatarIconIndex: number;
  tokenBalances: TokenBalance[];
  profile: UserProfile;
  cashBalance: number;
  transactions: Transaction[];
  boostConfig: BoostConfig;
  boostState: BoostState;
  coingeckoApiKey: string;
  notificationSettings: NotificationSettings;
  baseCurrency: string;
  showBalances: boolean;
  customTokens: TokenInfo[];
  manageTokensVisible: boolean;
  accounts: Account[];
  currentAccountIndex: number;
  addressBook: AddressEntry[];
  recentAddresses: AddressEntry[];
  footerHidden: boolean;

  addAccount: (name?: string) => void;
  switchAccount: (index: number) => void;
  removeAccount: (id: string) => void;
  updateBalance: (symbol: string, newBalance: number) => void;
  updateAllBalances: (balances: TokenBalance[]) => void;
  updateWalletName: (name: string) => void;
  updateProfile: (profile: UserProfile) => void;
  updateCashBalance: (balance: number) => void;
  addTransaction: (tx: Omit<Transaction, 'id' | 'timestamp'>) => string;
  deleteTransaction: (id: string) => void;
  clearTransactions: () => void;
  rollbackOptimisticSend: (accountId: string, transactionId: string, tokenSymbol: string, amount: number) => void;
  updateCoingeckoApiKey: (key: string) => void;
  updateBoostConfig: (config: Partial<BoostConfig>) => void;
  handleRefreshBoost: () => void;
  updateNotificationSettings: (settings: Partial<NotificationSettings>) => void;
  triggerSimulatedTransaction: () => { symbol: string; amount: number } | null;
  updateBaseCurrency: (currency: string) => void;
  toggleShowBalances: () => void;
  addCustomToken: (token: TokenInfo) => void;
  removeCustomToken: (symbol: string) => void;
  setManageTokensVisible: (visible: boolean) => void;
  addRecentAddress: (address: string, name?: string) => void;
  addContact: (address: string, name: string) => void;
  setFooterHidden: (hidden: boolean) => void;
  resetSimulator: () => void;
  getTotalBalance: (livePrices?: LivePrices) => number;
  getTotalPnL: (livePrices: LivePrices) => { dollarChange: number; percentChange: number };
}

const DEFAULT_PROFILE: UserProfile = {
  iconIndex: 1,
  avatarType: 'emoji',
  name: 'RPWallet',
  username: 'RPWallet',
  bio: '',
  email: '',
  twitter: '',
  discord: '',
  walletAddress: '7x8fR9m4K5L2n3jP8hQ6vY7zB1cX0m9A8s7d6f5g4h3j',
};

const DEFAULT_BOOST_CONFIG: BoostConfig = {
  enabled: false, tokenSymbol: 'SOL', minIncrease: 0.1, maxIncrease: 0.5, minRefreshes: 3, maxRefreshes: 7, totalTimes: 5,
};
const DEFAULT_BOOST_STATE: BoostState = { currentRefreshCount: 0, targetRefreshCount: 0, remainingTimes: 0 };

export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  pushEnabled: false,
  coins: TOKENS.map((t) => ({
    symbol: t.symbol,
    enabled: t.symbol === 'SOL',
    min: t.symbol === 'SOL' ? 5 : (t.symbol === 'ETH' ? 0.1 : 1),
    max: t.symbol === 'SOL' ? 95 : (t.symbol === 'ETH' ? 1.5 : 10),
  })),
  mode: 'Auto',
  frequency: 2,
  unit: 'sec',
  initialDelay: 0,
  isActive: false,
  totalTimes: 10,
  remainingTimes: 0,
  senderAddress: '7x8fR9m4K5L2n3jP8hQ6vY7zB1cX0m9A8s7d6f5g4h3j',
};

const CONTACT_NAMES = ['Account 1', 'Main Wallet', 'Trading', 'Savings', 'Secondary', 'Whale Wallet', 'Solana Mobile', 'Ledger', 'Dex', 'NFT Vault'];

export function generateRandomContacts(count: number): AddressEntry[] {
  return Array.from({ length: count }).map((_, i) => ({
    address: generateRandomAddress(),
    name: CONTACT_NAMES[i % CONTACT_NAMES.length] || `Contact ${i + 1}`,
    timestamp: Date.now() - Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000),
    isBookmarked: Math.random() > 0.7,
  }));
}

function seedTransactions(accountId: string): Transaction[] {
  const now = Date.now();
  const ours = DEFAULT_PROFILE.walletAddress;
  const other = generateRandomAddress();
  return [
    { id: `${accountId}-tx-1`, type: 'receive', token: 'USDT', amount: 420.5, status: 'confirmed', from: other, to: ours, timestamp: now - 1000 * 60 * 42 },
    { id: `${accountId}-tx-2`, type: 'swap', token: 'SOL', amount: 2.5, toToken: 'USDC', toAmount: 323.4, status: 'confirmed', from: ours, to: ours, timestamp: now - 1000 * 60 * 60 * 5 },
    { id: `${accountId}-tx-3`, type: 'send', token: 'SOL', amount: 1.25, status: 'confirmed', from: ours, to: other, timestamp: now - 1000 * 60 * 60 * 26 },
    { id: `${accountId}-tx-4`, type: 'buy', token: 'SOL', amount: 8, status: 'confirmed', from: 'Kauf', to: ours, timestamp: now - 1000 * 60 * 60 * 74 },
    { id: `${accountId}-tx-5`, type: 'receive', token: 'HYPE', amount: 18, status: 'confirmed', from: other, to: ours, timestamp: now - 1000 * 60 * 60 * 120 },
  ];
}

export const useWalletStore = create<WalletStore>()(
  persist(
    (set, get) => ({
      isOnboarded: true,
      walletName: 'Account 1',
      avatarIconIndex: 1,
      tokenBalances: DEFAULT_BALANCES,
      profile: DEFAULT_PROFILE,
      cashBalance: 1250,
      transactions: seedTransactions('initial-account'),
      boostConfig: DEFAULT_BOOST_CONFIG,
      boostState: DEFAULT_BOOST_STATE,
      coingeckoApiKey: '',
      notificationSettings: DEFAULT_NOTIFICATION_SETTINGS,
      baseCurrency: 'USD',
      showBalances: true,
      customTokens: [],
      manageTokensVisible: false,
      accounts: [{
        id: 'initial-account',
        name: 'Account 1',
        walletName: 'Account 1',
        avatarIconIndex: 1,
        tokenBalances: DEFAULT_BALANCES,
        profile: DEFAULT_PROFILE,
        cashBalance: 1250,
        transactions: seedTransactions('initial-account'),
      }],
      currentAccountIndex: 0,
      addressBook: generateRandomContacts(5),
      recentAddresses: generateRandomContacts(3),
      footerHidden: false,

      addAccount: (name) => {
        const { accounts } = get();
        const newIndex = accounts.length + 1;
        const label = name || `Account ${newIndex}`;
        const newAccount: Account = {
          id: Math.random().toString(36).substring(2, 9),
          name: label,
          walletName: label,
          avatarIconIndex: Math.floor(Math.random() * 7),
          tokenBalances: DEFAULT_BALANCES.map((b) => ({ ...b, balance: 0 })),
          profile: { ...DEFAULT_PROFILE, walletAddress: generateRandomAddress(), username: label },
          cashBalance: 0,
          transactions: [],
        };
        set({ accounts: [...accounts, newAccount] });
      },

      switchAccount: (index) => {
        const { accounts } = get();
        if (index < 0 || index >= accounts.length) return;
        const account = accounts[index];
        set({
          currentAccountIndex: index,
          walletName: account.walletName,
          avatarIconIndex: account.avatarIconIndex,
          tokenBalances: account.tokenBalances,
          profile: account.profile,
          cashBalance: account.cashBalance,
          transactions: account.transactions,
        });
      },

      removeAccount: (id) => {
        const { accounts, currentAccountIndex } = get();
        if (accounts.length <= 1) return;
        const next = accounts.filter((a) => a.id !== id);
        set({ accounts: next });
        get().switchAccount(currentAccountIndex >= next.length ? next.length - 1 : currentAccountIndex);
      },

      updateBalance: (symbol, newBalance) => {
        const { tokenBalances, accounts, currentAccountIndex } = get();
        let balances = [...tokenBalances];
        if (balances.some((b) => b.symbol === symbol)) {
          balances = balances.map((b) => (b.symbol === symbol ? { ...b, balance: newBalance } : b));
        } else {
          balances.push({ symbol, balance: newBalance });
        }
        const nextAccounts = [...accounts];
        if (nextAccounts[currentAccountIndex]) {
          nextAccounts[currentAccountIndex] = { ...nextAccounts[currentAccountIndex], tokenBalances: balances };
        }
        set({ tokenBalances: balances, accounts: nextAccounts });
      },

      updateAllBalances: (balances) => {
        const { accounts, currentAccountIndex } = get();
        const nextAccounts = [...accounts];
        if (nextAccounts[currentAccountIndex]) {
          nextAccounts[currentAccountIndex] = { ...nextAccounts[currentAccountIndex], tokenBalances: balances };
        }
        set({ tokenBalances: balances, accounts: nextAccounts });
      },

      updateWalletName: (name) => {
        const { accounts, currentAccountIndex } = get();
        const nextAccounts = [...accounts];
        if (nextAccounts[currentAccountIndex]) nextAccounts[currentAccountIndex] = { ...nextAccounts[currentAccountIndex], walletName: name, name };
        set({ walletName: name, accounts: nextAccounts });
      },

      updateProfile: (profile) => {
        const { accounts, currentAccountIndex } = get();
        const nextAccounts = [...accounts];
        if (nextAccounts[currentAccountIndex]) {
          nextAccounts[currentAccountIndex] = { ...nextAccounts[currentAccountIndex], profile, avatarIconIndex: profile.iconIndex };
        }
        set({ profile, avatarIconIndex: profile.iconIndex, accounts: nextAccounts });
      },

      updateCashBalance: (balance) => {
        const { accounts, currentAccountIndex } = get();
        const nextAccounts = [...accounts];
        if (nextAccounts[currentAccountIndex]) nextAccounts[currentAccountIndex] = { ...nextAccounts[currentAccountIndex], cashBalance: balance };
        set({ cashBalance: balance, accounts: nextAccounts });
      },

      addTransaction: (tx) => {
        const { transactions, accounts, currentAccountIndex } = get();
        const newTx: Transaction = { ...tx, id: Math.random().toString(36).substring(2, 9), timestamp: Date.now() };
        const nextTransactions = [newTx, ...transactions];
        const nextAccounts = [...accounts];
        if (nextAccounts[currentAccountIndex]) {
          nextAccounts[currentAccountIndex] = { ...nextAccounts[currentAccountIndex], transactions: nextTransactions };
        }
        set({ transactions: nextTransactions, accounts: nextAccounts });
        return newTx.id;
      },

      deleteTransaction: (id) => {
        const { transactions, accounts, currentAccountIndex } = get();
        const nextTransactions = transactions.filter((t) => t.id !== id);
        const nextAccounts = [...accounts];
        if (nextAccounts[currentAccountIndex]) {
          nextAccounts[currentAccountIndex] = { ...nextAccounts[currentAccountIndex], transactions: nextTransactions };
        }
        set({ transactions: nextTransactions, accounts: nextAccounts });
      },

      clearTransactions: () => {
        const { accounts, currentAccountIndex } = get();
        const nextAccounts = [...accounts];
        if (nextAccounts[currentAccountIndex]) nextAccounts[currentAccountIndex] = { ...nextAccounts[currentAccountIndex], transactions: [] };
        set({ transactions: [], accounts: nextAccounts });
      },

      rollbackOptimisticSend: (accountId, transactionId, tokenSymbol, amount) => {
        const { accounts, currentAccountIndex } = get();
        const index = accounts.findIndex((a) => a.id === accountId);
        if (index < 0) return;
        const account = accounts[index];
        if (!account.transactions.some((t) => t.id === transactionId)) return;
        const hasToken = account.tokenBalances.some((b) => b.symbol === tokenSymbol);
        const tokenBalances = hasToken
          ? account.tokenBalances.map((b) => (b.symbol === tokenSymbol ? { ...b, balance: b.balance + amount } : b))
          : [...account.tokenBalances, { symbol: tokenSymbol, balance: amount }];
        const transactions = account.transactions.filter((t) => t.id !== transactionId);
        const nextAccounts = [...accounts];
        nextAccounts[index] = { ...account, tokenBalances, transactions };
        set({ accounts: nextAccounts, ...(index === currentAccountIndex ? { tokenBalances, transactions } : {}) });
      },

      updateCoingeckoApiKey: (key) => set({ coingeckoApiKey: key }),

      updateBoostConfig: (config) => {
        const nextConfig = { ...get().boostConfig, ...config };
        set({
          boostConfig: nextConfig,
          boostState: {
            currentRefreshCount: 0,
            remainingTimes: nextConfig.totalTimes,
            targetRefreshCount: Math.floor(Math.random() * (nextConfig.maxRefreshes - nextConfig.minRefreshes + 1)) + nextConfig.minRefreshes,
          },
        });
      },

      handleRefreshBoost: () => {
        const { boostConfig, boostState, tokenBalances, updateBalance } = get();
        if (!boostConfig.enabled || boostState.remainingTimes <= 0) return;
        const nextCount = boostState.currentRefreshCount + 1;
        if (nextCount >= boostState.targetRefreshCount) {
          const increase = Math.random() * (boostConfig.maxIncrease - boostConfig.minIncrease) + boostConfig.minIncrease;
          const current = tokenBalances.find((b) => b.symbol === boostConfig.tokenSymbol)?.balance ?? 0;
          updateBalance(boostConfig.tokenSymbol, current + increase);
          const remaining = boostState.remainingTimes - 1;
          set({
            boostConfig: { ...boostConfig, enabled: remaining > 0 },
            boostState: {
              currentRefreshCount: 0,
              remainingTimes: remaining,
              targetRefreshCount: remaining > 0
                ? Math.floor(Math.random() * (boostConfig.maxRefreshes - boostConfig.minRefreshes + 1)) + boostConfig.minRefreshes
                : 0,
            },
          });
        } else {
          set({ boostState: { ...boostState, currentRefreshCount: nextCount } });
        }
      },

      updateNotificationSettings: (settings) => {
        const current = get().notificationSettings;
        const next = { ...current, ...settings };
        if (settings.isActive && !current.isActive) next.remainingTimes = next.totalTimes;
        set({ notificationSettings: next });
      },

      triggerSimulatedTransaction: () => {
        const { notificationSettings, tokenBalances, updateBalance, addTransaction, updateNotificationSettings } = get();
        const enabled = notificationSettings.coins.filter((c) => c.enabled);
        if (enabled.length === 0) return null;
        const coin = enabled[Math.floor(Math.random() * enabled.length)];
        let amount = notificationSettings.mode === 'Fixed'
          ? coin.min
          : Math.random() * (coin.max - coin.min) + coin.min;
        const decimals = coin.symbol === 'SOL' || coin.symbol === 'ETH' ? 5 : 2;
        amount = Number(amount.toFixed(decimals));
        const current = tokenBalances.find((b) => b.symbol === coin.symbol)?.balance ?? 0;
        updateBalance(coin.symbol, current + amount);
        addTransaction({
          type: 'receive', token: coin.symbol, amount, status: 'confirmed',
          from: notificationSettings.senderAddress || DEFAULT_PROFILE.walletAddress,
          to: DEFAULT_PROFILE.walletAddress,
        });
        if (notificationSettings.isActive) {
          const remaining = notificationSettings.remainingTimes - 1;
          updateNotificationSettings({ remainingTimes: remaining, isActive: remaining > 0 });
        }
        return { symbol: coin.symbol, amount };
      },

      updateBaseCurrency: (currency) => set({ baseCurrency: currency }),
      toggleShowBalances: () => set({ showBalances: !get().showBalances }),

      addCustomToken: (token) => {
        const { customTokens, tokenBalances } = get();
        if (token.coingeckoId && (customTokens.some((t) => t.coingeckoId === token.coingeckoId) || TOKENS.some((t) => t.coingeckoId === token.coingeckoId))) {
          const existing = customTokens.find((t) => t.coingeckoId === token.coingeckoId) || TOKENS.find((t) => t.coingeckoId === token.coingeckoId);
          if (existing && !tokenBalances.some((b) => b.symbol === existing.symbol)) {
            set({ tokenBalances: [...tokenBalances, { symbol: existing.symbol, balance: 0 }] });
          }
          return;
        }
        let unique = token.symbol.toUpperCase();
        let counter = 1;
        while (customTokens.some((t) => t.symbol === unique) || TOKENS.some((t) => t.symbol === unique)) {
          unique = `${token.symbol.toUpperCase()}-${counter}`;
          counter += 1;
        }
        set({
          customTokens: [...customTokens, { ...token, symbol: unique }],
          tokenBalances: [...tokenBalances, { symbol: unique, balance: 0 }],
        });
      },

      removeCustomToken: (symbol) => {
        const { customTokens, tokenBalances, accounts, currentAccountIndex } = get();
        const nextBalances = tokenBalances.filter((b) => b.symbol !== symbol);
        const nextAccounts = [...accounts];
        if (nextAccounts[currentAccountIndex]) {
          nextAccounts[currentAccountIndex] = { ...nextAccounts[currentAccountIndex], tokenBalances: nextBalances };
        }
        set({ customTokens: customTokens.filter((t) => t.symbol !== symbol), tokenBalances: nextBalances, accounts: nextAccounts });
      },

      setManageTokensVisible: (visible) => set({ manageTokensVisible: visible }),

      addRecentAddress: (address, name) => {
        const { recentAddresses } = get();
        const filtered = recentAddresses.filter((a) => a.address !== address);
        set({ recentAddresses: [{ address, name: name || `${address.slice(0, 4)}...${address.slice(-4)}`, timestamp: Date.now() }, ...filtered].slice(0, 10) });
      },

      addContact: (address, name) => {
        const { addressBook } = get();
        const entry: AddressEntry = { address, name: name || `${address.slice(0, 4)}...${address.slice(-4)}`, isBookmarked: true };
        set({ addressBook: [...addressBook.filter((a) => a.address !== address), entry] });
      },

      setFooterHidden: (hidden) => set({ footerHidden: hidden }),

      resetSimulator: () => {
        set({
          walletName: 'Account 1',
          avatarIconIndex: 1,
          tokenBalances: DEFAULT_BALANCES,
          profile: DEFAULT_PROFILE,
          cashBalance: 1250,
          transactions: seedTransactions('initial-account'),
          notificationSettings: DEFAULT_NOTIFICATION_SETTINGS,
          boostConfig: DEFAULT_BOOST_CONFIG,
          boostState: DEFAULT_BOOST_STATE,
          customTokens: [],
          accounts: [{
            id: 'initial-account', name: 'Account 1', walletName: 'Account 1', avatarIconIndex: 1,
            tokenBalances: DEFAULT_BALANCES, profile: DEFAULT_PROFILE, cashBalance: 1250,
            transactions: seedTransactions('initial-account'),
          }],
          currentAccountIndex: 0,
          addressBook: generateRandomContacts(5),
          recentAddresses: generateRandomContacts(3),
        });
        if (typeof window !== 'undefined') window.localStorage.removeItem('phantom_sim_live_prices');
      },

      getTotalBalance: (livePrices) => {
        const balances = get().tokenBalances;
        const tokenTotal = balances.reduce((total, b) => {
          const custom = get().customTokens.find((t) => t.symbol === b.symbol);
          const token = custom || TOKEN_MAP[b.symbol];
          const live = livePrices?.[b.symbol];
          if (live) return total + b.balance * live.usd;
          return total + (token ? b.balance * token.price : 0);
        }, 0);
        return tokenTotal + get().cashBalance;
      },

      getTotalPnL: (livePrices) => {
        const balances = get().tokenBalances;
        let now = 0;
        let before = 0;
        for (const b of balances) {
          const data = livePrices[b.symbol];
          if (!data || b.balance === 0) continue;
          now += b.balance * data.usd;
          before += b.balance * (data.usd / (1 + (data.usd_24h_change ?? 0) / 100));
        }
        const dollarChange = now - before;
        return { dollarChange, percentChange: before > 0 ? (dollarChange / before) * 100 : 0 };
      },
    }),
    {
      name: 'phantom_sim_storage',
      version: 1,
      partialize: (state) => state,
    },
  ),
);
