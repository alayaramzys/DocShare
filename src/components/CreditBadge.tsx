import { useQuery } from '@tanstack/react-query';
import { walletApi } from '../api/wallet.api';
import { Coins, Sparkles, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';

export function CreditBadge() {
  const [pulse, setPulse] = useState(false);
  const { data: wallet, isLoading, isRefetching } = useQuery({
    queryKey: ['wallet'],
    queryFn: walletApi.getWallet,
    refetchInterval: 30000, // Auto-refresh every 30 seconds
  });

  const balance = wallet?.balance || 0;

  // Trigger pulse animation when balance changes
  useEffect(() => {
    if (wallet?.balance !== undefined) {
      setPulse(true);
      const timer = setTimeout(() => setPulse(false), 600);
      return () => clearTimeout(timer);
    }
  }, [wallet?.balance]);

  return (
    <div className="group relative">
      {/* Animated background effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-yellow-400/20 to-yellow-500/20 blur-xl group-hover:from-yellow-400/30 group-hover:to-yellow-500/30 transition-all duration-300" />
      
      {/* Main badge */}
      <div className="relative flex items-center space-x-3 bg-gradient-to-r from-yellow-400 via-yellow-500 to-amber-500 px-5 py-3 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] border border-yellow-300/30 overflow-hidden">
        
        {/* Animated sparkle effects */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden">
          <Sparkles className="absolute -top-2 -left-2 w-6 h-6 text-yellow-200/30 animate-pulse" />
          <Sparkles className="absolute -bottom-2 -right-2 w-6 h-6 text-yellow-200/30 animate-pulse delay-300" />
        </div>
        
        {/* Shimmer overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
        
        {/* Coin icon with animation */}
        <div className={`relative ${pulse ? 'animate-bounce' : 'group-hover:rotate-12 transition-transform duration-300'}`}>
          <div className="absolute inset-0 bg-yellow-300 rounded-full blur-sm" />
          <Coins className="relative w-7 h-7 text-white drop-shadow-md" />
        </div>
        
        {/* Content */}
        <div className="flex flex-col">
          <span className="text-xs font-semibold text-yellow-100 uppercase tracking-wide">
            Available Credits
          </span>
          <div className="flex items-center space-x-2">
            {isLoading || isRefetching ? (
              <Loader2 className="w-6 h-6 text-white animate-spin" />
            ) : (
              <p className={`text-2xl font-bold text-white ${pulse ? 'animate-pulse-scale' : ''}`}>
                {balance.toLocaleString()}
              </p>
            )}
            {balance > 0 && (
              <span className="text-xs font-medium px-2 py-0.5 bg-white/20 rounded-full text-yellow-100">
                Active
              </span>
            )}
          </div>
        </div>
        
        {/* Decorative dot */}
        <div className="w-2 h-2 rounded-full bg-yellow-200 animate-ping absolute top-2 right-2" />
      </div>
    </div>
  );
}