import { useState, useEffect, useCallback } from "react";
import { insightsApi } from "@/api/insights.js";
import { diagnosticsApi } from "@/api/diagnostics.js";
import { useToast } from "@/context/ToastContext.jsx";

export function useInsights() {
  const [insights, setInsights] = useState([]);
  const [phaseCard, setPhaseCard] = useState(null);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const fetch = useCallback(async () => {
    try {
      setLoading(true);
      const res = await insightsApi.getAll();
      setInsights(res.data.insights || []);
      setPhaseCard(res.data.phaseCard || null);
      setMeta(res.data.meta || null);
    } catch {} finally { setLoading(false); }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const dismiss = useCallback(async (id) => {
    try {
      await insightsApi.dismiss(id);
      setInsights(prev => prev.filter(i => i.id !== id));
    } catch (err) { toast.error(err.message); }
  }, [toast]);

  const refresh = useCallback(async () => {
    try {
      await insightsApi.refresh();
      await fetch();
      toast.success("Insights refreshed");
    } catch (err) { toast.error(err.message); }
  }, [fetch, toast]);

  return { insights, phaseCard, meta, loading, dismiss, refresh, refetch: fetch };
}

export function useDiagnostics() {
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const fetch = useCallback(async () => {
    try {
      setLoading(true);
      const res = await diagnosticsApi.getAll();
      setTests(res.data || []);
    } catch {} finally { setLoading(false); }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const orderTest = useCallback(async (data) => {
    try {
      const res = await diagnosticsApi.order(data);
      await fetch();
      toast.success("Test ordered successfully");
      return res.data;
    } catch (err) { toast.error(err.message); throw err; }
  }, [fetch, toast]);

  return { tests, loading, orderTest, refetch: fetch };
}
