import React, { useState, useEffect } from 'react';
import Menu from './components/Menu';
import GameCanvas from './components/GameCanvas';
import Results from './components/Results';
import ModelSettings from './components/ModelSettings';
import { BeatMap, GameState, GameStats, ModelConfig, Language } from './types';
import { translations } from './utils/i18n';

// Initial configs
const DEFAULT_CONFIGS: ModelConfig[] = [
  {
    id: 'default-gemini',
    name: 'Default (Gemini)',
    provider: 'google',
    apiKey: '', // Uses process.env
    modelName: 'gemini-2.5-flash'
  },
  {
    id: 'demo-deepseek',
    name: 'DeepSeek',
    provider: 'deepseek',
    apiKey: '',
    baseUrl: 'https://api.deepseek.com',
    modelName: 'deepseek-chat'
  }
];

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [currentBeatMap, setCurrentBeatMap] = useState<BeatMap | null>(null);
  const [lastStats, setLastStats] = useState<GameStats | null>(null);
  
  // Settings State
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [lang, setLang] = useState<Language>('zh'); // Default to Chinese based on prompt
  const [configs, setConfigs] = useState<ModelConfig[]>(DEFAULT_CONFIGS);
  const [activeConfigId, setActiveConfigId] = useState<string>('default-gemini');

  // Load settings from localStorage
  useEffect(() => {
    const savedConfigs = localStorage.getItem('brain_rhythm_configs');
    const savedActiveId = localStorage.getItem('brain_rhythm_active_id');
    const savedLang = localStorage.getItem('brain_rhythm_lang');

    if (savedConfigs) setConfigs(JSON.parse(savedConfigs));
    if (savedActiveId) setActiveConfigId(savedActiveId);
    if (savedLang) setLang(savedLang as Language);
  }, []);

  const handleSaveConfigs = (newConfigs: ModelConfig[], newActiveId: string) => {
    setConfigs(newConfigs);
    setActiveConfigId(newActiveId);
    localStorage.setItem('brain_rhythm_configs', JSON.stringify(newConfigs));
    localStorage.setItem('brain_rhythm_active_id', newActiveId);
  };

  const toggleLang = () => {
    const newLang = lang === 'en' ? 'zh' : 'en';
    setLang(newLang);
    localStorage.setItem('brain_rhythm_lang', newLang);
  };

  const handleStartGame = (beatMap: BeatMap) => {
    setCurrentBeatMap(beatMap);
    setGameState(GameState.PLAYING);
  };

  const handleGameOver = (stats: GameStats) => {
    setLastStats(stats);
    setGameState(GameState.GAME_OVER);
  };

  const handleRetry = () => {
    setGameState(GameState.PLAYING);
  };

  const handleMenu = () => {
    setGameState(GameState.MENU);
    setCurrentBeatMap(null);
  };

  const activeConfig = configs.find(c => c.id === activeConfigId) || configs[0];

  return (
    <div className="w-full h-screen bg-slate-950 text-white overflow-hidden font-sans">
      
      {gameState === GameState.MENU && (
        <Menu 
          onStartGame={handleStartGame} 
          onOpenSettings={() => setIsSettingsOpen(true)}
          activeConfig={activeConfig}
          lang={lang}
          onToggleLang={toggleLang}
        />
      )}

      {gameState === GameState.PLAYING && currentBeatMap && (
        <GameCanvas 
          beatMap={currentBeatMap} 
          onGameOver={handleGameOver} 
          onExit={handleMenu}
        />
      )}

      {gameState === GameState.GAME_OVER && lastStats && (
        <>
           <div className="absolute inset-0 bg-slate-900 z-0" />
           <Results 
             stats={lastStats} 
             onRetry={handleRetry} 
             onMenu={handleMenu} 
           />
        </>
      )}

      <ModelSettings 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        configs={configs}
        activeConfigId={activeConfigId}
        onSaveConfigs={handleSaveConfigs}
        lang={lang}
      />
    </div>
  );
};

export default App;
