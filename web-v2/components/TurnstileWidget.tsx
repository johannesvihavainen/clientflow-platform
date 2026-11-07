'use client';

import { useEffect, useRef } from 'react';

interface TurnstileAPI {
  render(container: HTMLElement, options: {
    sitekey: string;
    action: string;
    callback: (token: string) => void;
    'expired-callback': () => void;
    'error-callback': () => void;
  }): string;
  remove(widgetId: string): void;
}

declare global {
  interface Window { turnstile?: TurnstileAPI }
}

export default function TurnstileWidget({ siteKey, onToken }: { siteKey: string; onToken: (value: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const onTokenRef = useRef(onToken);
  useEffect(() => { onTokenRef.current = onToken; }, [onToken]);

  useEffect(() => {
    let alive = true;
    let widgetId: string | undefined;
    const container = ref.current;
    function render() {
      if (!alive || !window.turnstile || !container || widgetId) return;
      widgetId = window.turnstile.render(container, {
        sitekey: siteKey, action: 'inquiry',
        callback: token => onTokenRef.current(token),
        'expired-callback': () => onTokenRef.current(''),
        'error-callback': () => onTokenRef.current(''),
      });
    }
    if (window.turnstile) render();
    else {
      let script = document.querySelector<HTMLScriptElement>('script[data-clientflow-turnstile]');
      if (!script) {
        script = document.createElement('script');
        script.dataset.clientflowTurnstile = 'true';
        script.async = true;
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        document.head.appendChild(script);
      }
      script.addEventListener('load', render);
      // A script started by another mount might have completed before our listener.
      const poll = window.setInterval(() => { if (window.turnstile) { render(); window.clearInterval(poll); } }, 250);
      return () => {
        alive = false;
        window.clearInterval(poll);
        script?.removeEventListener('load', render);
        if (widgetId && window.turnstile) window.turnstile.remove(widgetId);
        onTokenRef.current('');
      };
    }
    return () => {
      alive = false;
      if (widgetId && window.turnstile) window.turnstile.remove(widgetId);
      onTokenRef.current('');
    };
  }, [siteKey]);
  return <div ref={ref} aria-label="Roskapostisuojaus" className="min-h-12" />;
}
