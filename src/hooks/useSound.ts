import { useCallback, useRef, useEffect, useState } from 'react';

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

type MusicTrack = 'mainMenu' | 'game1' | 'game2' | 'game3';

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

const musicFiles: Record<MusicTrack, string> = {
  mainMenu: '/music/mainMenuMusic.mp3',
  game1: '/music/gameMusic1.mp3',
  game2: '/music/gameMusic2.mp3',
  game3: '/music/gameMusic3.mp3',
};

const audioCache: Map<string, HTMLAudioElement> = new Map();
let musicPlayer: HTMLAudioElement | null = null;
let currentMusicTrack: MusicTrack | null = null;

function preloadSound(name: SoundName): HTMLAudioElement {
  const src = soundFiles[name];
  if (!audioCache.has(src)) {
    const audio = new Audio(src);
    audio.preload = 'auto';
    audioCache.set(src, audio);
  }
  return audioCache.get(src)!;
}

function preloadMusic(track: MusicTrack): HTMLAudioElement {
  const src = musicFiles[track];
  if (!audioCache.has(src)) {
    const audio = new Audio(src);
    audio.preload = 'auto';
    audio.loop = true;
    audioCache.set(src, audio);
  }
  return audioCache.get(src)!;
}

export function useSound() {
  const volumeRef = useRef(1.0);
  const musicVolumeRef = useRef(0.3);
  const enabledRef = useRef(true);
  const musicEnabledRef = useRef(true);

  useEffect(() => {
    const savedVolume = localStorage.getItem('soundVolume');
    const savedEnabled = localStorage.getItem('soundEnabled');
    const savedMusicVolume = localStorage.getItem('musicVolume');
    const savedMusicEnabled = localStorage.getItem('musicEnabled');
    
    if (savedVolume) volumeRef.current = parseFloat(savedVolume);
    if (savedEnabled) enabledRef.current = savedEnabled !== 'false';
    if (savedMusicVolume) musicVolumeRef.current = parseFloat(savedMusicVolume);
    if (savedMusicEnabled) musicEnabledRef.current = savedMusicEnabled !== 'false';
    
    Object.keys(soundFiles).forEach((name) => {
      preloadSound(name as SoundName);
    });
    
    Object.keys(musicFiles).forEach((track) => {
      preloadMusic(track as MusicTrack);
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

export const playSound = (name: SoundName, volume: number = 1.0) => {
  const savedEnabled = localStorage.getItem('soundEnabled');
  if (savedEnabled === 'false') return;
  
  const savedVolume = localStorage.getItem('soundVolume');
  const baseVolume = savedVolume ? parseFloat(savedVolume) : 1.0;
  
  try {
    const audio = preloadSound(name);
    const clone = audio.cloneNode() as HTMLAudioElement;
    clone.volume = Math.min(1, baseVolume * volume);
    clone.play().catch(() => {});
  } catch (e) {
  }
};

export const playMusic = (track: MusicTrack) => {
  const savedMusicEnabled = localStorage.getItem('musicEnabled');
  if (savedMusicEnabled === 'false') return;
  
  const savedMusicVolume = localStorage.getItem('musicVolume');
  const volume = savedMusicVolume ? parseFloat(savedMusicVolume) : 0.3;
  
  if (musicPlayer && currentMusicTrack === track) {
    return;
  }
  
  if (musicPlayer) {
    musicPlayer.pause();
    musicPlayer.currentTime = 0;
  }
  
  try {
    musicPlayer = preloadMusic(track);
    musicPlayer.volume = volume;
    musicPlayer.loop = true;
    currentMusicTrack = track;
    musicPlayer.play().catch(() => {});
  } catch (e) {
  }
};

export const playRandomGameMusic = () => {
  const gameTracks: MusicTrack[] = ['game1', 'game2', 'game3'];
  const randomTrack = gameTracks[Math.floor(Math.random() * gameTracks.length)];
  playMusic(randomTrack);
};

export const stopMusic = () => {
  if (musicPlayer) {
    musicPlayer.pause();
    musicPlayer.currentTime = 0;
    currentMusicTrack = null;
  }
};

export const pauseMusic = () => {
  if (musicPlayer) {
    musicPlayer.pause();
  }
};

export const resumeMusic = () => {
  const savedMusicEnabled = localStorage.getItem('musicEnabled');
  if (savedMusicEnabled === 'false') return;
  
  if (musicPlayer && currentMusicTrack) {
    musicPlayer.play().catch(() => {});
  }
};

export const setMusicVolume = (volume: number) => {
  const clampedVolume = Math.max(0, Math.min(1, volume));
  localStorage.setItem('musicVolume', clampedVolume.toString());
  if (musicPlayer) {
    musicPlayer.volume = clampedVolume;
  }
};

export const getMusicVolume = (): number => {
  const saved = localStorage.getItem('musicVolume');
  return saved ? parseFloat(saved) : 0.3;
};

export const setMusicEnabled = (enabled: boolean) => {
  localStorage.setItem('musicEnabled', enabled.toString());
  if (!enabled && musicPlayer) {
    musicPlayer.pause();
  } else if (enabled && musicPlayer && currentMusicTrack) {
    musicPlayer.play().catch(() => {});
  }
};

export const isMusicEnabled = (): boolean => {
  const saved = localStorage.getItem('musicEnabled');
  return saved !== 'false';
};

export const isMusicPlaying = (): boolean => {
  return musicPlayer !== null && !musicPlayer.paused;
};
