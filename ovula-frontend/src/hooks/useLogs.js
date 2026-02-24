import { useState, useEffect, useCallback } from "react";
import { logsApi } from "@/api/logs.js";
import { useToast } from "@/context/ToastContext.jsx";
import { todayYMD } from "@/utils/format.js";

export function useLogs(days = 90) {
  const [logs, setLogs] = useState([]);
  const [todayLog, setTodayLog] = useState(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const fetchLogs = useCallback(async () => {
    try {
      setLoading(true);
      const res = await logsApi.getRecent(days);
      const all = res.data || [];
      setLogs(all);
      setTodayLog(all.find(l => l.date?.slice(0, 10) === todayYMD()) || null);
    } catch {
      // fail silently; show empty state
    } finally {
      setLoading(false);
    }
  }, [days]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  const saveLog = useCallback(async (logData) => {
    try {
      const res = await logsApi.upsert(logData);
      await fetchLogs();
      toast.success("Check-in saved ✨");
      return res.data;
    } catch (err) {
      toast.error(err.message);
      throw err;
    }
  }, [fetchLogs, toast]);

  return { logs, todayLog, loading, refetch: fetchLogs, saveLog };
}

export function useLogByDate(date) {
  const [log, setLog] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!date) { setLoading(false); return; }
    logsApi.getByDate(date)
      .then(res => setLog(res.data))
      .catch(() => setLog(null))
      .finally(() => setLoading(false));
  }, [date]);

  return { log, loading };
}
