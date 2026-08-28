import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, Clock, Volume2, Moon, Coffee } from 'lucide-react';
import { ActiveAlarmRing } from '../types';
import { ALARM_SOUND_LABELS } from '../utils/audio';

interface AlarmRingingModalProps {
  alarm: ActiveAlarmRing | null;
  onDismiss: () => void;
  onSnooze: (minutes: number) => void;
}

export const AlarmRingingModal: React.FC<AlarmRingingModalProps> = ({
  alarm,
  onDismiss,
  onSnooze,
}) => {
  if (!alarm) return null;

  const soundInfo = ALARM_SOUND_LABELS[alarm.sound] || { name: 'Alarme', description: '' };
  const currentTimeStr = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  return (
    <AnimatePresence>
      <div
        id="alarm-ringing-overlay"
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-md text-white"
        role="dialog"
        aria-modal="true"
        aria-labelledby="alarm-modal-title"
      >
        {/* Pulsing visual glow */}
        <motion.div
          animate={{ scale: [1, 1.25, 1], opacity: [0.15, 0.45, 0.15] }}
          transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
          className="absolute w-80 h-80 rounded-full bg-amber-500/25 blur-3xl pointer-events-none"
        />

        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="relative z-10 w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl text-center"
        >
          {/* Animated Alarm Icon */}
          <div className="flex justify-center mb-6">
            <motion.div
              animate={{ rotate: [-12, 12, -12, 12, 0] }}
              transition={{ repeat: Infinity, duration: 1.2, ease: 'easeInOut' }}
              className="w-20 h-20 rounded-full bg-amber-500/20 border-2 border-amber-500/40 flex items-center justify-center text-amber-400 shadow-inner"
            >
              <Bell className="w-10 h-10" />
            </motion.div>
          </div>

          <div className="text-6xl font-bold tracking-tight text-white mb-2 font-mono">
            {currentTimeStr}
          </div>

          <h2 id="alarm-modal-title" className="text-2xl font-semibold text-amber-400 mb-2">
            {alarm.title}
          </h2>

          <p className="text-sm text-slate-400 mb-6 flex items-center justify-center gap-2">
            <Volume2 className="w-4 h-4 text-amber-500" />
            <span>{soundInfo.name} • {soundInfo.description}</span>
          </p>

          {alarm.type === 'smart' && (
            <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-3.5 mb-8 text-xs text-slate-300 flex items-center justify-center gap-2">
              <Moon className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>Despertar inteligente calculado a partir do momento em que parou de usar o celular.</span>
            </div>
          )}

          {/* Controls */}
          <div className="space-y-3">
            <button
              id="btn-dismiss-alarm"
              onClick={onDismiss}
              className="w-full py-4 px-6 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-lg shadow-lg hover:shadow-amber-500/20 transition-all flex items-center justify-center gap-2 active:scale-98 cursor-pointer"
            >
              <Coffee className="w-5 h-5" />
              <span>Parar e Despertar</span>
            </button>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                id="btn-snooze-5"
                onClick={() => onSnooze(5)}
                className="py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-sm border border-slate-700 transition flex items-center justify-center gap-1.5 active:scale-98 cursor-pointer"
              >
                <Clock className="w-4 h-4 text-slate-400" />
                <span>Adiar 5 min</span>
              </button>

              <button
                id="btn-snooze-10"
                onClick={() => onSnooze(10)}
                className="py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-sm border border-slate-700 transition flex items-center justify-center gap-1.5 active:scale-98 cursor-pointer"
              >
                <Clock className="w-4 h-4 text-slate-400" />
                <span>Adiar 10 min</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
