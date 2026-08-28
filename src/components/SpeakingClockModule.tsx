import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Volume2,
  Headphones,
  Speaker,
  Play,
  Clock,
  Sparkles,
  Sliders,
  Bell,
  CheckCircle2,
  History,
} from 'lucide-react';
import { SpeakingClockConfig } from '../types';
import {
  getAvailableVoices,
  speakCurrentTime,
  getNextAnnouncementTime,
  formatTimeForSpeech,
} from '../utils/speech';

interface SpeakingClockModuleProps {
  config: SpeakingClockConfig;
  onUpdateConfig: (config: SpeakingClockConfig) => void;
}

export const SpeakingClockModule: React.FC<SpeakingClockModuleProps> = ({
  config,
  onUpdateConfig,
}) => {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [isSpeakingTest, setIsSpeakingTest] = useState(false);
  const [countdownText, setCountdownText] = useState<string>('');
  const [recentLogs, setRecentLogs] = useState<Array<{ time: string; text: string }>>([
    {
      time: new Date(Date.now() - 900000).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      text: 'São 14 horas e 15 minutos (Anúncio automático)',
    },
  ]);

  useEffect(() => {
    getAvailableVoices().then((v) => {
      setVoices(v);
      if (!config.voiceURI && v.length > 0) {
        const ptVoice = v.find((voice) => voice.lang.startsWith('pt'));
        if (ptVoice) {
          onUpdateConfig({ ...config, voiceURI: ptVoice.voiceURI });
        }
      }
    });
  }, []);

  // Update countdown to next announcement
  useEffect(() => {
    const updateCountdown = () => {
      const next = getNextAnnouncementTime(config);
      if (!next || !config.enabled) {
        setCountdownText('Desativado');
        return;
      }
      const totalSecs = Math.floor(next.msRemaining / 1000);
      const mins = Math.floor(totalSecs / 60);
      const secs = totalSecs % 60;
      setCountdownText(`${mins}m ${String(secs).padStart(2, '0')}s`);
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [config]);

  const handleTestSpeech = async () => {
    setIsSpeakingTest(true);
    await speakCurrentTime(config);
    setIsSpeakingTest(false);

    const now = new Date();
    const speechStr = formatTimeForSpeech(now, config.style);
    setRecentLogs((prev) => [
      {
        time: now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        text: speechStr,
      },
      ...prev.slice(0, 4),
    ]);
  };

  const ptVoices = voices.filter((v) => v.lang.startsWith('pt') || v.lang.includes('BR'));
  const otherVoices = voices.filter((v) => !v.lang.startsWith('pt') && !v.lang.includes('BR'));

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Speaking Clock Header & Master Toggle */}
      <section
        id="card-speaking-clock-hero"
        className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-sky-500/20 text-sky-300 border border-sky-500/30 mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Módulo 2: Relógio Falante com Voz Nativa (TTS)</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Hora Falante Automática
            </h2>
            <p className="text-sm text-slate-300 mt-1.5 max-w-2xl leading-relaxed">
              O relógio fala a hora em voz alta ou discretamente no fone de ouvido nos intervalos que você definir.
              Ideal para saber as horas sem precisar olhar para o celular enquanto trabalha, se arruma ou descansa.
            </p>
          </div>

          {/* Master Switch */}
          <div className="flex items-center gap-3 bg-slate-800/90 border border-slate-700/80 rounded-2xl p-4 shrink-0">
            <div className="text-right">
              <div className="text-xs font-semibold text-slate-200">Hora Falante</div>
              <div className="text-[11px] text-slate-400">
                {config.enabled ? 'Ativado' : 'Desativado'}
              </div>
            </div>
            <button
              id="toggle-speaking-clock"
              role="switch"
              aria-checked={config.enabled}
              onClick={() => onUpdateConfig({ ...config, enabled: !config.enabled })}
              className={`w-14 h-8 flex items-center rounded-full p-1 transition-colors cursor-pointer ${
                config.enabled ? 'bg-sky-500' : 'bg-slate-700'
              }`}
            >
              <div
                className={`bg-white w-6 h-6 rounded-full shadow-md transform transition-transform ${
                  config.enabled ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Live Status & Quick Test Bar */}
        <div className="mt-6 pt-6 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-4">
            <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-sky-400" />
              <span>Próximo Anúncio</span>
            </div>
            <div className="text-2xl font-bold font-mono text-white">
              {countdownText}
            </div>
            <div className="text-[11px] text-slate-400 mt-1">
              Intervalo de {config.intervalMinutes} em {config.intervalMinutes} min
            </div>
          </div>

          <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-4">
            <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1 flex items-center gap-1.5">
              {config.audioRoutingMode === 'headphone' ? (
                <Headphones className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Speaker className="w-3.5 h-3.5 text-amber-400" />
              )}
              <span>Modo de Saída</span>
            </div>
            <div className="text-lg font-bold text-white">
              {config.audioRoutingMode === 'headphone' ? 'Fone de Ouvido' : 'Alto-Falante Normal'}
            </div>
            <div className="text-[11px] text-slate-400 mt-1">
              Voz sintetizada pt-BR nativa
            </div>
          </div>

          <div className="flex items-center justify-center p-4 bg-slate-800/60 border border-slate-700/60 rounded-2xl">
            <button
              id="btn-test-speaking-clock"
              type="button"
              onClick={handleTestSpeech}
              disabled={isSpeakingTest}
              className="w-full py-3 px-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer active:scale-95 shadow-md disabled:opacity-50"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{isSpeakingTest ? 'Falando agora...' : 'Ouvir Demonstração'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Main Settings Form */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Interval & Time Range Box */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-5">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="p-2 rounded-xl bg-sky-100 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">
                Intervalo e Período de Atividade
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Defina de que hora até que hora e com que frequência quer ouvir
              </p>
            </div>
          </div>

          {/* Interval Presets */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Frequência da Fala
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
              {[
                { min: 1, label: '1 min (Teste)' },
                { min: 5, label: '5 min' },
                { min: 10, label: '10 min' },
                { min: 15, label: '15 min' },
                { min: 30, label: '30 min' },
                { min: 60, label: '1 hora' },
              ].map((item) => (
                <button
                  key={item.min}
                  id={`btn-interval-${item.min}`}
                  type="button"
                  onClick={() => onUpdateConfig({ ...config, intervalMinutes: item.min })}
                  className={`py-2 px-1 text-center text-xs rounded-xl border transition cursor-pointer ${
                    config.intervalMinutes === item.min
                      ? 'bg-sky-500 text-slate-950 border-sky-500 font-bold shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-sky-400'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Time range: Start and End */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="input-speech-start" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Iniciar falas a partir de:
              </label>
              <input
                id="input-speech-start"
                type="time"
                value={config.startTime}
                onChange={(e) => onUpdateConfig({ ...config, startTime: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
              />
              <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 block">Ex: 07:00 da manhã</span>
            </div>

            <div>
              <label htmlFor="input-speech-end" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Parar falas às:
              </label>
              <input
                id="input-speech-end"
                type="time"
                value={config.endTime}
                onChange={(e) => onUpdateConfig({ ...config, endTime: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
              />
              <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 block">Ex: 22:00 da noite</span>
            </div>
          </div>

          {/* Output Device Mode */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Modo de Audição
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                id="btn-mode-headphone"
                onClick={() => onUpdateConfig({ ...config, audioRoutingMode: 'headphone' })}
                className={`p-3 rounded-2xl border text-left flex items-start gap-3 transition cursor-pointer ${
                  config.audioRoutingMode === 'headphone'
                    ? 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/30'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                }`}
              >
                <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 shrink-0">
                  <Headphones className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">Fone de Ouvido</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Discreto e focado enquanto você se exercita ou trabalha
                  </div>
                </div>
              </button>

              <button
                type="button"
                id="btn-mode-speaker"
                onClick={() => onUpdateConfig({ ...config, audioRoutingMode: 'speaker' })}
                className={`p-3 rounded-2xl border text-left flex items-start gap-3 transition cursor-pointer ${
                  config.audioRoutingMode === 'speaker'
                    ? 'border-amber-500 bg-amber-50/60 dark:bg-amber-950/30'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                }`}
              >
                <div className="p-2 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 shrink-0">
                  <Speaker className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">Alto-falante Normal</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Ouve pelo som normal do celular no quarto ou cozinha
                  </div>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Voice Customization & TTS Parameters */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-5">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="p-2 rounded-xl bg-sky-100 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">
                Voz, Estilo e Frase Falada
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Personalize o tom, velocidade e formato da frase
              </p>
            </div>
          </div>

          {/* Voice Selector */}
          <div>
            <label htmlFor="select-tts-voice" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Voz do Sistema (Android / Navegador)
            </label>
            <select
              id="select-tts-voice"
              value={config.voiceURI}
              onChange={(e) => onUpdateConfig({ ...config, voiceURI: e.target.value })}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
            >
              {ptVoices.length > 0 && (
                <optgroup label="Vozes em Português (Brasil / Portugal)">
                  {ptVoices.map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      🇧🇷 {v.name} ({v.lang})
                    </option>
                  ))}
                </optgroup>
              )}
              {otherVoices.length > 0 && (
                <optgroup label="Outras Vozes Instaladas no Dispositivo">
                  {otherVoices.map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </optgroup>
              )}
              {voices.length === 0 && (
                <option value="">Voz padrão do sistema Android / Navegador</option>
              )}
            </select>
          </div>

          {/* Style of announcement */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Estilo da Frase
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'standard', name: 'Padrão', example: '"Atenção, agora são..."' },
                { id: 'natural', name: 'Casual', example: '"São duas e meia da..."' },
                { id: 'short', name: 'Curto', example: '"14 horas e 30"' },
              ].map((styleItem) => (
                <button
                  key={styleItem.id}
                  type="button"
                  onClick={() => onUpdateConfig({ ...config, style: styleItem.id as SpeakingClockConfig['style'] })}
                  className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                    config.style === styleItem.id
                      ? 'border-sky-500 bg-sky-50/60 dark:bg-sky-950/40'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                  }`}
                >
                  <div className="text-xs font-bold text-slate-900 dark:text-white">{styleItem.name}</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                    {styleItem.example}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Speech Rate (Speed) & Volume */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                <span>Velocidade</span>
                <span className="font-mono">{config.rate}x</span>
              </div>
              <input
                id="range-speech-rate"
                type="range"
                min="0.8"
                max="1.4"
                step="0.1"
                value={config.rate}
                onChange={(e) => onUpdateConfig({ ...config, rate: Number(e.target.value) })}
                className="w-full accent-sky-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-0.5">
                <span>0.8x Calmo</span>
                <span>1.4x Rápido</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                <span>Volume da Voz</span>
                <span className="font-mono">{Math.round(config.volume * 100)}%</span>
              </div>
              <input
                id="range-speech-volume"
                type="range"
                min="0.1"
                max="1"
                step="0.05"
                value={config.volume}
                onChange={(e) => onUpdateConfig({ ...config, volume: Number(e.target.value) })}
                className="w-full accent-sky-500 cursor-pointer"
              />
            </div>
          </div>

          {/* Chime Prefix Toggle */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <div className="flex items-center gap-2.5">
              <Bell className="w-4 h-4 text-sky-500" />
              <div>
                <div className="text-xs font-semibold text-slate-900 dark:text-white">
                  Sinal sonoro suave antes da voz
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Toca um bipe discreto de chamada antes de pronunciar a hora
                </div>
              </div>
            </div>
            <input
              id="check-speech-chime"
              type="checkbox"
              checked={config.playChime}
              onChange={(e) => onUpdateConfig({ ...config, playChime: e.target.checked })}
              className="w-4 h-4 accent-sky-500 rounded cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Spoken History Card */}
      <section
        id="section-speech-logs"
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm"
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-sm">
            <History className="w-4 h-4 text-sky-500" />
            <span>Últimas Horas Pronunciadas</span>
          </div>
          <span className="text-xs text-slate-400">Histórico desta sessão</span>
        </div>

        <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
          {recentLogs.map((log, idx) => (
            <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span className="text-slate-700 dark:text-slate-300">{log.text}</span>
              </div>
              <span className="text-slate-400 font-mono">{log.time}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
