import { create } from 'zustand';
import { WalletDTO } from '../types';

interface WalletState {
  wallet: WalletDTO | null;
  setWallet: (wallet: WalletDTO | null) => void;
  updateBalance: (balance: number) => void;
}

export const useWalletStore = create<WalletState>((set) => ({
  wallet: null,

  setWallet: (wallet) => set({ wallet }),

  updateBalance: (balance) =>
    set((state) =>
      state.wallet
        ? { wallet: { ...state.wallet, balance } }
        : state
    ),
}));
