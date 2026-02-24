import { useState, useEffect, useRef } from "react";

// ── CONFIG ──────────────────────────────────────────────
const ZAPIER_WEBHOOK_URL = "YOUR_ZAPIER_WEBHOOK_URL_HERE";
const STORAGE_KEY = "sge-note-taker-acks-v1";
const ADMIN_PASSWORD = "compliance2026";
// ────────────────────────────────────────────────────────

const POLICY_SECTIONS = [
  {
    heading: "THE CONSENT RULE",
    body: `Always get consent before recording or transcribing a call — no exceptions. Many U.S. states and most other jurisdictions require all parties to consent before a call can be recorded.`,
    warning: `Violating these laws can result in civil and criminal liability.`
  },
  {
    heading: "KEY IDEAS",
    bullets: [
      "Consent matters.",
      "Information shared verbally is not as carefully considered as words written down and thus should not be treated the same.",
      "Information stored in written transcripts may not accurately reflect the context or intent of the verbal information — it may in fact directly contradict it.",
      "Avoid creating massive repositories of transcripts.",
      "Generally, consider whether the time-saving virtues of the apps outweigh the risk of creating out-of-context permanent records."
    ]
  },
  {
    heading: "WHEN YOU MAY USE AN AI NOTE-TAKER",
    body: "You may use an AI note-taking tool only when all of the following are true:",
    bullets: [
      "Everyone on the call has been informed and has not objected.",
      "The call is internal only, or external parties have given explicit consent.",
      "No NDA or confidentiality agreement covering the call prohibits recording.",
      "The tool is firm-approved (check with IT/Legal if unsure)."
    ]
  },
  {
    heading: "HOW TO GET CONSENT",
    body: `Turn on the consent feature of any app. For example, Granola and Fathom have automatic consent messaging features.\n\nIn addition, at the start of any call say: "Just a heads-up — I'll be using an AI note-taking tool today. Is everyone okay with that?" If anyone objects, turn it off immediately and take manual notes instead.`
  },
  {
    heading: "CALLS WHERE AI NOTE-TAKERS ARE NOT PERMITTED",
    bullets: [
      "Calls with legal counsel, inside or outside (risk of waiving attorney-client privilege).",
      "Active deal negotiations or term sheet discussions.",
      "Internal discussions that are meant to be free-flowing and encourage debate — e.g., pipeline meetings, investment committee meetings.",
      "Calls with regulators or in response to regulatory inquiries.",
      "Calls subject to an NDA that restricts recording.",
      "HR, personnel, or recruiting conversations of any kind.",
      "Any call where a participant has expressed discomfort.",
      "Any call where you think a confidential or liability issue, a litigation matter, or other sensitive information may be discussed, particularly those with portfolio companies."
    ]
  },
  {
    heading: "DATA STORAGE AND HANDLING",
    bullets: [
      "Only use firm-approved tools under our enterprise agreements — never free or personal accounts.",
      "Treat transcripts like any other sensitive firm document; store in approved firm systems only.",
      "Delete transcripts when no longer needed.",
      "Never share a transcript externally without careful review and appropriate consent."
    ],
    warning: "The goal is to avoid creating a massive repository of transcripts with little value that exposes the firm to any liability."
  },
  {
    heading: "AI SUMMARIES ARE DRAFTS — NOT GOSPEL",
    body: "AI summaries make mistakes and can misattribute quotes. Always read and correct them before sharing. Label them clearly as AI-generated. Never rely on an AI summary as the sole record of any legally significant discussion."
  },
  {
    heading: "CONSEQUENCES",
    body: `Failure to follow these guidelines may result in disciplinary action and could expose you and the firm to legal liability. Recording without consent is not a technicality —`,
    warning: "in some jurisdictions it is a crime."
  }
];

const navy = "#1e3a6e";
const gold = "#7a5c2e";
const dark = "#1e3a6e";
const cream = "#f4f7fc";
const border = "#c8d6eb";

// SGE Logo Component
const SGELogo = ({ size = "md" }) => {
  const scale = size === "sm" ? 0.7 : size === "lg" ? 1.2 : 1;
  return (
    <div style={{ display: "inline-block", transform: `scale(${scale})`, transformOrigin: "center" }}>
      <div style={{ textAlign: "center", lineHeight: 1 }}>
        <div style={{
          fontFamily: "'Arial Black', 'Arial Bold', Arial, sans-serif",
          fontWeight: 900, fontSize: 28, color: navy, letterSpacing: 1,
          textTransform: "uppercase", position: "relative", display: "inline-block"
        }}>
          SUSQUEHANNA
          <div style={{
            position: "absolute", bottom: -3, left: "10%", right: "10%",
            height: 3, borderRadius: "50%",
            background: `linear-gradient(90deg, transparent, ${navy}, transparent)`,
            transform: "scaleY(2)"
          }} />
        </div>
        <div style={{
          fontFamily: "Arial, sans-serif", fontWeight: 400, fontSize: 11,
          color: navy, letterSpacing: 5, textTransform: "uppercase", marginTop: 8
        }}>
          GROWTH EQUITY
        </div>
      </div>
    </div>
  );
};

