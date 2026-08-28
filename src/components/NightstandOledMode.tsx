import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Moon, EyeOff, ShieldCheck, X, Sparkles, Smartphone } from 'lucide-react';
import { SleepSessionState, SmartSleepConfig } from '../types';

interface NightstandOledModeProps {
  isOpen: boolean;
  onClose: () => void;
  sleepState: SleepSessionState;
  sleepConfig: SmartSleepConfig;
  onSimulateTouch: () => void;
  onSimulateScreenOff: () => void;
}

export const NightstandOledMode: React.FC<NightstandOledModeProps> = ({
  isOpen,
  onClose,
  sleepState,
  sleepConfig,
  onSimulateTouch,
  onSimulateScreenOff,
}) => {
  const [timeStr, setTimeStr] = useState('');
  const [inactivitySeconds, setInactivitySeconds] = useState(0);

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      if (sleepState.lastInteractionTime) {
        const diff = Math.floor((Date.now() - sleepState.lastInteractionTime) / 1000);
        setInactivitySeconds(Math.max(0, diff));
      }
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [sleepState.lastInteractionTime]);

  if (!isOpen) return null;

  const wakeTimeFormatted = sleepState.scheduledWakeTime
    ? new Date(sleepState.scheduledWakeTime).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    : '--:--';

  const formatSecs = (totalSecs: number) => {
    const m = Math.floor(totalSecs / 60);
    const s = totalSecs % 60;
    if (m === 0) return `${s}s`;
    return `${m}m ${s}s`;
  };

  return (
    <div
      id="nightstand-oled-screen"
      className="fixed inset-0 z-40 bg-black text-neutral-400 flex flex-col justify-between p-6 select-none cursor-default font-sans"
    >
      {/* Top bar with quick exit */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-neutral-500">
          <Moon className="w-4 h-4 text-amber-500/80" />
          <span>Modo Mesa de Cabeceira OLED</span>
        </div>
        <button
          id="btn-close-nightstand"
          onClick={onClose}
          className="p-2.5 rounded-full bg-neutral-900 text-neutral-400 hover:text-white hover:bg-neutral-800 transition"
          title="Fechar modo noturno"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Center Display */}
      <div className="flex flex-col items-center justify-center my-auto text-center space-y-6">
        {/* Status pill */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium bg-neutral-900 border border-neutral-800 text-neutral-300">
          {sleepState.isScreenOff ? (
            <>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Tela Apagada • Celular em repouso há {formatSecs(inactivitySeconds)}</span>
            </>
          ) : (
            <>
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <span>Aguardando celular ficar em repouso</span>
            </>
          )}
        </div>

        {/* Large clock */}
        <div className="font-mono text-7xl sm:text-8xl md:text-9xl font-extralight tracking-tight text-neutral-100">
          {timeStr || '00:00:00'}
        </div>

        {/* Scheduled Alarm readout */}
        <motion.div
          animate={{ opacity: [0.8, 1, 0.8] }}
          transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
          className="bg-neutral-950 border border-neutral-800/80 rounded-2xl p-5 max-w-sm w-full"
        >
          <div className="text-xs uppercase tracking-wider text-amber-500 font-semibold mb-1 flex items-center justify-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Despertador Inteligente
          </div>
          <div className="text-4xl font-bold text-white font-mono tracking-tight my-1">
            {wakeTimeFormatted}
          </div>
          <p className="text-xs text-neutral-400 mt-1">
            Meta: <strong className="text-neutral-200">{sleepConfig.targetSleepHours}h de sono</strong> contadas a partir do momento em que parou de usar o celular.
          </p>
        </motion.div>

        {/* Interactivity cancellation warning */}
        <div className="max-w-md bg-neutral-900/60 border border-neutral-800/60 rounded-xl p-3.5 text-xs text-neutral-400 flex items-start gap-3 text-left">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <p>
            <strong>Regra Inteligente:</strong> Se você voltar a mexer no celular durante a noite, o despertador será imediatamente desfeito e só será reagendado quando você de fato parar de usar.
          </p>
        </div>
      </div>

      {/* Bottom controls to simulate action on mobile browser */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4 border-t border-neutral-900">
        <button
          id="btn-simulate-touch"
          onClick={onSimulateTouch}
          className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-medium flex items-center justify-center gap-2 border border-neutral-700 transition active:scale-95"
        >
          <Smartphone className="w-4 h-4 text-amber-400" />
          <span>Simular: Mexer no celular (Reiniciar alarme)</span>
        </button>

        <button
          id="btn-simulate-screen-off"
          onClick={onSimulateScreenOff}
          className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-neutral-200 text-xs font-medium flex items-center justify-center gap-2 border border-neutral-800 transition"
        >
          <EyeOff className="w-4 h-4" />
          <span>Simular: Tela Apagada / Repouso Imediato</span>
        </button>
      </div>
    </div>
  );
};
