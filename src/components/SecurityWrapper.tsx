// src/components/SecurityWrapper.tsx
import { ReactNode, useEffect } from 'react';
import { useAntiDebug } from '../hooks/useAntiDebug';

interface SecurityWrapperProps {
  children: ReactNode;
}

export function SecurityWrapper({ children }: SecurityWrapperProps) {
  useAntiDebug();
  
  useEffect(() => {
    // Detect iframe embedding
    if (window.self !== window.top) {
      window.top.location = window.self.location;
    }
    
    // Disable keyboard shortcuts
    const shortcuts = [
      'F12',
      'Ctrl+Shift+I',
      'Ctrl+Shift+J',
      'Ctrl+Shift+C',
      'Ctrl+U',
      'Ctrl+S',
      'Ctrl+P'
    ];
    
    const handleShortcut = (e: KeyboardEvent) => {
      const key = e.key;
      const ctrl = e.ctrlKey || e.metaKey;
      const shift = e.shiftKey;
      
      // Check for specific shortcuts
      if (key === 'F12' || 
          (ctrl && shift && ['I', 'J', 'C'].includes(key.toUpperCase())) ||
          (ctrl && key === 'u') ||
          (ctrl && key === 's') ||
          (ctrl && key === 'p')) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
    };
    
    document.addEventListener('keydown', handleShortcut);
    
    return () => {
      document.removeEventListener('keydown', handleShortcut);
    };
  }, []);
  
  return <>{children}</>;
}