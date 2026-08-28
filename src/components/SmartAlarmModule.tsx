import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Moon,
  Clock,
  Volume2,
  Play,
  Square,
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  Smartphone,
  EyeOff,
  Plus,
  Trash2,
  Briefcase,
  Smile,
  Bed,
  CheckCircle2,
} from 'lucide-react';
import {
  SmartSleepConfig,
  SleepSessionState,
  AlarmSoundId,
  StandardAlarm,
  WorkShiftConfig,
  TaskShiftFilter,
} from '../types';
import { ALARM_SOUND_LABELS, previewAlarmSound } from '../utils/audio';
import { getDayStatus } from '../utils/workShift';

interface SmartAlarmModuleProps {
  sleepConfig: SmartSleepConfig;
  onUpdateSleepConfig: (config: SmartSleepConfig) => void;
  sleepState: SleepSessionState;
  onSimulateTouch: () => void;
  onSimulateScreenOff: () => void;
  standardAlarms: StandardAlarm[];
  onUpdateStandardAlarms: (alarms: StandardAlarm[]) => void;
  workShift: WorkShiftConfig;
  onOpenNightstand: () => void;
}

export const SmartAlarmModule: React.FC<SmartAlarmModuleProps> = ({
  sleepConfig,
  onUpdateSleepConfig,
  sleepState,
  onSimulateTouch,
  onSimulateScreenOff,
  standardAlarms,
  onUpdateStandardAlarms,
  workShift,
  onOpenNightstand,
}) => {
  const [playingPreview, setPlayingPreview] = useState<AlarmSoundId | null>(null);
  const [isAddingAlarm, setIsAddingAlarm] = useState(false);
  const [newAlarmTime, setNewAlarmTime] = useState('06:00');
  const [newAlarmLabel, setNewAlarmLabel] = useState('Alarme Plantão');
  const [newAlarmShift, setNewAlarmShift] = useState<TaskShiftFilter>('work_only');
  const [newAlarmSound, setNewAlarmSound] = useState<AlarmSoundId>('radar');

  const todayStatus = getDayStatus(new Date(), workShift);

  const handleTestSound = (sound: AlarmSoundId) => {
    if (playingPreview === sound) {
      setPlayingPreview(null);
    } else {
      setPlayingPreview(sound);
      previewAlarmSound(sound, sleepConfig.volume);
      setTimeout(() => {
        setPlayingPreview(null);
      }, 2500);
    }
  };

  const handleAddAlarm = (e: React.FormEvent) => {
    e.preventDefault();
    const newAlarm: StandardAlarm = {
      id: `alarm_${Date.now()}`,
      label: newAlarmLabel || 'Alarme Personalizado',
      time: newAlarmTime,
      days: [0, 1, 2, 3, 4, 5, 6],
      enabled: true,
      sound: newAlarmSound,
      shiftCondition: newAlarmShift,
    };
    onUpdateStandardAlarms([...standardAlarms, newAlarm]);
    setIsAddingAlarm(false);
    setNewAlarmLabel('');
  };

  const handleToggleAlarm = (id: string) => {
    onUpdateStandardAlarms(
      standardAlarms.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a))
    );
  };

  const handleDeleteAlarm = (id: string) => {
    onUpdateStandardAlarms(standardAlarms.filter((a) => a.id !== id));
  };

  const wakeTimeStr = sleepState.scheduledWakeTime
    ? new Date(sleepState.scheduledWakeTime).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    : '--:--';

  const lastTimeStr = sleepState.lastInteractionTime
    ? new Date(sleepState.lastInteractionTime).toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    : 'Agora';

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Hero Smart Auto-Sleep Monitor Card */}
      <section
        id="card-smart-sleep-monitor"
        className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden"
      >
        {/* Subtle decorative glow */}
        <div className="absolute -right-16 -top-16 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30 mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Módulo 1: Despertar Inteligente Automático</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Sono Baseado no Uso do Celular
            </h2>
            <p className="text-sm text-slate-300 mt-1.5 max-w-2xl leading-relaxed">
              O aplicativo monitora o momento em que você <strong>apaga a tela e para de usar o celular</strong>.
              A partir daquele instante, calcula exatamente suas horas de sono e agenda o alarme. Se você voltar a mexer no aparelho,
              o alarme é <strong>apagado na hora</strong> até você parar de vez!
            </p>
          </div>

          {/* Master Enable Toggle */}
          <div className="flex items-center gap-3 bg-slate-800/90 border border-slate-700/80 rounded-2xl p-4 shrink-0">
            <div className="text-right">
              <div className="text-xs font-semibold text-slate-200">Monitoramento</div>
              <div className="text-[11px] text-slate-400">
                {sleepConfig.enabled ? 'Ativo e vigilante' : 'Pausado'}
              </div>
            </div>
            <button
              id="toggle-smart-sleep"
              role="switch"
              aria-checked={sleepConfig.enabled}
              onClick={() => onUpdateSleepConfig({ ...sleepConfig, enabled: !sleepConfig.enabled })}
              className={`w-14 h-8 flex items-center rounded-full p-1 transition-colors cursor-pointer ${
                sleepConfig.enabled ? 'bg-amber-500' : 'bg-slate-700'
              }`}
            >
              <div
                className={`bg-white w-6 h-6 rounded-full shadow-md transform transition-transform ${
                  sleepConfig.enabled ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Live Inactivity & Schedule Radar Box */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 pt-6 border-t border-slate-800">
          {/* Box 1: Status do Celular */}
          <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="font-semibold uppercase tracking-wider">Status da Tela / Celular</span>
              <Smartphone className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span
                  className={`w-3 h-3 rounded-full ${
                    sleepState.isScreenOff ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                  }`}
                />
                <span className="text-base font-bold text-white">
                  {sleepState.isScreenOff ? 'Tela Apagada (Em repouso)' : 'Celular Sendo Usado'}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Última interação detectada: <span className="text-slate-200 font-mono">{lastTimeStr}</span>
              </p>
            </div>
            {sleepState.interruptionCount > 0 && (
              <div className="mt-3 pt-2 border-t border-slate-700/50 text-[11px] text-amber-300 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>Alarme recalculado {sleepState.interruptionCount}x após mexer no celular</span>
              </div>
            )}
          </div>

          {/* Box 2: Horário de Despertar Calculado */}
          <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="font-semibold uppercase tracking-wider">Despertador Agendado</span>
              <Clock className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <div className="text-3xl font-extrabold text-white font-mono tracking-tight">
                {wakeTimeStr}
              </div>
              <p className="text-xs text-slate-300 mt-1">
                Garantindo <strong className="text-amber-400">{sleepState.sleepTargetAppliedHours}h de sono</strong> reais
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-slate-700/50 text-[11px] text-slate-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Contado desde o último toque na tela</span>
            </div>
          </div>

          {/* Box 3: Escala & Meta de Sono */}
          <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="font-semibold uppercase tracking-wider">Regra de Escala ({workShift.type})</span>
              {todayStatus.isWork ? (
                <Briefcase className="w-4 h-4 text-emerald-400" />
              ) : (
                <Smile className="w-4 h-4 text-amber-400" />
              )}
            </div>
            <div>
              <span
                className={`inline-block text-xs font-bold px-2 py-0.5 rounded-md mb-1.5 ${todayStatus.badgeClass}`}
              >
                Hoje: {todayStatus.label}
              </span>
              <p className="text-xs text-slate-300">
                {todayStatus.isWork
                  ? `Meta padrão: ${sleepConfig.targetSleepHours}h de descanso`
                  : sleepConfig.adjustForWorkShift
                  ? `Meta de Folga ativada: ${sleepConfig.offDayTargetHours}h de descanso extra!`
                  : `Meta: ${sleepConfig.targetSleepHours}h de descanso`}
              </p>
            </div>
            <button
              id="btn-quick-nightstand"
              onClick={onOpenNightstand}
              className="mt-3 py-1.5 px-3 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-medium border border-amber-500/30 flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Moon className="w-3.5 h-3.5" />
              <span>Abrir Modo Noturno OLED</span>
            </button>
          </div>
        </div>

        {/* Live action bar to simulate screen off / touch events on web */}
        <div className="mt-5 p-3.5 bg-slate-950/70 border border-slate-800 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-300">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              <strong>Dica de Uso:</strong> Você pode bloquear a tela ou trocar de app no celular para testar a detecção nativa. Ou usar os botões de simulação:
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              id="btn-simulate-screen-off-main"
              onClick={onSimulateScreenOff}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium border border-slate-700 flex items-center gap-1.5 cursor-pointer active:scale-95 transition"
            >
              <EyeOff className="w-3.5 h-3.5 text-amber-400" />
              <span>Simular Tela Apagada</span>
            </button>
            <button
              id="btn-simulate-touch-main"
              onClick={onSimulateTouch}
              className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-medium border border-amber-500/30 flex items-center gap-1.5 cursor-pointer active:scale-95 transition"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Simular Mexer no Celular</span>
            </button>
          </div>
        </div>
      </section>

      {/* Settings Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sleep & Inactivity Configurations */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-5">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="p-2 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
              <Bed className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">
                Preferências de Sono e Inatividade
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Ajuste quantas horas você precisa dormir e a janela de repouso
              </p>
            </div>
          </div>

          {/* Target Sleep Hours */}
          <div>
            <div className="flex justify-between text-sm mb-2">
              <label htmlFor="select-target-sleep" className="font-medium text-slate-700 dark:text-slate-200">
                Horas de sono desejadas (Meta regular)
              </label>
              <span className="font-bold text-amber-600 dark:text-amber-400 font-mono">
                {sleepConfig.targetSleepHours} horas
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {[6.0, 7.0, 7.5, 8.0, 9.0].map((h) => (
                <button
                  key={h}
                  id={`btn-sleep-hours-${h}`}
                  type="button"
                  onClick={() => onUpdateSleepConfig({ ...sleepConfig, targetSleepHours: h })}
                  className={`py-2 text-xs font-semibold rounded-xl border transition cursor-pointer ${
                    sleepConfig.targetSleepHours === h
                      ? 'bg-amber-500 text-slate-950 border-amber-500 font-bold'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-amber-400'
                  }`}
                >
                  {h === 7.5 ? '7h30' : `${h}h`}
                </button>
              ))}
            </div>
          </div>

          {/* Sleep Window (Start & End) */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="input-sleep-window-start" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Janela de Dormir: Início
              </label>
              <input
                id="input-sleep-window-start"
                type="time"
                value={sleepConfig.sleepWindowStart}
                onChange={(e) => onUpdateSleepConfig({ ...sleepConfig, sleepWindowStart: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
              />
              <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 block">
                Mais ou menos a hora que vai pra cama
              </span>
            </div>

            <div>
              <label htmlFor="input-sleep-window-end" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Janela de Dormir: Limite
              </label>
              <input
                id="input-sleep-window-end"
                type="time"
                value={sleepConfig.sleepWindowEnd}
                onChange={(e) => onUpdateSleepConfig({ ...sleepConfig, sleepWindowEnd: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
              />
              <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 block">
                Até que horário monitora o sono
              </span>
            </div>
          </div>

          {/* Inactivity Threshold */}
          <div>
            <label htmlFor="select-inactivity-threshold" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Tempo sem tocar no celular para confirmar que dormiu
            </label>
            <select
              id="select-inactivity-threshold"
              value={sleepConfig.inactivityThresholdMinutes}
              onChange={(e) =>
                onUpdateSleepConfig({ ...sleepConfig, inactivityThresholdMinutes: Number(e.target.value) })
              }
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
            >
              <option value={1}>1 minuto (rápido para testes)</option>
              <option value={3}>3 minutos de tela apagada</option>
              <option value={5}>5 minutos de tela apagada (Recomendado)</option>
              <option value={10}>10 minutos de tela apagada</option>
              <option value={15}>15 minutos de tela apagada</option>
            </select>
          </div>

          {/* Shift-aware sleep extension */}
          <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-slate-800/80 border border-amber-200 dark:border-slate-700/80">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Smile className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  Dormir mais nos dias de Folga da Escala
                </span>
              </div>
              <input
                id="check-adjust-work-shift"
                type="checkbox"
                checked={sleepConfig.adjustForWorkShift}
                onChange={(e) => onUpdateSleepConfig({ ...sleepConfig, adjustForWorkShift: e.target.checked })}
                className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
              />
            </div>
            {sleepConfig.adjustForWorkShift && (
              <div className="mt-3 pt-2 border-t border-amber-200/60 dark:border-slate-700 flex items-center justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-400">Meta de sono na folga:</span>
                <select
                  id="select-offday-hours"
                  value={sleepConfig.offDayTargetHours}
                  onChange={(e) => onUpdateSleepConfig({ ...sleepConfig, offDayTargetHours: Number(e.target.value) })}
                  className="px-2 py-1 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold"
                >
                  <option value={8.0}>8 horas</option>
                  <option value={8.5}>8h30</option>
                  <option value={9.0}>9 horas</option>
                  <option value={10.0}>10 horas</option>
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Alarm Sounds & Audio Settings */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-5">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="p-2 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
              <Volume2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">
                Sons de Alarme Estilo Android
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Toques sintetizados para despertar suave ou pontual
              </p>
            </div>
          </div>

          {/* Sound options list */}
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {(Object.keys(ALARM_SOUND_LABELS) as AlarmSoundId[]).map((soundKey) => {
              const info = ALARM_SOUND_LABELS[soundKey];
              const isSelected = sleepConfig.alarmSound === soundKey;
              const isPlaying = playingPreview === soundKey;

              return (
                <div
                  key={soundKey}
                  onClick={() => onUpdateSleepConfig({ ...sleepConfig, alarmSound: soundKey })}
                  className={`flex items-center justify-between p-2.5 rounded-xl border transition cursor-pointer ${
                    isSelected
                      ? 'border-amber-500 bg-amber-50/70 dark:bg-amber-950/30'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="alarmSound"
                      checked={isSelected}
                      onChange={() => onUpdateSleepConfig({ ...sleepConfig, alarmSound: soundKey })}
                      className="accent-amber-500 w-4 h-4 cursor-pointer"
                    />
                    <div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-white">
                        {info.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{info.description}</div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleTestSound(soundKey);
                    }}
                    className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs transition flex items-center gap-1 cursor-pointer"
                    title="Ouvir prévia do toque"
                  >
                    {isPlaying ? <Square className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5" />}
                    <span className="text-[11px]">{isPlaying ? 'Tocando' : 'Prévia'}</span>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Volume Slider */}
          <div>
            <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              <span>Volume do Alarme</span>
              <span className="font-mono">{Math.round(sleepConfig.volume * 100)}%</span>
            </div>
            <input
              id="range-alarm-volume"
              type="range"
              min="0.1"
              max="1"
              step="0.05"
              value={sleepConfig.volume}
              onChange={(e) => onUpdateSleepConfig({ ...sleepConfig, volume: Number(e.target.value) })}
              className="w-full accent-amber-500 cursor-pointer"
            />
          </div>

          {/* Vibration & Snooze */}
          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Vibração</span>
              <input
                id="check-alarm-vibration"
                type="checkbox"
                checked={sleepConfig.vibration}
                onChange={(e) => onUpdateSleepConfig({ ...sleepConfig, vibration: e.target.checked })}
                className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
              />
            </div>

            <div>
              <label htmlFor="select-snooze-minutes" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Tempo de Soneca
              </label>
              <select
                id="select-snooze-minutes"
                value={sleepConfig.snoozeMinutes}
                onChange={(e) => onUpdateSleepConfig({ ...sleepConfig, snoozeMinutes: Number(e.target.value) })}
                className="w-full px-2.5 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                <option value={5}>5 minutos</option>
                <option value={10}>10 minutos</option>
                <option value={15}>15 minutos</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Manual / Scheduled Alarms List with Work Shift Condition */}
      <section
        id="section-standard-alarms"
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm"
      >
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              Alarmes Fixos & por Escala ({workShift.type})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Configure horários fixos para tocar apenas em dias de plantão ou apenas em dias de folga
            </p>
          </div>
          <button
            id="btn-add-alarm-toggle"
            type="button"
            onClick={() => setIsAddingAlarm(!isAddingAlarm)}
            className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Novo Alarme</span>
          </button>
        </div>

        {/* Add Alarm Form Modal/Collapsible */}
        {isAddingAlarm && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleAddAlarm}
            className="mt-4 p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="input-new-alarm-time" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Horário
                </label>
                <input
                  id="input-new-alarm-time"
                  type="time"
                  required
                  value={newAlarmTime}
                  onChange={(e) => setNewAlarmTime(e.target.value)}
                  className="w-full px-3 py-2 text-base font-bold font-mono rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label htmlFor="input-new-alarm-label" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Etiqueta / Nome
                </label>
                <input
                  id="input-new-alarm-label"
                  type="text"
                  placeholder="Ex: Acordar Plantão Diurno"
                  value={newAlarmLabel}
                  onChange={(e) => setNewAlarmLabel(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label htmlFor="select-new-alarm-shift" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Condição da Escala
                </label>
                <select
                  id="select-new-alarm-shift"
                  value={newAlarmShift}
                  onChange={(e) => setNewAlarmShift(e.target.value as TaskShiftFilter)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                >
                  <option value="work_only">Apenas em dias de Plantão (Trabalho)</option>
                  <option value="off_only">Apenas em dias de Folga</option>
                  <option value="all">Todos os dias</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsAddingAlarm(false)}
                className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg cursor-pointer shadow-sm"
              >
                Salvar Alarme
              </button>
            </div>
          </motion.form>
        )}

        {/* Existing Alarms List */}
        <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
          {standardAlarms.map((alarm) => {
            const shiftBadge =
              alarm.shiftCondition === 'work_only'
                ? { label: 'Apenas Plantão', color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' }
                : alarm.shiftCondition === 'off_only'
                ? { label: 'Apenas Folga', color: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300' }
                : { label: 'Todos os Dias', color: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300' };

            return (
              <div key={alarm.id} className="py-3.5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <button
                    id={`toggle-alarm-${alarm.id}`}
                    role="switch"
                    aria-checked={alarm.enabled}
                    onClick={() => handleToggleAlarm(alarm.id)}
                    className={`w-12 h-7 flex items-center rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
                      alarm.enabled ? 'bg-amber-500' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <div
                      className={`bg-white w-5 h-5 rounded-full shadow transform transition-transform ${
                        alarm.enabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
                        {alarm.time}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${shiftBadge.color}`}>
                        {shiftBadge.label}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{alarm.label}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleTestSound(alarm.sound)}
                    className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                    title="Testar som"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteAlarm(alarm.id)}
                    className="p-2 text-slate-400 hover:text-red-500 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                    title="Excluir alarme"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
