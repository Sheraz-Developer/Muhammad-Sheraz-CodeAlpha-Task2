import { useCallback, useEffect, useState } from 'react';
import { waitForBackend } from '../api/client';

export default function useBackendReady() {
  const [isReady, setIsReady] = useState(false);
  const [isConnecting, setIsConnecting] = useState(true);
  const [faqCount, setFaqCount] = useState(54);
  const [error, setError] = useState(null);

  const retry = useCallback(async () => {
    setIsConnecting(true);
    setError(null);
    const result = await waitForBackend();
    if (result.ready) {
      setIsReady(true);
      setFaqCount(result.data?.total_faqs_indexed || 54);
      setError(null);
    } else {
      setIsReady(false);
      setError('Backend did not respond. Start it with: uvicorn main:app --port 8000');
    }
    setIsConnecting(false);
  }, []);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      setIsConnecting(true);
      const result = await waitForBackend();
      if (cancelled) return;

      if (result.ready) {
        setIsReady(true);
        setFaqCount(result.data?.total_faqs_indexed || 54);
        setError(null);
      } else {
        setIsReady(false);
        setError('Backend did not respond. Start it with: uvicorn main:app --port 8000');
      }
      setIsConnecting(false);
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return { isReady, isConnecting, faqCount, error, retry };
}
