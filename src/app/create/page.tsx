"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { GRADUATION, BLOCKED_CONFIGS } from "@/lib/config";

const STEPS = ["Details", "Policy", "Allocations", "First buy", "Review"];

export default function CreatePage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [symbol, setSymbol] = useState("");
  const [description, setDescription] = useState("");
  const [website, setWebsite] = useState("");
  const [twitter, setTwitter] = useState("");
  const [telegram, setTelegram] = useState("");
  const [configId, setConfigId] = useState("5");
  const [firstBuy, setFirstBuy] = useState("0");
  const [imageUrl, setImageUrl] = useState("");
  const [uploadMsg, setUploadMsg] = useState("");
  const [draftMsg, setDraftMsg] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const validDetails = name.trim().length >= 2 && symbol.trim().length >= 2 && symbol.trim().length <= 10;
  const blocked = configId === "6";

  const upload = async (f: File | undefined) => {
    if (!f) return;
    setUploadMsg("Uploading…");
    const form = new FormData();
    form.append("file", f);
    const res = await fetch("/api/upload", { method: "POST", body: form });
    const j = await res.json();
    if (!res.ok) { setUploadMsg(`Upload failed: ${j.error}`); return; }
    setImageUrl(j.url);
    setUploadMsg(`Uploaded to local DEMO storage: ${j.url}`);
  };

  const saveDraft = async () => {
    setDraftMsg("Saving…");
    const res = await fetch("/api/drafts", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name, symbol, description, website, twitter, telegram, configId, firstBuyWeth: Number(firstBuy) || 0 }) });
    const j = await res.json();
    setDraftMsg(res.ok ? `Draft saved (${j.draft.id}). Drafts survive reload/restart.` : `Draft failed: ${j.error}`);
  };

  const create = async () => {
    setError(""); setBusy(true);
    try {
      const res = await fetch("/api/launches", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name, symbol, description, website, twitter, telegram, configId, firstBuyWeth: Number(firstBuy) || 0, imageUrl }) });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || "Creation failed");
      router.push(`/create/result/91342/${j.hash}`);
    } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  };

  return (
    <>
      <h1>Create a token <span className="badge badge-demo">DEMO</span></h1>
      <p className="muted">Details → approved policy → allocations → optional first buy → review → create. Live creation needs a connected wallet and an operator-reviewed policy; this local build records a DEMO launch only.</p>
      <div className="steps">
        {STEPS.map((s, i) => (<span key={s} className={i < step ? "done" : i === step ? "current" : ""}>{i + 1}. {s}</span>))}
      </div>

      {step === 0 && (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Token details</h3>
          <label className="small muted">Name *</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ember" />
          <div style={{ height: 8 }} />
          <label className="small muted">Symbol * (2–10 chars)</label>
          <input value={symbol} onChange={(e) => setSymbol(e.target.value.toUpperCase())} placeholder="e.g. EMBR" maxLength={10} />
          <div style={{ height: 8 }} />
          <label className="small muted">Description</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} placeholder="What is this token for?" />
          <div style={{ height: 8 }} />
          <label className="small muted">Token image (upload — DEMO local storage)</label>
          <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={(e) => upload(e.target.files?.[0])} />
          {uploadMsg && <p className="small">{uploadMsg}</p>}
          {imageUrl && <p><img src={imageUrl} alt="Token preview" style={{ maxWidth: 120, borderRadius: 8 }} /></p>}
          <div style={{ height: 8 }} />
          <label className="small muted">Website (optional)</label>
          <input value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://…" />
          <div style={{ height: 8 }} />
          <label className="small muted">X / Twitter (optional)</label>
          <input value={twitter} onChange={(e) => setTwitter(e.target.value)} placeholder="@handle" />
          <div style={{ height: 8 }} />
          <label className="small muted">Telegram (optional)</label>
          <input value={telegram} onChange={(e) => setTelegram(e.target.value)} placeholder="t.me/…" />
          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
            <button className="btn" disabled={!validDetails} onClick={() => setStep(1)}>Continue</button>
            <button className="btn btn-secondary" onClick={saveDraft}>Save draft</button>
          </div>
          {draftMsg && <p className="small">{draftMsg}</p>}
          {!validDetails && <p className="small muted">Name (min 2 chars) and symbol (2–10 chars) are required to continue.</p>}
        </div>
      )}

      {step === 1 && (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Approved policy</h3>
          <p>Graduation policy: <strong>{GRADUATION.label}</strong> — {GRADUATION.targetHuman} WETH in the curve&apos;s net quote reserve. Reaching the target means ReadyToMigrate; migration itself is a separate reconciled step.</p>
          <label className="small muted">Launch Config</label>
          <select value={configId} onChange={(e) => setConfigId(e.target.value)}>
            <option value="5">Standard curve #5 — reviewed, 6.5 WETH graduation policy</option>
            <option value="4">Standard curve #4 — reviewed</option>
            <option value="6">Config #6 — BLOCKED (known non-graduating)</option>
          </select>
          {blocked && (
            <div className="notice notice-red" style={{ marginTop: 12 }}>
              <strong>Config #6 is blocked for new launches.</strong><br />
              {BLOCKED_CONFIGS[0].reason}<br />
              <span className="small">Registry {BLOCKED_CONFIGS[0].registry} · configHash <span className="mono">{BLOCKED_CONFIGS[0].configHash.slice(0, 18)}…</span> · evidence block {BLOCKED_CONFIGS[0].evidenceBlock}. Choose Config #5 (recommended 6.5 WETH policy) to continue.</span>
            </div>
          )}
          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
            <button className="btn btn-secondary" onClick={() => setStep(0)}>Back</button>
            <button className="btn" disabled={blocked} onClick={() => setStep(2)}>Continue</button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Allocations (fixed economics)</h3>
          <dl className="kv">
            <dt>Sale (curve)</dt><dd>80%</dd>
            <dt>Locked</dt><dd>10%</dd>
            <dt>Migration reserve</dt><dd>8%</dd>
            <dt>Creator</dt><dd>2%</dd>
            <dt>Total supply</dt><dd>1,000,000,000 {symbol || "TOK"}</dd>
          </dl>
          <p className="small muted">Economics are fixed for the reviewed policy. Immutable economics require a new policy; this wizard does not let creators silently change them after creation.</p>
          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
            <button className="btn btn-secondary" onClick={() => setStep(1)}>Back</button>
            <button className="btn" onClick={() => setStep(3)}>Continue</button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Optional first buy</h3>
          <p className="muted">Buy some of your own token at creation (DEMO: simulated against the local curve).</p>
          <label className="small muted">First buy (WETH, 0 = none)</label>
          <input type="number" min="0" step="0.01" value={firstBuy} onChange={(e) => setFirstBuy(e.target.value)} />
          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
            <button className="btn btn-secondary" onClick={() => setStep(2)}>Back</button>
            <button className="btn" onClick={() => setStep(4)}>Review</button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Review &amp; create (DEMO)</h3>
          <dl className="kv">
            <dt>Name / Symbol</dt><dd>{name} ({symbol})</dd>
            <dt>Description</dt><dd>{description || "—"}</dd>
            <dt>Config</dt><dd>Standard curve #{configId} · graduation {GRADUATION.targetHuman} WETH net quote reserve</dd>
            <dt>Allocations</dt><dd>Sale 80% · Locked 10% · Migration 8% · Creator 2%</dd>
            <dt>First buy</dt><dd>{Number(firstBuy) || 0} WETH</dd>
            <dt>Image</dt><dd>{imageUrl ? <a href={imageUrl}>{imageUrl}</a> : "—"}</dd>
          </dl>
          <p className="small muted">This records a DEMO launch in the local database. It is not an on-chain creation and does not mint a real token. Live creation requires a connected wallet and a signed transaction.</p>
          {error && <div className="notice notice-red">{error}</div>}
          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
            <button className="btn btn-secondary" onClick={() => setStep(3)}>Back / Edit</button>
            <button className="btn" onClick={create} disabled={busy}>{busy ? "Creating…" : "Create launch (DEMO)"}</button>
          </div>
        </div>
      )}
    </>
  );
}
