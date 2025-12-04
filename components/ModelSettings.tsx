import React, { useState, useEffect } from 'react';
import { ModelConfig, AIProvider, Language } from '../types';
import { Plus, Trash2, Save, X, Settings2 } from 'lucide-react';
import { t } from '../utils/i18n';

interface ModelSettingsProps {
  isOpen: boolean;
  onClose: () => void;
  configs: ModelConfig[];
  activeConfigId: string;
  onSaveConfigs: (configs: ModelConfig[], activeId: string) => void;
  lang: Language;
}

const DEFAULT_PROVIDERS: { value: AIProvider; label: string; defaultModel: string }[] = [
  { value: 'google', label: 'Google (Gemini)', defaultModel: 'gemini-2.5-flash' },
  { value: 'openai', label: 'OpenAI (GPT)', defaultModel: 'gpt-4o-mini' },
  { value: 'deepseek', label: 'DeepSeek', defaultModel: 'deepseek-chat' },
  { value: 'anthropic', label: 'Anthropic (Claude)', defaultModel: 'claude-3-5-sonnet-latest' },
  { value: 'ollama', label: 'Ollama (Local)', defaultModel: 'llama3' },
];

const ModelSettings: React.FC<ModelSettingsProps> = ({ isOpen, onClose, configs, activeConfigId, onSaveConfigs, lang }) => {
  const [localConfigs, setLocalConfigs] = useState<ModelConfig[]>(configs);
  const [selectedConfigId, setSelectedConfigId] = useState<string>(activeConfigId);
  const [activeId, setActiveId] = useState<string>(activeConfigId);

  useEffect(() => {
    setLocalConfigs(configs);
    setSelectedConfigId(activeConfigId);
    setActiveId(activeConfigId);
  }, [configs, activeConfigId, isOpen]);

  if (!isOpen) return null;

  const handleAddConfig = () => {
    const newId = Date.now().toString();
    const newConfig: ModelConfig = {
      id: newId,
      name: 'New Config',
      provider: 'openai',
      apiKey: '',
      baseUrl: '',
      modelName: 'gpt-4o-mini'
    };
    setLocalConfigs([...localConfigs, newConfig]);
    setSelectedConfigId(newId);
  };

  const handleUpdateConfig = (id: string, updates: Partial<ModelConfig>) => {
    setLocalConfigs(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
  };

  const handleDeleteConfig = (id: string) => {
    const newConfigs = localConfigs.filter(c => c.id !== id);
    setLocalConfigs(newConfigs);
    if (selectedConfigId === id && newConfigs.length > 0) {
      setSelectedConfigId(newConfigs[0].id);
    }
    if (activeId === id && newConfigs.length > 0) {
      setActiveId(newConfigs[0].id);
    }
  };

  const handleSave = () => {
    onSaveConfigs(localConfigs, activeId);
    onClose();
  };

  const selectedConfig = localConfigs.find(c => c.id === selectedConfigId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-slate-900 w-full max-w-4xl h-[600px] rounded-2xl shadow-2xl flex overflow-hidden border border-slate-700">
        
        {/* Left Sidebar: Config List */}
        <div className="w-1/3 bg-slate-50 dark:bg-slate-950 border-r border-slate-700 flex flex-col">
          <div className="p-4 border-b border-slate-700 flex justify-between items-center">
            <h2 className="font-bold text-slate-700 dark:text-slate-200">{t(lang, 'configList')}</h2>
            <button onClick={handleAddConfig} className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded transition">
              <Plus className="w-5 h-5 text-blue-500" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-2">
            {localConfigs.map(config => (
              <div 
                key={config.id}
                onClick={() => setSelectedConfigId(config.id)}
                className={`p-3 rounded-lg cursor-pointer transition flex items-center gap-3 border ${
                  selectedConfigId === config.id 
                    ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-500' 
                    : 'hover:bg-slate-200 dark:hover:bg-slate-800 border-transparent'
                }`}
              >
                <div className={`w-1 h-8 rounded-full ${activeId === config.id ? 'bg-blue-500' : 'bg-slate-300 dark:bg-slate-700'}`} />
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-sm text-slate-800 dark:text-slate-200 truncate">{config.name}</div>
                  <div className="text-xs text-slate-500 truncate capitalize">{config.provider}</div>
                </div>
                {activeId === config.id && <Settings2 className="w-4 h-4 text-blue-500" />}
              </div>
            ))}
          </div>
        </div>

        {/* Right Content: Config Form */}
        <div className="w-2/3 bg-white dark:bg-slate-900 flex flex-col">
          <div className="p-4 border-b border-slate-700 flex justify-between items-center">
            <h2 className="font-bold text-lg text-slate-800 dark:text-white flex items-center gap-2">
              <Settings2 className="w-5 h-5" />
              {t(lang, 'configTitle')}
            </h2>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition">
              <X className="w-5 h-5 text-slate-500" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            {selectedConfig ? (
              <div className="space-y-6">
                
                {/* Active Button */}
                <div className="flex justify-between items-center bg-slate-100 dark:bg-slate-800 p-4 rounded-xl">
                  <div className="text-sm text-slate-500 dark:text-slate-400">
                    {activeId === selectedConfig.id ? "Current Active Config" : "Set as active to use this configuration"}
                  </div>
                  <button 
                    onClick={() => setActiveId(selectedConfig.id)}
                    disabled={activeId === selectedConfig.id}
                    className={`px-4 py-2 rounded-lg text-sm font-bold transition ${
                      activeId === selectedConfig.id 
                        ? 'bg-green-500/20 text-green-500 cursor-default' 
                        : 'bg-blue-600 hover:bg-blue-500 text-white'
                    }`}
                  >
                    {activeId === selectedConfig.id ? "Active" : "Set Active"}
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t(lang, 'configName')}</label>
                    <input 
                      type="text" 
                      value={selectedConfig.name}
                      onChange={(e) => handleUpdateConfig(selectedConfig.id, { name: e.target.value })}
                      className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t(lang, 'provider')}</label>
                    <select
                      value={selectedConfig.provider}
                      onChange={(e) => {
                        const newProvider = e.target.value as AIProvider;
                        const defaultModel = DEFAULT_PROVIDERS.find(p => p.value === newProvider)?.defaultModel || '';
                        handleUpdateConfig(selectedConfig.id, { provider: newProvider, modelName: defaultModel });
                      }}
                      className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-slate-900 dark:text-white"
                    >
                      {DEFAULT_PROVIDERS.map(p => (
                        <option key={p.value} value={p.value}>{p.label}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t(lang, 'apiKey')}</label>
                    <input 
                      type="password" 
                      value={selectedConfig.apiKey}
                      onChange={(e) => handleUpdateConfig(selectedConfig.id, { apiKey: e.target.value })}
                      placeholder={t(lang, 'apiKeyPlaceholder')}
                      className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-slate-900 dark:text-white placeholder-slate-400"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t(lang, 'baseUrl')}</label>
                    <input 
                      type="text" 
                      value={selectedConfig.baseUrl || ''}
                      onChange={(e) => handleUpdateConfig(selectedConfig.id, { baseUrl: e.target.value })}
                      placeholder="https://api.example.com/v1"
                      className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-slate-900 dark:text-white placeholder-slate-400 font-mono text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t(lang, 'modelName')}</label>
                    <input 
                      type="text" 
                      value={selectedConfig.modelName}
                      onChange={(e) => handleUpdateConfig(selectedConfig.id, { modelName: e.target.value })}
                      className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-slate-900 dark:text-white font-mono text-sm"
                    />
                  </div>

                  <div className="pt-4 flex justify-end">
                     <button 
                       onClick={() => handleDeleteConfig(selectedConfig.id)}
                       className="flex items-center gap-2 text-red-500 hover:text-red-400 text-sm font-bold px-3 py-2 rounded transition hover:bg-red-500/10"
                     >
                       <Trash2 className="w-4 h-4" /> Delete Config
                     </button>
                  </div>
                </div>

              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-slate-500">
                Select a config to edit
              </div>
            )}
          </div>

          <div className="p-4 border-t border-slate-700 flex justify-end gap-3 bg-slate-50 dark:bg-slate-950">
            <button 
              onClick={onClose}
              className="px-6 py-3 rounded-lg text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-200 dark:hover:bg-slate-800 transition"
            >
              {t(lang, 'cancel')}
            </button>
            <button 
              onClick={handleSave}
              className="px-6 py-3 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-lg font-bold hover:opacity-90 transition flex items-center gap-2"
            >
              <Save className="w-5 h-5" />
              {t(lang, 'saveAndClose')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModelSettings;
