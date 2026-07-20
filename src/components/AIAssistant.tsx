import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Send, RefreshCw, AlertCircle } from 'lucide-react';
import { useApp } from '../contexts/AppContext';

interface AIAssistantProps {
  type?: 'crop' | 'general';
  cardTitle?: string;
  placeholder?: string;
}

const getSimulatedAIResponse = (prompt: string): string => {
  const query = prompt.toLowerCase();
  if (query.includes('crop') || query.includes('sugarcane') || query.includes('banana') || query.includes('ragi') || query.includes('agriculture')) {
    return "💡 AI Advisor: For sugarcane or ragi crops, set up Chilli Grease Ropes around the perimeter. Elephants have an extremely sensitive sense of smell and avoid capsaicin. Planting ginger borders also helps.";
  }
  if (query.includes('siren') || query.includes('alarm') || query.includes('sound') || query.includes('noise')) {
    return "🔊 AI Advisor: Sound deterrents are effective warning alarms. Use beehive sound playbacks or metal sheet clangs. Avoid constant repetition as elephants habituate quickly. Rotate sound signatures weekly.";
  }
  if (query.includes('night') || query.includes('dark') || query.includes('light')) {
    return "🔦 AI Advisor: Elephants are active nocturnal foragers. Ensure solar-fences are fully charged by dusk. Use alternating red/blue LED strobe spotlights at forest borders to disrupt their depth perception.";
  }
  if (query.includes('encounter') || query.includes('confront') || query.includes('see') || query.includes('run')) {
    return "🚨 AI Advisor: If you spot an elephant, retreat slowly without turning your back. Maintain at least 100m distance. Do not flash lights or make sudden confrontational movements. Press the red SOS button immediately.";
  }
  return "🛡️ AI Advisor: Maintain safe border buffer zones. Avoid solo operations at forest boundaries during dusk. If a sighting is logged nearby, coordinate with your village patrol team and stay alert.";
};

export const AIAssistant: React.FC<AIAssistantProps> = ({ 
  type = 'crop',
  cardTitle = 'AI Agro-Security Consultant',
  placeholder = 'Ask about crop protection or elephant deterrents...'
}) => {
  const { locale } = useApp();
  const [prompt, setPrompt] = useState<string>('');
  const [response, setResponse] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [selectedModel, setSelectedModel] = useState<string>('llama3');
  const [connectionStatus, setConnectionStatus] = useState<'none' | 'local' | 'simulated'>('none');

  const handleAskAI = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setLoading(true);
    setResponse('');
    setConnectionStatus('none');

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 6000); // 6s timeout

      const res = await fetch('http://localhost:11434/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: selectedModel,
          prompt: `You are an expert wildlife safety consultant. Give a very concise, actionable advice under 3 sentences for: ${prompt}`,
          stream: false
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!res.ok) throw new Error('Ollama server returned error status.');
      const data = await res.json();
      setResponse(data.response);
      setConnectionStatus('local');
    } catch (err) {
      console.warn('Ollama local LLM is offline or not running. Falling back to local heuristics.', err);
      // Fallback
      setTimeout(() => {
        setResponse(getSimulatedAIResponse(prompt));
        setConnectionStatus('simulated');
        setLoading(false);
      }, 700);
      return;
    }
    setLoading(false);
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-3xl p-5 shadow-premium text-left flex flex-col gap-4">
      {/* Header Info */}
      <div className="flex justify-between items-start gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-forest-50 dark:bg-forest-950/20 flex items-center justify-center text-forest-800 dark:text-emerald-400 border border-forest-100 dark:border-forest-900/30">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider leading-none">
              {cardTitle}
            </h4>
            <span className="text-[9px] text-slate-400 font-bold block mt-1">
              Local LLM Integration
            </span>
          </div>
        </div>

        {/* Model Selector */}
        <select
          value={selectedModel}
          onChange={(e) => setSelectedModel(e.target.value)}
          className="bg-slate-50 dark:bg-slate-950 border border-slate-250/60 dark:border-slate-850 px-2 py-1 rounded-lg text-[9px] font-bold text-slate-500 dark:text-slate-400 focus:outline-none"
        >
          <option value="llama3">llama3</option>
          <option value="mistral">mistral</option>
          <option value="gemma">gemma</option>
          <option value="phi3">phi3</option>
        </select>
      </div>

      {/* Input Form */}
      <form onSubmit={handleAskAI} className="relative flex items-center gap-2">
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={placeholder}
          disabled={loading}
          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-4 pr-10 py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-forest-500 transition-all disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={loading || !prompt.trim()}
          className="absolute right-2 p-1.5 rounded-lg bg-forest-900 text-white hover:bg-forest-850 disabled:opacity-40 disabled:hover:bg-forest-900 active:scale-95 transition-all"
        >
          {loading ? (
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Send className="w-3.5 h-3.5" />
          )}
        </button>
      </form>

      {/* Connection status and Response */}
      <AnimatePresence mode="wait">
        {loading && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-2 p-3 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-850/60"
          >
            <div className="w-2.5 h-2.5 rounded-full bg-forest-500 animate-ping shrink-0" />
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider animate-pulse">
              Querying Local LLM Ollama ({selectedModel})...
            </span>
          </motion.div>
        )}

        {!loading && response && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col gap-2 p-3 bg-forest-50/20 dark:bg-emerald-950/10 rounded-2xl border border-forest-100/40 dark:border-emerald-900/20"
          >
            <p className="text-xs text-slate-650 dark:text-slate-300 leading-relaxed font-medium">
              {response}
            </p>

            {/* Offline/Online warning notice */}
            <div className="flex justify-between items-center border-t border-slate-150/40 dark:border-slate-800/30 pt-2 mt-1">
              <span className="text-[9px] text-slate-400 font-bold flex items-center gap-1">
                {connectionStatus === 'local' ? (
                  <>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_4px_#10b981]" />
                    <span>Ollama Connection Live</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-3 text-amberWarning mr-1 flex-shrink-0" />
                    <span>Simulated LLM Fallback Active</span>
                  </>
                )}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
