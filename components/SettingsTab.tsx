import React, { useState } from 'react';
import { motion } from 'framer-motion';

interface SettingsTabProps {
  kalshiApiKey: string;
  onKalshiApiKeyChange: (key: string) => void;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({
  kalshiApiKey,
  onKalshiApiKeyChange,
}) => {
  const [localApiKey, setLocalApiKey] = useState(kalshiApiKey);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    onKalshiApiKeyChange(localApiKey);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="animate-in fade-in duration-500 py-4">
      <div className="bg-[#0A0A0A] rounded-2xl border border-white/5 overflow-hidden p-4">
        <div className="mb-6">
          <h2 className="text-sm font-black uppercase tracking-wider mb-2 text-white/80">
            API Configuration
          </h2>
          <p className="text-[8px] jetbrains-mono text-white/30 uppercase tracking-widest">
            Configure your API keys for data sources
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-[7px] jetbrains-mono font-black text-white/40 uppercase tracking-widest mb-2">
              Polymarket API
            </label>
            <div className="bg-white/5 rounded-lg p-3 border border-white/10">
              <p className="text-[8px] jetbrains-mono text-white/60">
                ✅ No API key required - using public endpoints
              </p>
            </div>
          </div>

          <div>
            <label className="block text-[7px] jetbrains-mono font-black text-white/40 uppercase tracking-widest mb-2">
              Kalshi API Key (Optional)
            </label>
            <input
              type="password"
              value={localApiKey}
              onChange={(e) => setLocalApiKey(e.target.value)}
              placeholder="Enter your Kalshi API key..."
              className="w-full bg-white/5 rounded-lg p-3 border border-white/10 text-[10px] jetbrains-mono text-white placeholder:text-white/20 focus:border-[#00F0FF] focus:outline-none transition-colors"
            />
            <p className="text-[6px] jetbrains-mono text-white/20 mt-1.5 uppercase tracking-wider">
              Optional: Adds authenticated Kalshi endpoints
            </p>
          </div>

          <motion.button
            onClick={handleSave}
            whileTap={{ scale: 0.95 }}
            className={`w-full py-3 rounded-lg font-black text-[10px] uppercase tracking-widest transition-all ${
              saved
                ? 'bg-[#00FF88] text-black'
                : 'bg-[#00F0FF] text-black hover:bg-[#00F0FF]/80'
            }`}
          >
            {saved ? '✅ SAVED' : 'SAVE KEYS'}
          </motion.button>
        </div>

        <div className="mt-6 pt-6 border-t border-white/5">
          <h3 className="text-[8px] jetbrains-mono font-black text-white/40 uppercase tracking-widest mb-3">
            Data Sources
          </h3>
          <div className="space-y-2">
            <div className="flex items-center justify-between bg-white/5 rounded-lg p-2 border border-white/10">
              <div className="flex items-center gap-2">
                <span className="text-xs">🔵</span>
                <span className="text-[8px] jetbrains-mono font-bold text-white/80">
                  Polymarket
                </span>
              </div>
              <span className="text-[6px] jetbrains-mono text-[#00FF88] font-black uppercase">
                Active
              </span>
            </div>
            <div className="flex items-center justify-between bg-white/5 rounded-lg p-2 border border-white/10">
              <div className="flex items-center gap-2">
                <span className="text-xs">🟢</span>
                <span className="text-[8px] jetbrains-mono font-bold text-white/80">
                  Kalshi
                </span>
              </div>
              <span
                className={`text-[6px] jetbrains-mono font-black uppercase ${
                  kalshiApiKey ? 'text-[#00FF88]' : 'text-white/20'
                }`}
              >
                {kalshiApiKey ? 'Active' : 'Public'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
