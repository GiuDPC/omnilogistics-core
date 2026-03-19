import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Transaction {
    id: string;
    type: 'in' | 'out';
    amount: number;
    description: string;
    date: string; // ISO
    currency: string;
}

interface WalletState {
    balance: number;
    transactions: Transaction[];
    loaded: boolean;
    loadWallet: () => Promise<void>;
    addFunds: (amount: number) => void;
    deductFunds: (amount: number, description: string) => void;
}

const STORAGE_KEY = 'omni_wallet';

const saveWallet = (balance: number, transactions: Transaction[]) => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ balance, transactions })).catch(() => { });
};

export const useWalletStore = create<WalletState>((set, get) => ({
    balance: 0,
    transactions: [],
    loaded: false,

    loadWallet: async () => {
        if (get().loaded) return;
        try {
            const data = await AsyncStorage.getItem(STORAGE_KEY);
            if (data) {
                const { balance, transactions } = JSON.parse(data);
                set({ balance, transactions, loaded: true });
            } else {
                // Balance inicial de bienvenida
                set({
                    balance: 25.00, transactions: [{
                        id: 'welcome',
                        type: 'in',
                        amount: 25.00,
                        description: 'Bono de bienvenida 🎉',
                        date: new Date().toISOString(),
                        currency: 'USD',
                    }], loaded: true
                });
            }
        } catch {
            set({ loaded: true });
        }
    },

    addFunds: (amount) => {
        const newTx: Transaction = {
            id: Date.now().toString(),
            type: 'in',
            amount,
            description: `Recarga de $${amount.toFixed(2)}`,
            date: new Date().toISOString(),
            currency: 'USD',
        };
        const updated = {
            balance: get().balance + amount,
            transactions: [newTx, ...get().transactions],
        };
        set(updated);
        saveWallet(updated.balance, updated.transactions);
    },

    deductFunds: (amount, description) => {
        const newTx: Transaction = {
            id: Date.now().toString(),
            type: 'out',
            amount,
            description,
            date: new Date().toISOString(),
            currency: 'USD',
        };
        const updated = {
            balance: Math.max(0, get().balance - amount),
            transactions: [newTx, ...get().transactions],
        };
        set(updated);
        saveWallet(updated.balance, updated.transactions);
    },
}));
