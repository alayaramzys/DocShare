// src/hooks/useAntiDebug.ts
import { useEffect } from 'react';

export function useAntiDebug() {
  useEffect(() => {
    // Detect DevTools open via debugger statement
    const detectDevTools = () => {
      const threshold = 160; // Milliseconds
      const start = performance.now();
      
      debugger; // This will pause if DevTools is open
      
      const end = performance.now();
      
      if (end - start > threshold) {
        // DevTools detected
        document.body.innerHTML = `
          <div style="
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: #0f172a;
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            z-index: 9999;
          ">
            <div style="text-align: center; padding: 2rem;">
              <h1 style="font-size: 2rem; margin-bottom: 1rem;">⚠️ Developer Tools Detected</h1>
              <p style="opacity: 0.8;">This application is protected against inspection.</p>
              <p style="opacity: 0.6; margin-top: 1rem;">Please close developer tools to continue.</p>
            </div>
          </div>
        `;
        throw new Error('DevTools detected');
      }
    };

    // Detect right-click and F12
    const preventInspect = (e: KeyboardEvent | MouseEvent) => {
      // F12 key
      if (e instanceof KeyboardEvent && e.key === 'F12') {
        e.preventDefault();
        return false;
      }
      
      // Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+Shift+C, Ctrl+U
      if (e instanceof KeyboardEvent && e.ctrlKey && e.shiftKey && 
          ['I', 'J', 'C'].includes(e.key.toUpperCase())) {
        e.preventDefault();
        return false;
      }
      
      // Ctrl+U (View source)
      if (e instanceof KeyboardEvent && e.ctrlKey && e.key === 'u') {
        e.preventDefault();
        return false;
      }
      
      // Right-click
      if (e instanceof MouseEvent && e.button === 2) {
        e.preventDefault();
        return false;
      }
    };

    // Check periodically
    const interval = setInterval(() => {
      try {
        detectDevTools();
      } catch (e) {
        clearInterval(interval);
      }
    }, 1000);

    // Event listeners
    document.addEventListener('keydown', preventInspect);
    document.addEventListener('contextmenu', preventInspect);
    
    // Disable text selection
    document.body.style.userSelect = 'none';
    document.body.style.webkitUserSelect = 'none';
    
    // Clear console on load
    console.clear();
    
    // Override console methods
    const originalConsole = { ...console };
    const overrideConsole = () => {
      console.log = () => {};
      console.warn = () => {};
      console.error = () => {};
      console.info = () => {};
      console.debug = () => {};
      console.table = () => {};
    };
    
    overrideConsole();

    return () => {
      clearInterval(interval);
      document.removeEventListener('keydown', preventInspect);
      document.removeEventListener('contextmenu', preventInspect);
      
      // Restore console
      Object.assign(console, originalConsole);
    };
  }, []);
}