// Animated Lawyer Celebration
const LawyerCelebration = ({ name }) => {
  const [frame, setFrame] = useState(0);
  const [showSpeech, setShowSpeech] = useState(false);
  useEffect(() => {
    setShowSpeech(true);
    const interval = setInterval(() => setFrame(f => (f + 1) % 4), 300);
    return () => clearInterval(interval);
  }, []);
  const yPos = [0, -18, -28, -14][frame];
  const tilt = [0, -5, 0, 5][frame];
  return (
    <div style={{ position: "relative", display: "inline-block", marginBottom: 8 }}>
      {showSpeech && (
        <div style={{
          position: "absolute", top: -60, left: "50%", transform: "translateX(-50%)",
          background: "#fff", border: `2px solid ${navy}`, borderRadius: 12,
          padding: "8px 14px", fontSize: 13, fontWeight: 700, color: navy,
          whiteSpace: "nowrap", boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
          animation: "fadeInPop 0.4s ease-out"
        }}>
          Great job, {name.split(" ")[0]}! 🎉
          <div style={{
            position: "absolute", bottom: -10, left: "50%", transform: "translateX(-50%)",
            width: 0, height: 0, borderLeft: "8px solid transparent",
            borderRight: "8px solid transparent", borderTop: `10px solid ${navy}`
          }} />
        </div>
      )}
      <div style={{ transform: `translateY(${yPos}px) rotate(${tilt}deg)`, transition: "transform 0.15s ease", fontSize: 72 }}>
        ⚖️
      </div>
      <div style={{ fontSize: 11, color: navy, fontWeight: 600, marginTop: 4, letterSpacing: 0.5 }}>
        SGE Legal
      </div>
    </div>
  );
};

