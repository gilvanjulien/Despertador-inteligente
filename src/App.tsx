import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Navigation, NavTab } from './components/Navigation';
import { SmartAlarmModule } from './components/SmartAlarmModule';
import { SpeakingClockModule } from './components/SpeakingClockModule';
import { TasksModule } from './components/TasksModule';
import { ShoppingListModule } from './components/ShoppingListModule';
import { WorkShiftModule } from './components/WorkShiftModule';
import { AlarmRingingModal } from './components/AlarmRingingModal';
import { NightstandOledMode } from './components/NightstandOledMode';
import {
  SmartSleepConfig,
  SleepSessionState,
  SpeakingClockConfig,
  WorkShiftConfig,
  TaskItem,
  ShoppingItem,
  StandardAlarm,
  ActiveAlarmRing,
} from './types';
import {
  StorageService,
  DEFAULT_SMART_SLEEP,
  DEFAULT_SPEAKING_CLOCK,
  DEFAULT_WORK_SHIFT,
} from './utils/storage';
import { activeAlarmPlayer, playTaskNotificationChime } from './utils/audio';
import { speakCurrentTime } from './utils/speech';
import { isWorkDay, formatDateToISO } from './utils/workShift';
import { Bell, Info, X } from 'lucide-react';

export default function App() {
  // Navigation State
  const [currentTab, setCurrentTab] = useState<NavTab>('despertador');
  const [isNightstandOpen, setIsNightstandOpen] = useState(false);

  // Persistent States
  const [sleepConfig, setSleepConfig] = useState<SmartSleepConfig>(() => StorageService.getSmartSleep());
  const [speakingClock, setSpeakingClock] = useState<SpeakingClockConfig>(() => StorageService.getSpeakingClock());
  const [workShift, setWorkShift] = useState<WorkShiftConfig>(() => StorageService.getWorkShift());
  const [tasks, setTasks] = useState<TaskItem[]>(() => StorageService.getTasks());
  const [shoppingItems, setShoppingItems] = useState<ShoppingItem[]>(() => StorageService.getShopping());
  const [standardAlarms, setStandardAlarms] = useState<StandardAlarm[]>(() => StorageService.getAlarms());

  // Active Alarm Ringing State
  const [activeAlarm, setActiveAlarm] = useState<ActiveAlarmRing | null>(null);
  const [bannerAlert, setBannerAlert] = useState<{ title: string; message: string } | null>(null);

  // Smart Sleep Session Runtime State
  const [sleepState, setSleepState] = useState<SleepSessionState>({
    status: 'idle',
    isScreenOff: false,
    lastInteractionTime: Date.now(),
    screenOffStartTime: null,
    scheduledWakeTime: null,
    interruptionCount: 0,
    sleepTargetAppliedHours: DEFAULT_SMART_SLEEP.targetSleepHours,
  });

  // Track last spoken minute to prevent repeat speaking in same minute
  const lastSpokenMinuteRef = useRef<number>(-1);
  const lastAlarmTriggeredMinuteRef = useRef<string>('');
  const lastTaskNotifiedIdsRef = useRef<Set<string>>(new Set());

  // Save to localStorage when states update
  useEffect(() => StorageService.saveSmartSleep(sleepConfig), [sleepConfig]);
  useEffect(() => StorageService.saveSpeakingClock(speakingClock), [speakingClock]);
  useEffect(() => StorageService.saveWorkShift(workShift), [workShift]);
  useEffect(() => StorageService.saveTasks(tasks), [tasks]);
  useEffect(() => StorageService.saveShopping(shoppingItems), [shoppingItems]);
  useEffect(() => StorageService.saveAlarms(standardAlarms), [standardAlarms]);

  // Compute actual target sleep hours based on shift rule
  const getComputedSleepHours = useCallback(() => {
    const today = new Date();
    const isWork = isWorkDay(today, workShift);
    if (!isWork && sleepConfig.adjustForWorkShift) {
      return sleepConfig.offDayTargetHours;
    }
    return sleepConfig.targetSleepHours;
  }, [workShift, sleepConfig]);

  // User Interaction Handler: Resets sleep schedule if phone was touched
  const handleUserInteraction = useCallback(() => {
    const now = Date.now();
    setSleepState((prev) => {
      // If an alarm was scheduled and user touches phone, cancel it!
      const wasScheduled = prev.scheduledWakeTime !== null;
      let newCount = prev.interruptionCount;

      if (wasScheduled && sleepConfig.enabled) {
        newCount += 1;
        setBannerAlert({
          title: 'Você mexeu no celular!',
          message: 'O despertador anterior foi cancelado. Ele será recalculado com suas horas completas quando você parar de usar novamente.',
        });
      }

      return {
        ...prev,
        isScreenOff: false,
        lastInteractionTime: now,
        screenOffStartTime: null,
        scheduledWakeTime: null,
        interruptionCount: newCount,
        status: 'monitoring_activity',
      };
    });
  }, [sleepConfig.enabled]);

  // Simulate screen off / phone placed down
  const handleSimulateScreenOff = useCallback(() => {
    const now = Date.now();
    const targetHours = getComputedSleepHours();
    const wakeTimestamp = now + targetHours * 3600 * 1000;

    setSleepState((prev) => ({
      ...prev,
      isScreenOff: true,
      screenOffStartTime: now,
      scheduledWakeTime: wakeTimestamp,
      sleepTargetAppliedHours: targetHours,
      status: 'alarm_scheduled',
    }));

    setBannerAlert({
      title: 'Modo Repouso Ativado',
      message: `Tela apagada. Despertador agendado para ${new Date(wakeTimestamp).toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
      })} (${targetHours}h de sono garantidas).`,
    });
  }, [getComputedSleepHours]);

  // Global listeners for Page Visibility (Screen off / app switched) and user events
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        // Screen turned off or phone locked
        setSleepState((prev) => {
          if (!sleepConfig.enabled) return prev;
          const now = Date.now();
          const targetHours = getComputedSleepHours();
          const wakeTimestamp = now + targetHours * 3600 * 1000;

          return {
            ...prev,
            isScreenOff: true,
            screenOffStartTime: prev.screenOffStartTime || now,
            scheduledWakeTime: wakeTimestamp,
            sleepTargetAppliedHours: targetHours,
            status: 'alarm_scheduled',
          };
        });
      } else if (document.visibilityState === 'visible') {
        // Screen turned back on!
        handleUserInteraction();
      }
    };

    const userEvents = ['pointerdown', 'keydown', 'touchstart'];
    const onActivity = () => {
      // If not currently in nightstand mode and user is clicking
      if (!isNightstandOpen) {
        setSleepState((prev) => ({
          ...prev,
          lastInteractionTime: Date.now(),
        }));
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    userEvents.forEach((ev) => window.addEventListener(ev, onActivity, { passive: true }));

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      userEvents.forEach((ev) => window.removeEventListener(ev, onActivity));
    };
  }, [sleepConfig.enabled, getComputedSleepHours, handleUserInteraction, isNightstandOpen]);

  // Main Engine Loop: runs every 1000ms
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const nowMs = now.getTime();
      const currentH = now.getHours();
      const currentM = now.getMinutes();
      const currentS = now.getSeconds();
      const timeStr = `${String(currentH).padStart(2, '0')}:${String(currentM).padStart(2, '0')}`;
      const todayISO = formatDateToISO(now);

      // 1. SMART AUTO-ALARM CHECK
      if (sleepConfig.enabled && sleepState.scheduledWakeTime) {
        if (nowMs >= sleepState.scheduledWakeTime && !activeAlarm) {
          // Trigger smart alarm!
          activeAlarmPlayer.start(sleepConfig.alarmSound, sleepConfig.volume, sleepConfig.vibration);
          setActiveAlarm({
            id: 'smart_alarm',
            title: `Despertar Inteligente (${sleepState.sleepTargetAppliedHours}h de sono)`,
            type: 'smart',
            sound: sleepConfig.alarmSound,
            dueTimeText: timeStr,
          });
          setSleepState((prev) => ({ ...prev, status: 'alarm_ringing' }));
        }
      }

      // Auto-schedule if phone was inactive for longer than threshold
      if (
        sleepConfig.enabled &&
        !sleepState.scheduledWakeTime &&
        !sleepState.isScreenOff &&
        sleepState.lastInteractionTime
      ) {
        const inactivityMs = nowMs - sleepState.lastInteractionTime;
        const thresholdMs = sleepConfig.inactivityThresholdMinutes * 60 * 1000;
        if (inactivityMs >= thresholdMs) {
          const targetHours = getComputedSleepHours();
          const calculatedWake = sleepState.lastInteractionTime + targetHours * 3600 * 1000;

          setSleepState((prev) => ({
            ...prev,
            isScreenOff: true,
            scheduledWakeTime: calculatedWake,
            sleepTargetAppliedHours: targetHours,
            status: 'alarm_scheduled',
          }));
        }
      }

      // 2. STANDARD & SHIFT ALARMS CHECK
      if (currentS === 0 && lastAlarmTriggeredMinuteRef.current !== timeStr) {
        const dayOfWeek = now.getDay();
        const isShiftWork = isWorkDay(now, workShift);

        const matchedAlarm = standardAlarms.find((a) => {
          if (!a.enabled) return false;
          if (a.time !== timeStr) return false;
          if (!a.days.includes(dayOfWeek)) return false;

          // Check shift condition
          if (a.shiftCondition === 'work_only' && !isShiftWork) return false;
          if (a.shiftCondition === 'off_only' && isShiftWork) return false;

          return true;
        });

        if (matchedAlarm && !activeAlarm) {
          lastAlarmTriggeredMinuteRef.current = timeStr;
          activeAlarmPlayer.start(matchedAlarm.sound, sleepConfig.volume, sleepConfig.vibration);
          setActiveAlarm({
            id: matchedAlarm.id,
            title: matchedAlarm.label,
            type: 'standard',
            sound: matchedAlarm.sound,
            dueTimeText: matchedAlarm.time,
          });
        }
      }

      // 3. SPEAKING CLOCK CHECK
      if (speakingClock.enabled && currentS === 0) {
        const [startH, startM] = speakingClock.startTime.split(':').map(Number);
        const [endH, endM] = speakingClock.endTime.split(':').map(Number);
        const currentTotalMinutes = currentH * 60 + currentM;
        const startTotal = startH * 60 + startM;
        const endTotal = endH * 60 + endM;

        let inRange = false;
        if (startTotal <= endTotal) {
          inRange = currentTotalMinutes >= startTotal && currentTotalMinutes <= endTotal;
        } else {
          // Crosses midnight
          inRange = currentTotalMinutes >= startTotal || currentTotalMinutes <= endTotal;
        }

        if (inRange && currentM % speakingClock.intervalMinutes === 0 && lastSpokenMinuteRef.current !== currentTotalMinutes) {
          lastSpokenMinuteRef.current = currentTotalMinutes;
          speakCurrentTime(speakingClock, now);
        }
      }

      // 4. TASK DUE NOTIFICATIONS CHECK
      if (currentS === 0) {
        tasks.forEach((task) => {
          if (task.completed || !task.dueTime) return;
          if (task.dueDate === todayISO && task.dueTime === timeStr) {
            const taskKey = `${task.id}_${todayISO}_${timeStr}`;
            if (!lastTaskNotifiedIdsRef.current.has(taskKey)) {
              lastTaskNotifiedIdsRef.current.add(taskKey);

              playTaskNotificationChime();
              if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
                new Notification(`Lembrete: ${task.title}`, {
                  body: task.description || 'Horário de cumprir esta tarefa!',
                  icon: '/favicon.ico',
                });
              }
              setBannerAlert({
                title: `Lembrete de Tarefa: ${task.title}`,
                message: task.description || 'Chegou o horário planejado para sua tarefa.',
              });
            }
          }
        });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [
    sleepConfig,
    sleepState,
    activeAlarm,
    speakingClock,
    standardAlarms,
    workShift,
    tasks,
    getComputedSleepHours,
  ]);

  // Alarm Dismissal
  const handleDismissAlarm = () => {
    activeAlarmPlayer.stop();
    setActiveAlarm(null);
    setSleepState((prev) => ({
      ...prev,
      scheduledWakeTime: null,
      isScreenOff: false,
      status: 'idle',
      interruptionCount: 0,
    }));
  };

  // Alarm Snooze
  const handleSnoozeAlarm = (minutes: number) => {
    activeAlarmPlayer.stop();
    const newWakeTime = Date.now() + minutes * 60 * 1000;
    setActiveAlarm(null);

    setSleepState((prev) => ({
      ...prev,
      scheduledWakeTime: newWakeTime,
      status: 'alarm_scheduled',
    }));

    setBannerAlert({
      title: 'Alarme Adiado',
      message: `Soneca ativada por ${minutes} minutos. Tocará às ${new Date(newWakeTime).toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
      })}.`,
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950">
      {/* Top Banner Notifications / Alerts */}
      {bannerAlert && (
        <div
          id="banner-alert"
          className="bg-amber-500 text-slate-950 px-4 py-3 text-xs font-semibold shadow-md flex items-center justify-between sticky top-0 z-50 animate-in fade-in slide-in-from-top-2"
        >
          <div className="flex items-center gap-2.5 max-w-4xl mx-auto flex-1">
            <Bell className="w-4 h-4 shrink-0" />
            <div>
              <strong>{bannerAlert.title}:</strong> {bannerAlert.message}
            </div>
          </div>
          <button
            onClick={() => setBannerAlert(null)}
            className="p-1 hover:bg-amber-600 rounded-md transition cursor-pointer"
            title="Fechar aviso"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Top Navigation Header */}
      <Navigation
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        workShift={workShift}
        onOpenNightstand={() => setIsNightstandOpen(true)}
        smartAlarmActive={sleepConfig.enabled}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {currentTab === 'despertador' && (
          <SmartAlarmModule
            sleepConfig={sleepConfig}
            onUpdateSleepConfig={setSleepConfig}
            sleepState={sleepState}
            onSimulateTouch={handleUserInteraction}
            onSimulateScreenOff={handleSimulateScreenOff}
            standardAlarms={standardAlarms}
            onUpdateStandardAlarms={setStandardAlarms}
            workShift={workShift}
            onOpenNightstand={() => setIsNightstandOpen(true)}
          />
        )}

        {currentTab === 'hora-falante' && (
          <SpeakingClockModule
            config={speakingClock}
            onUpdateConfig={setSpeakingClock}
          />
        )}

        {currentTab === 'tarefas' && (
          <TasksModule
            tasks={tasks}
            onUpdateTasks={setTasks}
            workShift={workShift}
          />
        )}

        {currentTab === 'compras' && (
          <ShoppingListModule
            items={shoppingItems}
            onUpdateItems={setShoppingItems}
          />
        )}

        {currentTab === 'escala' && (
          <WorkShiftModule
            config={workShift}
            onUpdateConfig={setWorkShift}
            onNavigateToAlarm={() => setCurrentTab('despertador')}
            onNavigateToTasks={() => setCurrentTab('tarefas')}
          />
        )}
      </main>

      {/* Footer info */}
      <footer className="border-t border-slate-900 bg-slate-950/80 py-4 px-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Despertador Inteligente • Sono por Tela Desligada & Escalas 12x36 / 6x1</span>
          <span className="font-mono text-[11px] text-slate-600">
            Sintetizador Web Audio • TTS Nativo • Alertas em Segundo Plano
          </span>
        </div>
      </footer>

      {/* Active Alarm Ringing Overlay */}
      <AlarmRingingModal
        alarm={activeAlarm}
        onDismiss={handleDismissAlarm}
        onSnooze={handleSnoozeAlarm}
      />

      {/* Bedside / Nightstand OLED Screen */}
      <NightstandOledMode
        isOpen={isNightstandOpen}
        onClose={() => setIsNightstandOpen(false)}
        sleepState={sleepState}
        sleepConfig={sleepConfig}
        onSimulateTouch={handleUserInteraction}
        onSimulateScreenOff={handleSimulateScreenOff}
      />
    </div>
  );
}
