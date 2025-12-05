import { useCallback, useRef, useEffect } from 'react';

type SoundName = 
  | 'attack'
  | 'buttonClick'
  | 'chatMessage'
  | 'collectBean'
  | 'defense'
  | 'discardCard'
  | 'drawCard'
  | 'heal'
  | 'loss'
  | 'playCard'
  | 'steal'
  | 'turnChange'
  | 'victoryChime';

const soundFiles: Record<SoundName, string> = {
  attack: '/sounds/attack.mp3',
  buttonClick: '/sounds/buttonClick.wav',
  chatMessage: '/sounds/chatMessage.mp3',
  collectBean: '/sounds/collectBean.wav',
  defense: '/sounds/defense.mp3',
  discardCard: '/sounds/discardCard.mp3',
  drawCard: '/sounds/drawCard.mp3',
  heal: '/sounds/heal.mp3',
  loss: '/sounds/loss.mp3',
  playCard: '/sounds/playCard.mp3',
  steal: '/sounds/steal.mp3',
  turnChange: '/sounds/turnChange.mp3',
  victoryChime: '/sounds/victoryChime.mp3',
};

const audioCache: Map<string, HTMLAudioElement> = new Map();

function preloadSound(name: SoundName): HTMLAudioElement {
  const src = soundFiles[name];
  if (!audioCache.has(src)) {
    const audio = new Audio(src);
    audio.preload = 'auto';
    audioCache.set(src, audio);
  }
  return audioCache.get(src)!;
}

export function useSound() {
  const volumeRef = useRef(0.5);
  const enabledRef = useRef(true);

  useEffect(() => {
    const savedVolume = localStorage.getItem('soundVolume');
    const savedEnabled = localStorage.getItem('soundEnabled');
    if (savedVolume) volumeRef.current = parseFloat(savedVolume);
    if (savedEnabled) enabledRef.current = savedEnabled === 'true';
    
    Object.keys(soundFiles).forEach((name) => {
      preloadSound(name as SoundName);
    });
  }, []);

  const play = useCallback((name: SoundName, volumeMultiplier: number = 1) => {
    if (!enabledRef.current) return;
    
    try {
      const audio = preloadSound(name);
      const clone = audio.cloneNode() as HTMLAudioElement;
      clone.volume = Math.min(1, volumeRef.current * volumeMultiplier);
      clone.play().catch(() => {});
    } catch (e) {
    }
  }, []);

  const setVolume = useCallback((volume: number) => {
    volumeRef.current = Math.max(0, Math.min(1, volume));
    localStorage.setItem('soundVolume', volumeRef.current.toString());
  }, []);

  const setEnabled = useCallback((enabled: boolean) => {
    enabledRef.current = enabled;
    localStorage.setItem('soundEnabled', enabled.toString());
  }, []);

  const getVolume = useCallback(() => volumeRef.current, []);
  const isEnabled = useCallback(() => enabledRef.current, []);

  return {
    play,
    setVolume,
    setEnabled,
    getVolume,
    isEnabled,
  };
}

export const playSound = (name: SoundName, volume: number = 0.5) => {
  const savedEnabled = localStorage.getItem('soundEnabled');
  if (savedEnabled === 'false') return;
  
  const savedVolume = localStorage.getItem('soundVolume');
  const baseVolume = savedVolume ? parseFloat(savedVolume) : 0.5;
  
  try {
    const audio = preloadSound(name);
    const clone = audio.cloneNode() as HTMLAudioElement;
    clone.volume = Math.min(1, baseVolume * volume);
    clone.play().catch(() => {});
  } catch (e) {
  }
};
