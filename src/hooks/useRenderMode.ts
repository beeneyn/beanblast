import { useState, useEffect, useCallback } from 'react';

type RenderMode = '2d' | '3d';

const STORAGE_KEY = 'beanBlast_renderMode';

export const useRenderMode = () => {
  const [renderMode, setRenderModeState] = useState<RenderMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === '2d' || saved === '3d') {
        return saved;
      }
    } catch (e) {
      console.error('Failed to load render mode:', e);
    }
    return '2d';
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, renderMode);
    } catch (e) {
      console.error('Failed to save render mode:', e);
    }
  }, [renderMode]);

  const setRenderMode = useCallback((mode: RenderMode) => {
    setRenderModeState(mode);
  }, []);

  const toggleRenderMode = useCallback(() => {
    setRenderModeState(prev => prev === '2d' ? '3d' : '2d');
  }, []);

  const is3D = renderMode === '3d';

  return {
    renderMode,
    setRenderMode,
    toggleRenderMode,
    is3D,
  };
};
