import {
  SmartSleepConfig,
  SpeakingClockConfig,
  WorkShiftConfig,
  TaskItem,
  ShoppingItem,
  StandardAlarm,
} from '../types';
import { formatDateToISO } from './workShift';

const STORAGE_KEYS = {
  SMART_SLEEP: 'despertador_smart_sleep_v1',
  SPEAKING_CLOCK: 'despertador_speaking_clock_v1',
  WORK_SHIFT: 'despertador_work_shift_v1',
  TASKS: 'despertador_tasks_v1',
  SHOPPING: 'despertador_shopping_v1',
  ALARMS: 'despertador_standard_alarms_v1',
};

export const DEFAULT_SMART_SLEEP: SmartSleepConfig = {
  enabled: true,
  targetSleepHours: 8.0,
  sleepWindowStart: '22:00',
  sleepWindowEnd: '03:30',
  inactivityThresholdMinutes: 5,
  alarmSound: 'breeze',
  volume: 0.85,
  vibration: true,
  snoozeMinutes: 10,
  adjustForWorkShift: true,
  offDayTargetHours: 9.0,
};

export const DEFAULT_SPEAKING_CLOCK: SpeakingClockConfig = {
  enabled: false,
  startTime: '07:00',
  endTime: '22:00',
  intervalMinutes: 15,
  voiceURI: '',
  rate: 1.0,
  pitch: 1.0,
  volume: 0.9,
  playChime: true,
  style: 'standard',
  audioRoutingMode: 'speaker',
};

export const DEFAULT_WORK_SHIFT: WorkShiftConfig = {
  type: '12x36',
  referenceDate: formatDateToISO(new Date()),
  referenceDayIsWork: true,
  shiftTurn: 'day',
  sixByOneOffDay: 0,
  customWorkDays: 1,
  customOffDays: 1,
  jobTitle: 'Plantão 12x36 (Dia sim, Dia não)',
};

export const DEFAULT_ALARMS: StandardAlarm[] = [
  {
    id: 'alarm_1',
    label: 'Despertar Plantão 12x36',
    time: '05:45',
    days: [0, 1, 2, 3, 4, 5, 6],
    enabled: true,
    sound: 'radar',
    shiftCondition: 'work_only',
  },
  {
    id: 'alarm_2',
    label: 'Despertar Suave na Folga',
    time: '08:30',
    days: [0, 1, 2, 3, 4, 5, 6],
    enabled: true,
    sound: 'breeze',
    shiftCondition: 'off_only',
  },
];

export const DEFAULT_TASKS: TaskItem[] = [
  {
    id: 'task_1',
    title: 'Separar marmita e uniforme do plantão',
    description: 'Deixar mochila organizada antes de ir dormir para não atrasar',
    dueDate: formatDateToISO(new Date()),
    dueTime: '20:30',
    priority: 'high',
    category: 'Trabalho',
    shiftCondition: 'work_only',
    recurrence: 'shift_work',
    completed: false,
    createdAt: Date.now() - 3600000,
  },
  {
    id: 'task_2',
    title: 'Descanso e caminhada ao ar livre na folga',
    description: 'Aproveitar o dia de folga para recuperar energias e caminhar 30 minutos',
    dueDate: formatDateToISO(new Date(Date.now() + 86400000)),
    dueTime: '09:30',
    priority: 'medium',
    category: 'Saúde',
    shiftCondition: 'off_only',
    recurrence: 'shift_off',
    completed: false,
    createdAt: Date.now() - 7200000,
  },
  {
    id: 'task_3',
    title: 'Conferir lista de compras e despensa',
    description: 'Verificar itens que faltam antes de ir ao supermercado',
    dueDate: formatDateToISO(new Date()),
    dueTime: '17:00',
    priority: 'low',
    category: 'Casa',
    shiftCondition: 'all',
    recurrence: 'none',
    completed: true,
    createdAt: Date.now() - 86400000,
  },
];

export const DEFAULT_SHOPPING: ShoppingItem[] = [
  {
    id: 'shop_1',
    name: 'Café moído premium',
    category: 'Mercearia',
    quantity: 1,
    unit: 'pct',
    price: 21.9,
    checked: false,
    notes: 'Para aguentar o turno acordado',
    createdAt: Date.now() - 10000,
  },
  {
    id: 'shop_2',
    name: 'Leite integral ou desnatado',
    category: 'Laticínios & Frios',
    quantity: 3,
    unit: 'L',
    price: 4.89,
    checked: true,
    createdAt: Date.now() - 20000,
  },
  {
    id: 'shop_3',
    name: 'Frutas (Banana prata & Maçã)',
    category: 'Hortifrúti',
    quantity: 2,
    unit: 'kg',
    price: 7.5,
    checked: false,
    notes: 'Lanche saudável para levar ao trabalho',
    createdAt: Date.now() - 30000,
  },
  {
    id: 'shop_4',
    name: 'Peito de frango em filé',
    category: 'Carnes & Peixes',
    quantity: 1.5,
    unit: 'kg',
    price: 23.9,
    checked: false,
    notes: 'Para as marmitas da semana',
    createdAt: Date.now() - 40000,
  },
  {
    id: 'shop_5',
    name: 'Detergente líquido e esponja',
    category: 'Limpeza & Higiene',
    quantity: 2,
    unit: 'un',
    price: 3.2,
    checked: true,
    createdAt: Date.now() - 50000,
  },
];

export function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (err) {
    console.warn(`Failed to parse storage key "${key}"`, err);
    return fallback;
  }
}

export function saveToStorage<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.warn(`Failed to save to storage key "${key}"`, err);
  }
}

export const StorageService = {
  getSmartSleep: (): SmartSleepConfig => loadFromStorage(STORAGE_KEYS.SMART_SLEEP, DEFAULT_SMART_SLEEP),
  saveSmartSleep: (c: SmartSleepConfig) => saveToStorage(STORAGE_KEYS.SMART_SLEEP, c),

  getSpeakingClock: (): SpeakingClockConfig => loadFromStorage(STORAGE_KEYS.SPEAKING_CLOCK, DEFAULT_SPEAKING_CLOCK),
  saveSpeakingClock: (c: SpeakingClockConfig) => saveToStorage(STORAGE_KEYS.SPEAKING_CLOCK, c),

  getWorkShift: (): WorkShiftConfig => loadFromStorage(STORAGE_KEYS.WORK_SHIFT, DEFAULT_WORK_SHIFT),
  saveWorkShift: (c: WorkShiftConfig) => saveToStorage(STORAGE_KEYS.WORK_SHIFT, c),

  getTasks: (): TaskItem[] => loadFromStorage(STORAGE_KEYS.TASKS, DEFAULT_TASKS),
  saveTasks: (t: TaskItem[]) => saveToStorage(STORAGE_KEYS.TASKS, t),

  getShopping: (): ShoppingItem[] => loadFromStorage(STORAGE_KEYS.SHOPPING, DEFAULT_SHOPPING),
  saveShopping: (s: ShoppingItem[]) => saveToStorage(STORAGE_KEYS.SHOPPING, s),

  getAlarms: (): StandardAlarm[] => loadFromStorage(STORAGE_KEYS.ALARMS, DEFAULT_ALARMS),
  saveAlarms: (a: StandardAlarm[]) => saveToStorage(STORAGE_KEYS.ALARMS, a),
};
