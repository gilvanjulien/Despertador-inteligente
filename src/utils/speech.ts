import { SpeakingClockConfig } from '../types';
import { playChimePrefix } from './audio';

export interface AvailableVoice {
  name: string;
  lang: string;
  voiceURI: string;
  default: boolean;
}

let cachedVoices: SpeechSynthesisVoice[] = [];

export function getAvailableVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve([]);
      return;
    }

    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      cachedVoices = voices;
      resolve(voices);
      return;
    }

    window.speechSynthesis.onvoiceschanged = () => {
      const updated = window.speechSynthesis.getVoices();
      cachedVoices = updated;
      resolve(updated);
    };

    // Fallback timeout
    setTimeout(() => {
      resolve(window.speechSynthesis.getVoices());
    }, 400);
  });
}

export function formatTimeForSpeech(date: Date, style: SpeakingClockConfig['style'] = 'standard'): string {
  const hours = date.getHours();
  const minutes = date.getMinutes();

  if (style === 'short') {
    if (minutes === 0) {
      return `${hours} horas`;
    }
    return `${hours} horas e ${minutes}`;
  }

  if (style === 'natural') {
    const period = hours < 12 ? 'da manhã' : hours < 18 ? 'da tarde' : 'da noite';
    const naturalHour = hours % 12 === 0 ? 12 : hours % 12;
    const hourName = naturalHour === 1 ? 'uma' : naturalHour === 2 ? 'duas' : `${naturalHour}`;

    if (minutes === 0) {
      return `Agora são exatamente ${hourName} horas ${period}.`;
    } else if (minutes === 15) {
      return `Agora são ${hourName} e quinze ${period}.`;
    } else if (minutes === 30) {
      return `Agora são ${hourName} e meia ${period}.`;
    } else if (minutes === 45) {
      return `Agora são ${hourName} e quarenta e cinco ${period}.`;
    }
    return `Agora são ${hourName} e ${minutes} minutos ${period}.`;
  }

  // standard style
  if (minutes === 0) {
    return hours === 1 ? 'Atenção, agora é uma hora em ponto.' : `Atenção, agora são ${hours} horas em ponto.`;
  }
  const hourPart = hours === 1 ? 'uma hora' : `${hours} horas`;
  const minPart = minutes === 1 ? 'um minuto' : `${minutes} minutos`;
  return `Atenção, agora são ${hourPart} e ${minPart}.`;
}

export async function speakCurrentTime(config: SpeakingClockConfig, customDate?: Date): Promise<void> {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    console.warn('Speech synthesis not supported on this device');
    return;
  }

  const date = customDate || new Date();
  const text = formatTimeForSpeech(date, config.style);

  if (config.playChime) {
    playChimePrefix(config.volume);
    // Give chime time to ring
    await new Promise((r) => setTimeout(r, 650));
  }

  return new Promise((resolve) => {
    // Cancel any active speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'pt-BR';
    utterance.volume = config.volume ?? 1;
    utterance.rate = config.rate ?? 1;
    utterance.pitch = config.pitch ?? 1;

    // Pick chosen voice or pt-BR voice
    const voices = cachedVoices.length > 0 ? cachedVoices : window.speechSynthesis.getVoices();
    let selectedVoice = voices.find((v) => v.voiceURI === config.voiceURI);

    if (!selectedVoice) {
      selectedVoice = voices.find((v) => v.lang.startsWith('pt') || v.lang.includes('BR'));
    }

    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }

    utterance.onend = () => resolve();
    utterance.onerror = (e) => {
      console.warn('Speech synthesis error', e);
      resolve();
    };

    window.speechSynthesis.speak(utterance);
  });
}

// Calculate the next timestamp (in ms) when the speaking clock will trigger
export function getNextAnnouncementTime(config: SpeakingClockConfig): { nextDate: Date; msRemaining: number } | null {
  if (!config.enabled) return null;

  const now = new Date();
  const [startH, startM] = config.startTime.split(':').map(Number);
  const [endH, endM] = config.endTime.split(':').map(Number);

  const startMinutes = startH * 60 + startM;
  const endMinutes = endH * 60 + endM;

  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  // Find next interval aligned minute
  const interval = config.intervalMinutes;
  let candidateMinutes = Math.floor(currentMinutes / interval) * interval + interval;

  // Build target date
  let target = new Date(now);
  target.setSeconds(0, 0);

  if (candidateMinutes > endMinutes || (endMinutes < startMinutes && candidateMinutes > endMinutes && candidateMinutes < startMinutes)) {
    // Falls past today's end time, wrap to tomorrow's start
    target.setDate(target.getDate() + 1);
    target.setHours(startH, startM, 0, 0);
  } else if (candidateMinutes < startMinutes) {
    // Before today's start
    target.setHours(startH, startM, 0, 0);
  } else {
    target.setHours(Math.floor(candidateMinutes / 60), candidateMinutes % 60, 0, 0);
  }

  const msRemaining = Math.max(0, target.getTime() - now.getTime());
  return { nextDate: target, msRemaining };
}
