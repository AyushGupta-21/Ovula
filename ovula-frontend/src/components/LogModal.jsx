import { useState } from "react";
import Modal from "@/components/ui/Modal.jsx";
import { Button, Chip, Section } from "@/components/ui/Primitives.jsx";
import Icon from "@/components/ui/Icon.jsx";
import { ENERGY_LABELS, PAIN_LABELS, FLOW_OPTIONS, EMOTION_OPTIONS, PHYSICAL_OPTIONS, FLOW_LABELS } from "@/utils/format.js";

const toggle = (arr, val) =>
  arr.includes(val) ? arr.filter(v => v !== val) : [...arr, val];

export default function LogModal({ isOpen, onClose, onSave, existingLog }) {
  const [energy, setEnergy] = useState(existingLog?.energy ?? 3);
  const [pain,   setPain]   = useState(existingLog?.pain   ?? 1);
  const [flow,   setFlow]   = useState(existingLog?.flow   ?? "NONE");
  const [emotions,  setEmotions]  = useState(existingLog?.emotions         ?? []);
  const [physical,  setPhysical]  = useState(existingLog?.physicalSymptoms ?? []);
  const [notes, setNotes]  = useState(existingLog?.notes ?? "");
  const [saving, setSaving] = useState(false);
  const [saved,  setSaved]  = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave({ energy, pain, flow, emotions, physicalSymptoms: physical, notes });
      setSaved(true);
      setTimeout(() => {
        setSaved(false);
        onClose();
      }, 1200);
    } catch {
      // error handled by hook/toast
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Log today" subtitle="Takes less than 30 seconds">
      {saved ? (
        <div style={{ textAlign: "center", padding: "32px 0" }} className="animate-fade-up">
          <div style={{
            width: 56, height: 56, borderRadius: "50%",
            background: "rgba(160,196,176,0.15)",
            border: "2px solid var(--sage)",
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 16px",
          }}>
            <Icon name="check" size={24} color="var(--sage)" />
          </div>
          <div style={{ fontFamily: "Playfair Display, serif", fontSize: 20, color: "var(--cream)" }}>Logged!</div>
          <p style={{ marginTop: 6 }}>Great job checking in with yourself ✨</p>
        </div>
      ) : (
        <>
          {/* Flow */}
          <Section label="Flow">
            <div className="scrollable-x">
              {FLOW_OPTIONS.map(f => (
                <Chip key={f} label={FLOW_LABELS[f]} active={flow === f} onClick={() => setFlow(f)} />
              ))}
            </div>
          </Section>

          {/* Energy */}
          <Section label={<span>Energy <span style={{ float: "right", color: "var(--peach)", fontWeight: 400, textTransform: "none", letterSpacing: 0, fontSize: 12 }}>{ENERGY_LABELS[energy]}</span></span>}>
            <input type="range" min={1} max={5} value={energy} onChange={e => setEnergy(+e.target.value)} />
          </Section>

          {/* Pain */}
          <Section label={<span>Pain <span style={{ float: "right", color: "var(--rose)", fontWeight: 400, textTransform: "none", letterSpacing: 0, fontSize: 12 }}>{PAIN_LABELS[pain]}</span></span>}>
            <input type="range" min={1} max={5} value={pain} onChange={e => setPain(+e.target.value)} />
          </Section>

          {/* Emotions */}
          <Section label="How are you feeling?">
            <div className="scrollable-x">
              {EMOTION_OPTIONS.map(e => (
                <Chip key={e} label={e} active={emotions.includes(e)} onClick={() => setEmotions(toggle(emotions, e))} />
              ))}
            </div>
          </Section>

          {/* Physical */}
          <Section label="Physical symptoms">
            <div className="scrollable-x">
              {PHYSICAL_OPTIONS.map(p => (
                <Chip key={p} label={p} active={physical.includes(p)} onClick={() => setPhysical(toggle(physical, p))} />
              ))}
            </div>
          </Section>

          {/* Notes */}
          <Section label="Notes (optional)" style={{ marginBottom: 24 }}>
            <textarea
              rows={2}
              placeholder="Anything else on your mind..."
              value={notes}
              onChange={e => setNotes(e.target.value)}
            />
          </Section>

          <Button variant="primary" fullWidth onClick={handleSave} loading={saving} style={{ padding: 14, fontSize: 15 }}>
            Save check-in
          </Button>
        </>
      )}
    </Modal>
  );
}
