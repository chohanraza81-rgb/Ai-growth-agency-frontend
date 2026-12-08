/**
 * useConnectionStatus — Real-time connection health monitor
 * ─────────────────────────────────────────────────────────────
 * Checks THREE things:
 *   1. WiFi / Network (browser navigator.onLine + online/offline events)
 *   2. Backend API (polls /health endpoint every 15s)
 *   3. Latency (measures roundtrip in ms)
 *
 * Returns:
 *   {
 *     wifi: boolean,          // browser network status
 *     backend: boolean|null,  // null = checking, true = live, false = down
 *     latency: number|null,   // ms
 *     lastChecked: number,    // timestamp
 *     checking: boolean,      // currently in-flight request
 *     consecutiveFails: number,
 *     refresh: () => void,    // manual retry
 *   }
 */
import { useEffect, useState, useRef, useCallback } from 'react';

const HEALTH_PATH = '/health';
const POLL_INTERVAL = 15000;   // 15 seconds
const REQUEST_TIMEOUT = 8000;  // 8 seconds

export function useConnectionStatus(apiUrl) {
  const [status, setStatus] = useState({
    wifi: typeof navigator !== 'undefined' ? navigator.onLine : true,
    backend: null,
    latency: null,
    lastChecked: null,
    checking: true,
    consecutiveFails: 0,
  });
  const abortRef = useRef(null);

  const check = useCallback(async () => {
    // Cancel previous in-flight request
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setStatus((s) => ({ ...s, checking: true }));
    const start = performance.now();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

    try {
      const res = await fetch(`${apiUrl}${HEALTH_PATH}`, {
        signal: controller.signal,
        cache: 'no-store',
      });
      clearTimeout(timeout);
      const latency = Math.round(performance.now() - start);

      if (res.ok) {
        setStatus({
          wifi: navigator.onLine,
          backend: true,
          latency,
          lastChecked: Date.now(),
          checking: false,
          consecutiveFails: 0,
        });
      } else {
        throw new Error(`HTTP ${res.status}`);
      }
    } catch (err) {
      clearTimeout(timeout);
      if (err.name === 'AbortError') {
        // Cancelled by newer request — don't update
        return;
      }
      setStatus((s) => ({
        ...s,
        wifi: navigator.onLine,
        backend: false,
        latency: null,
        lastChecked: Date.now(),
        checking: false,
        consecutiveFails: s.consecutiveFails + 1,
      }));
    }
  }, [apiUrl]);

  useEffect(() => {
    check();

    const onOnline = () => {
      setStatus((s) => ({ ...s, wifi: true }));
      check();
    };
    const onOffline = () => {
      setStatus((s) => ({ ...s, wifi: false, backend: false }));
    };

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    const interval = setInterval(check, POLL_INTERVAL);

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      clearInterval(interval);
      if (abortRef.current) abortRef.current.abort();
    };
  }, [check]);

  return { ...status, refresh: check };
}
