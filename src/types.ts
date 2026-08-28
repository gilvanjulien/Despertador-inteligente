export type AlarmSoundId = 
  | 'radar' 
  | 'breeze' 
  | 'digital' 
  | 'chimes' 
  | 'rooster' 
  | 'siren' 
  | 'gentle';

export interface SmartSleepConfig {
  enabled: boolean;
  targetSleepHours: number; // e.g. 8.0, 7.5
  sleepWindowStart: string; // "22:00"
  sleepWindowEnd: string; // "04:00"
  inactivityThresholdMinutes: number; // e.g. 5 minutes without touching phone
  alarmSound: AlarmSoundId;
  volume: number; // 0 to 1
  vibration: boolean;
  snoozeMinutes: number;
  adjustForWorkShift: boolean; // extra sleep on off days
  offDayTargetHours: number; // e.g. 9.0 on off days
}

export type SleepMonitorStatus = 
  | 'idle'
  | 'waiting_bedtime'
  | 'monitoring_activity'
  | 'screen_off_pending'
  | 'alarm_scheduled'
  | 'alarm_ringing';

export interface SleepSessionState {
  status: SleepMonitorStatus;
  isScreenOff: boolean;
  lastInteractionTime: number; // timestamp ms
  screenOffStartTime: number | null; // timestamp ms
  scheduledWakeTime: number | null; // timestamp ms
  lastCancelReason?: string;
  interruptionCount: number;
  sleepTargetAppliedHours: number;
}

export interface SpeakingClockConfig {
  enabled: boolean;
  startTime: string; // e.g. "07:00"
  endTime: string; // e.g. "22:00"
  intervalMinutes: number; // 5, 10, 15, 30, 60
  voiceURI: string;
  rate: number; // 0.8 to 1.4
  pitch: number; // 0.8 to 1.2
  volume: number; // 0 to 1
  playChime: boolean;
  style: 'standard' | 'natural' | 'short';
  audioRoutingMode: 'speaker' | 'headphone';
}

export type WorkShiftType = '12x36' | '6x1' | '5x2' | '24x72' | 'custom' | 'none';

export interface WorkShiftConfig {
  type: WorkShiftType;
  referenceDate: string; // ISO YYYY-MM-DD
  referenceDayIsWork: boolean;
  shiftTurn: 'day' | 'night' | 'full'; // diurno, noturno
  sixByOneOffDay: number; // 0 = Sunday, 1 = Monday...
  customWorkDays: number;
  customOffDays: number;
  jobTitle?: string;
}

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskCategory = 'Trabalho' | 'Pessoal' | 'Saúde' | 'Estudo' | 'Casa' | 'Geral';
export type TaskShiftFilter = 'all' | 'work_only' | 'off_only';
export type TaskRecurrence = 'none' | 'daily' | 'shift_off' | 'shift_work' | 'weekly';

export interface TaskItem {
  id: string;
  title: string;
  description?: string;
  dueDate: string; // YYYY-MM-DD
  dueTime?: string; // HH:mm
  priority: TaskPriority;
  category: TaskCategory;
  shiftCondition: TaskShiftFilter;
  recurrence: TaskRecurrence;
  completed: boolean;
  completedAt?: number;
  createdAt: number;
}

export type ShoppingCategory = 
  | 'Hortifrúti'
  | 'Mercearia'
  | 'Carnes & Peixes'
  | 'Laticínios & Frios'
  | 'Padaria'
  | 'Bebidas'
  | 'Limpeza & Higiene'
  | 'Outros';

export interface ShoppingItem {
  id: string;
  name: string;
  category: ShoppingCategory;
  quantity: number;
  unit: string; // un, kg, g, L, ml, pct, cx
  price: number; // R$ unit price
  checked: boolean;
  notes?: string;
  createdAt: number;
}

export interface StandardAlarm {
  id: string;
  label: string;
  time: string; // "07:00"
  days: number[]; // 0-6 (Sun-Sat)
  enabled: boolean;
  sound: AlarmSoundId;
  shiftCondition: TaskShiftFilter; // only on work days, only on off days, all
}

export interface ActiveAlarmRing {
  id: string;
  title: string;
  type: 'smart' | 'standard' | 'task';
  sound: AlarmSoundId;
  dueTimeText: string;
}
