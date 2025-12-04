import React, { useState } from 'react';
import { generateBeatMap } from '../services/aiService';
import { BeatMap, ModelConfig, Language } from '../types';
import { Music, Wand2, Loader2, Settings, Globe } from 'lucide-react';
import { t } from '../utils/i18n';

interface MenuProps {
  onStartGame: (beatMap: BeatMap) => void;
  onOpenSettings: () => void;
  activeConfig: ModelConfig;
  lang: Language;
  onToggleLang: () => void;
}

const Menu: React.FC<MenuProps> = ({ onStartGame, onOpenSettings, activeConfig, lang, onToggleLang }) => {
  const [inputText, setInputText] = useState("O-oooooooooo AAA E-A-A-I-A-U");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const presets = [
    { name: "Brain Power", text: "O-oooooooooo AAA E-A-A-I-A-U JO-oooooooooooo AAE-O-A-A-U-U-A- E-eee-ee-eee AAAE-A-E-I-E-A- JO-ooo-oo-oo-oo EEEEO-A-AAA-AAAA" },
    { name: "Speed Test", text: "Rapid fire testing sequence alpha beta gamma delta epsilon" },
    { name: "Vowel Run", text: "A E I O U A E I O U A E I O U" },
  ];

  const handleGenerate = async () => {
    if (!inputText.trim()) return;
    
    setIsLoading(true);
    setError(null);
    try {
      const beatMap = await generateBeatMap(inputText, activeConfig);
      onStartGame(beatMap);
    } catch (err) {
      console.error(err);
      setError(t(lang, 'errorGen'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 p-4 relative">
      
      {/* Top Right Controls */}
      <div className="absolute top-4 right-4 flex gap-3 z-10">
        <button 
          onClick={onToggleLang}
          className="p-3 bg-slate-800/50 hover:bg-slate-700 text-white rounded-full backdrop-blur-sm border border-slate-600 transition"
        >
          <div className="flex items-center gap-2 font-bold text-xs">
            <Globe className="w-4 h-4" />
            {lang.toUpperCase()}
          </div>
        </button>
        <button 
          onClick={onOpenSettings}
          className="p-3 bg-slate-800/50 hover:bg-slate-700 text-white rounded-full backdrop-blur-sm border border-slate-600 transition group"
        >
          <Settings className="w-5 h-5 group-hover:rotate-90 transition-transform duration-500" />
        </button>
      </div>

      <div className="max-w-2xl w-full bg-slate-900/50 backdrop-blur-md border border-slate-700 rounded-2xl p-8 shadow-2xl">
        
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-pink-500 pixel-font mb-4 tracking-tight drop-shadow-sm whitespace-pre-wrap">
            {t(lang, 'title')}
          </h1>
          <p className="text-slate-300 text-lg">
            {t(lang, 'subtitle')}
          </p>
        </div>

        {/* Input Section */}
        <div className="space-y-6">
           <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">
                 {t(lang, 'inputLabel')}
              </label>
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="w-full h-32 bg-slate-800 border-2 border-slate-700 rounded-xl p-4 text-white placeholder-slate-500 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/50 transition outline-none resize-none pixel-font text-xs leading-relaxed"
                placeholder={t(lang, 'placeholder')}
              />
           </div>

           <button
             onClick={handleGenerate}
             disabled={isLoading}
             className="w-full h-16 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl flex items-center justify-center gap-3 text-xl font-bold text-white shadow-lg shadow-purple-900/50 transition-all hover:scale-[1.02] active:scale-[0.98]"
           >
             {isLoading ? (
               <>
                 <Loader2 className="animate-spin w-6 h-6" />
                 {t(lang, 'generating')}
               </>
             ) : (
               <>
                 <Wand2 className="w-6 h-6" />
                 {t(lang, 'generateBtn')}
               </>
             )}
           </button>

           {/* Active Model Indicator */}
           <div className="flex justify-center">
              <div className="text-xs text-slate-500 bg-slate-800/50 px-3 py-1 rounded-full border border-slate-700">
                Model: <span className="text-cyan-400">{activeConfig.name}</span> ({activeConfig.provider})
              </div>
           </div>

           {error && (
             <div className="text-red-400 text-center text-sm bg-red-900/20 p-2 rounded border border-red-900/50">
               {error}
             </div>
           )}
        </div>

        {/* Presets */}
        <div className="mt-8">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">{t(lang, 'presetsTitle')}</div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {presets.map((preset) => (
              <button
                key={preset.name}
                onClick={() => setInputText(preset.text)}
                className="flex items-center gap-2 p-3 bg-slate-800/50 hover:bg-slate-700 border border-slate-700 rounded-lg transition text-left group"
              >
                <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center group-hover:bg-cyan-500/20 group-hover:text-cyan-400 transition-colors">
                   <Music className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-white truncate">{preset.name}</div>
                  <div className="text-xs text-slate-500 truncate">{t(lang, 'presetGeneric')}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
      
      <div className="mt-8 text-slate-500 text-xs text-center max-w-md">
         {t(lang, 'footer')}
      </div>

    </div>
  );
};

export default Menu;
