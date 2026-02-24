import { useState } from "react";
import { useCycle } from "@/hooks/useCycle.js";
import { useLogs } from "@/hooks/useLogs.js";
import { Card, Button, Tag, Section } from "@/components/ui/Primitives.jsx";
import Icon from "@/components/ui/Icon.jsx";
import LogModal from "@/components/LogModal.jsx";
import { SkeletonCard } from "@/components/ui/LoadingScreen.jsx";
import { PHASE_COLORS, fmtDate, fmtDateShort, dateToYMD, FLOW_LABELS, ENERGY_LABELS, PAIN_LABELS } from "@/utils/format.js";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday, getDay, parseISO } from "date-fns";

const WEEK_DAYS = ["S", "M", "T", "W", "T", "F", "S"];

function getPhase(dayOfCycle, cycleLength = 28, periodLength = 5) {
  if (!dayOfCycle || dayOfCycle <= 0) return null;
  const ovDay = cycleLength - 14;
  if (dayOfCycle <= periodLength) return "menstrual";
  if (dayOfCycle < ovDay - 5) return "follicular";
  if (dayOfCycle <= ovDay + 1) return "ovulation";
  return "luteal";
}

export default function Calendar() {
  const today = new Date();
  const { data: cycleData, loading, startPeriod } = useCycle();
  const { logs, saveLog } = useLogs(120);
  const [selectedDate, setSelectedDate] = useState(today);
  const [showLog, setShowLog] = useState(false);

  const cycleStart = cycleData?.currentCycle?.startDate
    ? new Date(cycleData.currentCycle.startDate) : null;
  const cycleLength = cycleData?.currentCycle?.cycleLength ?? 28;
  const periodLength = 5;

  const monthStart = startOfMonth(today);
  const monthEnd   = endOfMonth(today);
  const monthDays  = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const offset     = getDay(monthStart);

  const getDayOfCycle = (date) => {
    if (!cycleStart) return null;
    const diff = Math.round((date - cycleStart) / 86400000) + 1;
    return diff > 0 && diff <= cycleLength ? diff : null;
  };

  const getLogForDate = (date) =>
    logs.find(l => l.date?.slice(0, 10) === dateToYMD(date));

  const selectedDateStr = dateToYMD(selectedDate);
  const selectedLog = getLogForDate(selectedDate);
  const selectedDayOfCycle = getDayOfCycle(selectedDate);
  const selectedPhase = getPhase(selectedDayOfCycle, cycleLength, periodLength);

  return (
    <div className="page">
      <div className="page-header animate-fade-up-1" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h1>{format(today, "MMMM yyyy")}</h1>
          <p style={{ marginTop: 2, fontSize: 13 }}>{cycleLength}-day cycle view</p>
        </div>
        <Button variant="ghost" onClick={() => { setSelectedDate(today); setShowLog(true); }}>
          <Icon name="plus" size={14} /> Log today
        </Button>
      </div>

      {/* Phase legend */}
      <div className="scrollable-x animate-fade-up-2" style={{ marginBottom: 20 }}>
        {[["Menstrual", "menstrual", "Days 1–5"], ["Follicular", "follicular", "Days 6–13"], ["Ovulation", "ovulation", "Days 14–16"], ["Luteal", "luteal", "Days 17–28"]].map(([l, k, d]) => (
          <div key={k} style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 14px", borderRadius: 10, background: `${PHASE_COLORS[k]}10`, border: `1px solid ${PHASE_COLORS[k]}20`, whiteSpace: "nowrap" }}>
            <div style={{ width: 7, height: 7, borderRadius: "50%", background: PHASE_COLORS[k] }} />
            <span style={{ fontSize: 12, color: "var(--cream)" }}>{l}</span>
            <span style={{ fontSize: 11, color: "var(--muted)" }}>{d}</span>
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="animate-fade-up-3" style={{ marginBottom: 16 }}>
        {loading ? <SkeletonCard height={280} /> : (
          <Card style={{ padding: 18 }}>
            {/* Week headers */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 3, marginBottom: 6 }}>
              {WEEK_DAYS.map((d, i) => (
                <div key={i} style={{ textAlign: "center", fontSize: 11, color: "var(--muted)", fontWeight: 500, padding: "3px 0" }}>{d}</div>
              ))}
            </div>
            {/* Day cells */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 3 }}>
              {Array.from({ length: offset }).map((_, i) => <div key={`e${i}`} />)}
              {monthDays.map(day => {
                const dayNum = getDayOfCycle(day);
                const phase  = getPhase(dayNum, cycleLength, periodLength);
                const phColor = PHASE_COLORS[phase] || "transparent";
                const isSelected = isSameDay(day, selectedDate);
                const hasLog = !!getLogForDate(day);
                const isTd = isToday(day);

                return (
                  <div
                    key={day.toISOString()}
                    onClick={() => setSelectedDate(day)}
                    style={{
                      aspectRatio: "1",
                      borderRadius: 9,
                      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                      background: isSelected ? `${phColor}28` : "transparent",
                      border: isSelected ? `2px solid ${phColor}` : isTd ? `1px solid rgba(255,255,255,0.2)` : "1px solid transparent",
                      cursor: "pointer",
                      position: "relative",
                      transition: "background 0.15s",
                    }}
                  >
                    <span style={{ fontSize: 13, fontWeight: isSelected ? 600 : 400, color: phase ? `${phColor}DD` : "var(--muted)" }}>
                      {format(day, "d")}
                    </span>
                    {hasLog && (
                      <div style={{ width: 4, height: 4, borderRadius: "50%", background: phColor, marginTop: 1 }} />
                    )}
                  </div>
                );
              })}
            </div>
          </Card>
        )}
      </div>

      {/* Selected day detail */}
      <div className="animate-fade-up-4">
        <Card style={{ borderLeft: selectedPhase ? `3px solid ${PHASE_COLORS[selectedPhase]}` : undefined }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 500, color: "var(--cream)" }}>
                {isToday(selectedDate) ? "Today" : fmtDate(selectedDate, "d MMMM")}
                {selectedDayOfCycle && <span style={{ fontSize: 12, color: "var(--muted)", marginLeft: 8 }}>· Day {selectedDayOfCycle}</span>}
              </div>
              {selectedPhase && (
                <Tag color={PHASE_COLORS[selectedPhase]} style={{ marginTop: 8 }}>
                  {selectedPhase.charAt(0).toUpperCase() + selectedPhase.slice(1)} Phase
                </Tag>
              )}
            </div>
            <Button variant="ghost" onClick={() => setShowLog(true)}>
              {selectedLog ? "Edit" : "Log"}
            </Button>
          </div>

          {selectedLog ? (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 8 }}>
              {[
                ["Energy",  ENERGY_LABELS[selectedLog.energy]  ?? "—",  "var(--peach)"],
                ["Pain",    PAIN_LABELS[selectedLog.pain]      ?? "—",  "var(--rose)"],
                ["Flow",    FLOW_LABELS[selectedLog.flow]      ?? "—",  "var(--muted-light)"],
                ["Mood",    selectedLog.emotions?.[0]          ?? "—",  "var(--lavender)"],
              ].map(([l, v, c]) => (
                <div key={l} style={{ background: "rgba(255,255,255,0.03)", borderRadius: 10, padding: "10px 6px", textAlign: "center" }}>
                  <div style={{ fontSize: 10, color: "var(--muted)", marginBottom: 4 }}>{l}</div>
                  <div style={{ fontSize: 12, color: c, fontWeight: 500 }}>{v}</div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: 13 }}>No log for this day. Tap "Log" to add one.</p>
          )}
        </Card>
      </div>

      {/* Upcoming events */}
      <Section label="Upcoming" style={{ marginTop: 20 }}>
        {[
          { label: `Next period ~${fmtDateShort(cycleData?.prediction?.nextPeriod?.estimated ?? new Date())}`, color: "var(--rose)", icon: "drop" },
          { label: `Ovulation ~${fmtDateShort(cycleData?.prediction?.ovulation?.estimated ?? new Date())}`, color: "var(--sage)", icon: "leaf" },
        ].map((ev, i) => (
          <Card key={i} style={{ display: "flex", gap: 12, alignItems: "center", padding: "14px 16px", marginBottom: 8 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: `${ev.color}12`, border: `1px solid ${ev.color}22`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon name={ev.icon} size={16} color={ev.color} />
            </div>
            <div style={{ flex: 1, fontSize: 13, color: "var(--cream)" }}>{ev.label}</div>
            <Icon name="chevron" size={14} color="var(--muted)" />
          </Card>
        ))}
      </Section>

      <LogModal
        isOpen={showLog}
        onClose={() => setShowLog(false)}
        onSave={async (data) => { await saveLog({ ...data, date: selectedDateStr }); setShowLog(false); }}
        existingLog={selectedLog}
      />
    </div>
  );
}