export default function App() {
  const [screen, setScreen] = useState("home");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [hasScrolled, setHasScrolled] = useState(false);
  const [acknowledgments, setAcknowledgments] = useState([]);
  const [showLog, setShowLog] = useState(false);
  const [adminPass, setAdminPass] = useState("");
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [adminError, setAdminError] = useState("");
  const [webhookStatus, setWebhookStatus] = useState(null);
  const policyRef = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        const r = await window.storage.get(STORAGE_KEY, true);
        if (r) setAcknowledgments(JSON.parse(r.value));
      } catch {}
    })();
  }, []);

  const saveAck = async (entry) => {
    const updated = [...acknowledgments, entry];
    setAcknowledgments(updated);
    try { await window.storage.set(STORAGE_KEY, JSON.stringify(updated), true); } catch {}
  };

  const sendWebhook = async (entry) => {
    if (!ZAPIER_WEBHOOK_URL || ZAPIER_WEBHOOK_URL === "YOUR_ZAPIER_WEBHOOK_URL_HERE") return;
    try {
      await fetch(ZAPIER_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: entry.name,
          email: entry.email,
          timestamp: entry.timestamp,
          message: `${entry.name} (${entry.email}) has acknowledged the SGE AI Note-Taker Policy on ${new Date(entry.timestamp).toLocaleString()}.`
        })
      });
      setWebhookStatus("sent");
    } catch { setWebhookStatus("failed"); }
  };

  const handleScroll = () => {
    const el = policyRef.current;
    if (el && el.scrollTop + el.clientHeight >= el.scrollHeight - 10) setHasScrolled(true);
  };

  const handleAcknowledge = async () => {
    const entry = { name: name.trim(), email: email.trim().toLowerCase(), timestamp: new Date().toISOString() };
    await saveAck(entry);
    await sendWebhook(entry);
    setScreen("done");
  };

  const unlockAdmin = () => {
    if (adminPass === ADMIN_PASSWORD) { setAdminUnlocked(true); setAdminError(""); }
    else setAdminError("Incorrect password.");
  };

  const fmt = (iso) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) + " " +
    new Date(iso).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

  const inputStyle = { width: "100%", padding: "10px 12px", border: `1px solid ${border}`, borderRadius: 4, fontSize: 14, boxSizing: "border-box", fontFamily: "Georgia, serif", outline: "none" };
  const btnPrimary = (active) => ({ width: "100%", padding: 12, background: active ? navy : "#aaa", color: "#fff", border: "none", borderRadius: 4, fontSize: 15, cursor: active ? "pointer" : "not-allowed", fontFamily: "Georgia, serif" });

  // ADMIN LOG
  if (showLog) return (
    <div style={{ fontFamily: "Georgia, serif", maxWidth: 720, margin: "0 auto", padding: "2rem 1.5rem", color: "#1a1a1a" }}>
      <button onClick={() => { setShowLog(false); setAdminUnlocked(false); setAdminPass(""); }}
        style={{ background: "none", border: "none", color: navy, cursor: "pointer", fontSize: 14, marginBottom: 16, textDecoration: "underline" }}>← Back</button>
      <div style={{ marginBottom: 20 }}><SGELogo size="sm" /></div>
      <h2 style={{ borderBottom: `1px solid ${border}`, paddingBottom: 8, color: navy }}>Acknowledgment Log</h2>
      {!adminUnlocked ? (
        <div style={{ marginTop: 24 }}>
          <p style={{ color: "#555", fontSize: 14 }}>Enter admin password to view records.</p>
          <input type="password" placeholder="Password" value={adminPass}
            onChange={e => setAdminPass(e.target.value)} onKeyDown={e => e.key === "Enter" && unlockAdmin()}
            style={{ ...inputStyle, width: 200, marginRight: 8 }} />
          <button onClick={unlockAdmin}
            style={{ padding: "10px 20px", background: navy, color: "#fff", border: "none", borderRadius: 4, cursor: "pointer", fontSize: 14, fontFamily: "Georgia, serif" }}>Unlock</button>
          {adminError && <p style={{ color: "red", fontSize: 13, marginTop: 8 }}>{adminError}</p>}
        </div>
      ) : (
        <>
          <p style={{ color: "#555", fontSize: 13, marginBottom: 16 }}>{acknowledgments.length} acknowledgment{acknowledgments.length !== 1 ? "s" : ""} recorded.</p>
          {acknowledgments.length === 0
            ? <p style={{ color: "#888", fontStyle: "italic" }}>No acknowledgments yet.</p>
            : <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
                <thead><tr style={{ background: cream }}>
                  {["#", "Name", "Email", "Date & Time"].map(h => <th key={h} style={{ textAlign: "left", padding: "8px 10px", borderBottom: `1px solid ${border}`, fontWeight: 600, color: navy }}>{h}</th>)}
                </tr></thead>
                <tbody>{acknowledgments.map((a, i) => (
                  <tr key={i} style={{ background: i % 2 === 0 ? "#fff" : cream }}>
                    <td style={{ padding: "7px 10px", borderBottom: `1px solid #eee`, color: "#999" }}>{i + 1}</td>
                    <td style={{ padding: "7px 10px", borderBottom: `1px solid #eee` }}>{a.name}</td>
                    <td style={{ padding: "7px 10px", borderBottom: `1px solid #eee` }}>{a.email}</td>
                    <td style={{ padding: "7px 10px", borderBottom: `1px solid #eee`, color: "#555" }}>{fmt(a.timestamp)}</td>
                  </tr>
                ))}</tbody>
              </table>}
        </>
      )}
    </div>
  );

  // HOME
  if (screen === "home") return (
    <div style={{ minHeight: "100vh", background: cream, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Georgia, serif", padding: 20 }}>
      <div style={{ maxWidth: 480, width: "100%", textAlign: "center" }}>
        <div style={{ marginBottom: 28 }}><SGELogo size="lg" /></div>
        <div style={{ background: "#fff", border: `1px solid ${border}`, borderRadius: 10, padding: "28px 32px", boxShadow: "0 2px 16px rgba(30,58,110,0.08)" }}>
          <h2 style={{ color: navy, fontSize: 18, margin: "0 0 6px" }}>AI Note-Taker Policy</h2>
          <p style={{ color: "#666", fontSize: 13, margin: "0 0 24px", lineHeight: 1.6 }}>Please enter your details to review and acknowledge the firm's guidelines.</p>
          <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6, textAlign: "left", color: navy }}>Full Name *</label>
          <input value={name} onChange={e => setName(e.target.value)} placeholder="Jane Smith" style={{ ...inputStyle, marginBottom: 16 }} />
          <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6, textAlign: "left", color: navy }}>Work Email *</label>
          <input value={email} onChange={e => setEmail(e.target.value)} placeholder="jane@sgep.com" type="email" style={{ ...inputStyle, marginBottom: 24 }} />
          <button disabled={!name.trim() || !email.trim()} onClick={() => setScreen("policy")} style={btnPrimary(name.trim() && email.trim())}>
            Read Policy →
          </button>
        </div>
        <p onClick={() => setShowLog(true)} style={{ marginTop: 20, fontSize: 12, color: "#aaa", cursor: "pointer", textDecoration: "underline" }}>
          Admin: View Acknowledgment Log
        </p>
      </div>
    </div>
  );

  // POLICY
  if (screen === "policy") return (
    <div style={{ minHeight: "100vh", background: cream, fontFamily: "Georgia, serif", padding: "2rem 1.5rem" }}>
      <style>{`@keyframes fadeInPop { 0%{opacity:0;transform:translateX(-50%) scale(0.8)} 100%{opacity:1;transform:translateX(-50%) scale(1)} }`}</style>
      <div style={{ maxWidth: 660, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 20 }}>
          <SGELogo />
          <p style={{ fontSize: 11, color: "#999", margin: "10px 0 0", letterSpacing: 1, textTransform: "uppercase" }}>Confidential | Internal Use Only</p>
        </div>
        <div ref={policyRef} onScroll={handleScroll}
          style={{ height: 420, overflowY: "scroll", border: `1px solid ${border}`, borderRadius: 8, padding: "20px 24px", background: "#fff", fontSize: 13.5, lineHeight: 1.85, boxShadow: "0 2px 12px rgba(30,58,110,0.06)" }}>
          {POLICY_SECTIONS.map((s, i) => (
            <div key={i} style={{ marginBottom: 24 }}>
              <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: 2, color: navy, textTransform: "uppercase", marginBottom: 8, borderBottom: `1px solid ${border}`, paddingBottom: 4 }}>{s.heading}</div>
              {s.body && <p style={{ margin: "0 0 8px", whiteSpace: "pre-wrap", color: "#222" }}>{s.body}</p>}
              {s.bullets && <ul style={{ margin: "4px 0 8px", paddingLeft: 20 }}>{s.bullets.map((b, j) => <li key={j} style={{ marginBottom: 6, color: "#333" }}>{b}</li>)}</ul>}
              {s.warning && <p style={{ margin: "8px 0 0", fontStyle: "italic", textDecoration: "underline", color: "#333" }}>{s.warning}</p>}
            </div>
          ))}
          <div style={{ height: 8 }} />
        </div>

        {!hasScrolled
          ? <p style={{ textAlign: "center", fontSize: 12, color: "#999", marginTop: 8, fontStyle: "italic" }}>↓ Scroll to the bottom to enable acknowledgment</p>
          : <div style={{ marginTop: 18, background: "#fff", border: `1px solid ${border}`, borderRadius: 8, padding: "20px 24px", boxShadow: "0 2px 12px rgba(30,58,110,0.06)" }}>
              <p style={{ fontSize: 13.5, margin: "0 0 16px", lineHeight: 1.65, color: "#222" }}>
                By clicking below, <strong>{name}</strong>, I confirm that I have read and understood the SGE AI Note-Taker Guidelines and agree to comply with them.
              </p>
              <button onClick={handleAcknowledge} style={btnPrimary(true)}>I Understand and Agree</button>
            </div>
        }
      </div>
    </div>
  );

  // CONFIRMATION
  return (
    <div style={{ minHeight: "100vh", background: cream, fontFamily: "Georgia, serif", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <style>{`@keyframes fadeInPop { 0%{opacity:0;transform:translateX(-50%) scale(0.8)} 100%{opacity:1;transform:translateX(-50%) scale(1)} }`}</style>
      <div style={{ maxWidth: 460, width: "100%", textAlign: "center" }}>
        <div style={{ marginBottom: 20 }}><SGELogo /></div>
        <div style={{ background: "#fff", border: `1px solid ${border}`, borderRadius: 10, padding: "32px 28px", boxShadow: "0 2px 16px rgba(30,58,110,0.08)" }}>
          <LawyerCelebration name={name} />
          <h2 style={{ fontSize: 22, color: navy, margin: "16px 0 8px" }}>Thank you, {name.split(" ")[0]}!</h2>
          <p style={{ color: "#555", fontSize: 14, lineHeight: 1.7, margin: "0 0 20px" }}>
            Your acknowledgment has been recorded on<br />
            <strong>{new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</strong>.
          </p>
          <div style={{ background: cream, border: `1px solid ${border}`, borderRadius: 6, padding: "12px 16px", fontSize: 13, color: navy }}>
            Questions about this policy? Contact the Office of General Counsel.
          </div>
        </div>
      </div>
    </div>
  );
}
