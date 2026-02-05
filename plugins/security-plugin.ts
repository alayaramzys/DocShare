// plugins/security-plugin.ts
import { Plugin } from 'vite';

export function securityPlugin(): Plugin {
  return {
    name: 'vite-plugin-security',
    transformIndexHtml(html) {
      // Add security headers
      const securityHeaders = `
        <script>
          // Disable right-click
          document.addEventListener('contextmenu', (e) => e.preventDefault());
          
          // Disable text selection
          document.addEventListener('selectstart', (e) => e.preventDefault());
          
          // Detect DevTools
          const devToolsDetection = () => {
            const element = new Image();
            Object.defineProperty(element, 'id', {
              get: () => {
                document.body.innerHTML = '<div style="padding: 2rem; text-align: center;">Developer tools detected. Please close to continue.</div>';
                throw new Error('DevTools detected');
              }
            });
            console.log(element);
          };
          
          setInterval(devToolsDetection, 1000);
        </script>
      `;
      
      return html.replace('</body>', `${securityHeaders}</body>`);
    },
    transform(code, id) {
      if (id.includes('node_modules') || !id.endsWith('.ts') && !id.endsWith('.tsx')) {
        return code;
      }
      
      // Simple obfuscation for strings
      return code.replace(/"([^"]+)"/g, (match, p1) => {
        if (p1.length > 3 && !p1.includes('http')) {
          return `atob("${btoa(p1)}")`;
        }
        return match;
      });
    }
  };
}