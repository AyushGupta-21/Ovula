import { useState, useEffect, useCallback } from "react";
import { cyclesApi } from "@/api/cycles.js";
import { useToast } from "@/context/ToastContext.jsx";

export function useCycle() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const toast = useToast();

  const fetch = useCallback(async () => {
    try {
      setLoading(true);
      const res = await cyclesApi.getCurrent();
      setData(res.data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const startPeriod = useCallback(async (date) => {
    try {
      await cyclesApi.startPeriod({ date });
      toast.success("Period logged ✨");
      await fetch();
    } catch (err) {
      toast.error(err.message);
      throw err;
    }
  }, [fetch, toast]);

  return { data, loading, error, refetch: fetch, startPeriod };
}
