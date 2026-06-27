import React, { useState, useEffect, useMemo } from "react";

/* ------------------------------------------------------------------ *
 *  DELTA — an F1 fan app (v1 prototype)
 *  Single-file React. All data is seeded static content, the kind you
 *  would serve from a CDN. Pieces wired for real APIs are marked.
 * ------------------------------------------------------------------ */

// 2026 calendar (real dates). The next race drives the countdown.
const SCHEDULE = [
  { rnd: 9, name: "British Grand Prix", circuit: "Silverstone", flag: "🇬🇧", start: "2026-07-05T14:00:00Z", sprint: true },
  { rnd: 10, name: "Belgian Grand Prix", circuit: "Spa-Francorchamps", flag: "🇧🇪", start: "2026-07-19T13:00:00Z" },
  { rnd: 11, name: "Hungarian Grand Prix", circuit: "Hungaroring", flag: "🇭🇺", start: "2026-07-26T13:00:00Z" },
  { rnd: 12, name: "Dutch Grand Prix", circuit: "Zandvoort", flag: "🇳🇱", start: "2026-08-23T13:00:00Z", sprint: true },
  { rnd: 13, name: "Italian Grand Prix", circuit: "Monza", flag: "🇮🇹", start: "2026-09-06T13:00:00Z" },
];

// Standings after the Catalunya GP (round 7 of 22). Team colours per livery.
const DRIVERS = [
  { pos: 1, name: "Kimi Antonelli", code: "ANT", team: "Mercedes", pts: 156, color: "#27F4D2", flag: "🇮🇹" },
  { pos: 2, name: "Lewis Hamilton", code: "HAM", team: "Ferrari", pts: 115, color: "#E80020", flag: "🇬🇧" },
  { pos: 3, name: "George Russell", code: "RUS", team: "Mercedes", pts: 106, color: "#27F4D2", flag: "🇬🇧" },
  { pos: 4, name: "Charles Leclerc", code: "LEC", team: "Ferrari", pts: 75, color: "#E80020", flag: "🇲🇨" },
  { pos: 5, name: "Lando Norris", code: "NOR", team: "McLaren", pts: 73, color: "#FF8000", flag: "🇬🇧" },
  { pos: 6, name: "Oscar Piastri", code: "PIA", team: "McLaren", pts: 68, color: "#FF8000", flag: "🇦🇺" },
  { pos: 7, name: "Max Verstappen", code: "VER", team: "Red Bull", pts: 55, color: "#3671C6", flag: "🇳🇱" },
  { pos: 8, name: "Pierre Gasly", code: "GAS", team: "Alpine", pts: 41, color: "#0093CC", flag: "🇫🇷" },
  { pos: 9, name: "Isack Hadjar", code: "HAD", team: "Red Bull", pts: 34, color: "#3671C6", flag: "🇫🇷" },
  { pos: 10, name: "Liam Lawson", code: "LAW", team: "Racing Bulls", pts: 26, color: "#6692FF", flag: "🇳🇿" },
  { pos: 11, name: "Oliver Bearman", code: "BEA", team: "Haas", pts: 18, color: "#B6BABD", flag: "🇬🇧" },
  { pos: 12, name: "Franco Colapinto", code: "COL", team: "Alpine", pts: 16, color: "#0093CC", flag: "🇦🇷" },
  { pos: 13, name: "Arvid Lindblad", code: "LIN", team: "Racing Bulls", pts: 12, color: "#6692FF", flag: "🇬🇧" },
  { pos: 14, name: "Carlos Sainz", code: "SAI", team: "Williams", pts: 6, color: "#64C4FF", flag: "🇪🇸" },
  { pos: 15, name: "Alex Albon", code: "ALB", team: "Williams", pts: 5, color: "#64C4FF", flag: "🇹🇭" },
  { pos: 16, name: "Esteban Ocon", code: "OCO", team: "Haas", pts: 3, color: "#B6BABD", flag: "🇫🇷" },
  { pos: 17, name: "Gabriel Bortoleto", code: "BOR", team: "Audi", pts: 2, color: "#00E701", flag: "🇧🇷" },
  { pos: 18, name: "Fernando Alonso", code: "ALO", team: "Aston Martin", pts: 1, color: "#229971", flag: "🇪🇸" },
  { pos: 19, name: "Lance Stroll", code: "STR", team: "Aston Martin", pts: 0, color: "#229971", flag: "🇨🇦" },
  { pos: 20, name: "Nico Hülkenberg", code: "HUL", team: "Audi", pts: 0, color: "#00E701", flag: "🇩🇪" },
  { pos: 21, name: "Valtteri Bottas", code: "BOT", team: "Cadillac", pts: 0, color: "#C8A45C", flag: "🇫🇮" },
  { pos: 22, name: "Sergio Pérez", code: "PER", team: "Cadillac", pts: 0, color: "#C8A45C", flag: "🇲🇽" },
];

const CONSTRUCTORS = [
  { pos: 1, name: "Mercedes", pts: 262, color: "#27F4D2" },
  { pos: 2, name: "Ferrari", pts: 190, color: "#E80020" },
  { pos: 3, name: "McLaren", pts: 141, color: "#FF8000" },
  { pos: 4, name: "Red Bull", pts: 89, color: "#3671C6" },
  { pos: 5, name: "Alpine", pts: 57, color: "#0093CC" },
  { pos: 6, name: "Racing Bulls", pts: 38, color: "#6692FF" },
  { pos: 7, name: "Haas", pts: 21, color: "#B6BABD" },
  { pos: 8, name: "Williams", pts: 11, color: "#64C4FF" },
  { pos: 9, name: "Audi", pts: 2, color: "#00E701" },
  { pos: 10, name: "Aston Martin", pts: 1, color: "#229971" },
  { pos: 11, name: "Cadillac", pts: 0, color: "#C8A45C" },
];

const CIRCUITS = [
  {
    name: "Silverstone", flag: "🇬🇧", country: "Great Britain",
    length: "5.891 km", laps: 52, corners: 18, drs: 2, lap: "1:27.097",
    blurb: "The original. Silverstone hosted the very first round of the F1 World Championship in 1950, on a former WWII airfield.",
    facts: [
      "Maggotts–Becketts–Chapel is one of the fastest corner sequences in the world, taken near 290 km/h.",
      "The high-speed flow punishes any car weak in fast corners — aero efficiency is everything here.",
      "Crowds regularly top 480,000 across the weekend, among the largest of any race.",
    ],
  },
  {
    name: "Spa-Francorchamps", flag: "🇧🇪", country: "Belgium",
    length: "7.004 km", laps: 44, corners: 19, drs: 2, lap: "1:41.252",
    blurb: "The longest lap on the calendar, carved through the Ardennes forest. A driver's favourite for a reason.",
    facts: [
      "Eau Rouge–Raidillon is a flat-out uphill left-right-left that compresses cars at ~5G.",
      "Spa makes its own weather — one end of the track can be soaked while the other stays dry.",
      "Its elevation change of over 100 metres is the largest of any circuit in F1.",
    ],
  },
  {
    name: "Monza", flag: "🇮🇹", country: "Italy",
    length: "5.793 km", laps: 53, corners: 11, drs: 2, lap: "1:21.046",
    blurb: "The Temple of Speed. Long straights and minimal downforce make Monza the fastest track of the year.",
    facts: [
      "Cars run their skinniest wings of the season, hitting over 360 km/h on the main straight.",
      "Average lap speeds exceed 250 km/h — the highest of any circuit on the calendar.",
      "The passionate Tifosi turn the grandstands into a sea of Ferrari red every September.",
    ],
  },
];

const NEWS = [
  { tag: "UPGRADES", time: "13h", title: "Red Bull's new floor shows 'hit-and-miss' behaviour in first Austria run", src: "Paddock report" },
  { tag: "RUMOUR", time: "1d", title: "Silly season heats up as two midfield seats tipped to change for 2027", src: "Transfer talk" },
  { tag: "TECH", time: "2d", title: "Ferrari's Barcelona upgrade package credited for Hamilton's breakthrough win", src: "Tech analysis" },
  { tag: "TITLE", time: "2d", title: "Antonelli's lead cut to 41 points after costly electrical DNF in Spain", src: "Championship" },
];

// Each team's latest dev direction — curated, no clean API exists for this.
const UPGRADES = [
  { team: "Mercedes", color: "#27F4D2", part: "Front wing", note: "Revised flap geometry for more front-end bite in slow corners." },
  { team: "Ferrari", color: "#E80020", part: "Floor + diffuser", note: "Barcelona package unlocked the pace behind Hamilton's win." },
  { team: "Red Bull", color: "#3671C6", part: "Sidepod inlets", note: "New cooling layout still inconsistent across corner types." },
  { team: "McLaren", color: "#FF8000", part: "Rear wing", note: "Lower-drag spec readied for the high-speed run at Silverstone." },
];

const TRIVIA = [
  { q: "Which circuit hosts the longest lap on the F1 calendar?", a: ["Monza", "Spa-Francorchamps", "Silverstone", "Suzuka"], correct: 1 },
  { q: "Who won the very first F1 World Championship race in 1950?", a: ["Juan Manuel Fangio", "Giuseppe Farina", "Alberto Ascari", "Stirling Moss"], correct: 1 },
  { q: "What's the maximum number of points a driver can score on a Sprint weekend?", a: ["25", "26", "33", "34"], correct: 2 },
  { q: "Which corner sequence at Silverstone is taken near 290 km/h?", a: ["Eau Rouge", "Maggotts-Becketts", "130R", "Parabolica"], correct: 1 },
  { q: "How many points does a race win award under the current system?", a: ["10", "18", "25", "26"], correct: 2 },
];

/* ----------------------------- styles ---------------------------- */
const C = {
  bg: "#0A0E12", panel: "#11161C", panel2: "#151B23", line: "#1E262F",
  text: "#E8EDF2", dim: "#7A8794", red: "#E10600", teal: "#27F4D2",
};

const mono = "'JetBrains Mono', ui-monospace, 'SF Mono', Menlo, monospace";
const sans = "'Inter', system-ui, -apple-system, sans-serif";

/* --------------------------- countdown --------------------------- */
function useCountdown(target) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const diff = Math.max(0, new Date(target).getTime() - now);
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  return { d, h, m, s, live: diff === 0 };
}

function Countdown() {
  const next = SCHEDULE[0];
  const t = useCountdown(next.start);
  const cells = [
    { v: t.d, l: "DAYS" }, { v: t.h, l: "HRS" },
    { v: t.m, l: "MIN" }, { v: t.s, l: "SEC" },
  ];
  return (
    <div style={{
      background: `linear-gradient(135deg, ${C.panel} 0%, #0D1217 100%)`,
      border: `1px solid ${C.line}`, borderRadius: 16, padding: "28px 24px",
      position: "relative", overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, height: 3,
        background: `linear-gradient(90deg, ${C.red}, ${C.teal})`,
      }} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: 8 }}>
        <span style={{ fontFamily: mono, fontSize: 11, letterSpacing: 2, color: C.dim }}>
          NEXT RACE · ROUND {next.rnd}
        </span>
        {next.sprint && <span style={{
          fontFamily: mono, fontSize: 10, letterSpacing: 1, color: C.red,
          border: `1px solid ${C.red}`, borderRadius: 4, padding: "2px 6px",
        }}>SPRINT</span>}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "10px 0 22px" }}>
        <span style={{ fontSize: 34 }}>{next.flag}</span>
        <div>
          <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 26, lineHeight: 1.05 }}>{next.name}</div>
          <div style={{ fontFamily: mono, fontSize: 12, color: C.dim, marginTop: 2 }}>{next.circuit}</div>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10 }}>
        {cells.map((c, i) => (
          <div key={i} style={{
            background: C.bg, border: `1px solid ${C.line}`, borderRadius: 10,
            padding: "14px 4px", textAlign: "center",
          }}>
            <div style={{
              fontFamily: mono, fontSize: 34, fontWeight: 700, lineHeight: 1,
              color: i === 3 ? C.teal : C.text, fontVariantNumeric: "tabular-nums",
            }}>{String(c.v).padStart(2, "0")}</div>
            <div style={{ fontFamily: mono, fontSize: 9, letterSpacing: 2, color: C.dim, marginTop: 6 }}>{c.l}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------ tabs ----------------------------- */
const TABS = ["Race", "Standings", "Circuits", "News", "Trivia"];

function StandingRow({ row, max, index, isTeam }) {
  return (
    <div
      style={{
        display: "flex", alignItems: "center", gap: 12, padding: "12px 14px",
        background: C.panel, border: `1px solid ${C.line}`, borderRadius: 10, marginBottom: 8,
        animation: `slideIn .42s cubic-bezier(.2,.7,.3,1) both`,
        animationDelay: `${index * 55}ms`,
      }}
    >
      <span style={{
        fontFamily: mono, fontSize: 14, fontWeight: 700,
        color: row.pos <= 3 ? row.color : C.dim, width: 22, textAlign: "center",
      }}>{row.pos}</span>
      <span style={{ width: 4, height: 32, borderRadius: 2, background: row.color, flexShrink: 0 }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 15, display: "flex", alignItems: "center", gap: 7 }}>
          {row.flag && <span style={{ fontSize: 15 }}>{row.flag}</span>}
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{row.name}</span>
          {row.code && <span style={{ color: C.dim, fontFamily: mono, fontSize: 11 }}>{row.code}</span>}
        </div>
        {row.team && <div style={{ fontFamily: mono, fontSize: 11, color: C.dim, marginTop: 1 }}>{row.team}</div>}
        <div style={{ height: 3, background: C.line, borderRadius: 2, marginTop: 6, overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${max ? (row.pts / max) * 100 : 0}%`, background: row.color, borderRadius: 2, transition: "width .5s" }} />
        </div>
      </div>
      <div style={{ textAlign: "right", minWidth: 34 }}>
        <span style={{ fontFamily: mono, fontSize: 20, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{row.pts}</span>
        <span style={{ fontFamily: mono, fontSize: 10, color: C.dim, display: "block" }}>PTS</span>
      </div>
    </div>
  );
}

function Segmented({ options, value, onChange }) {
  return (
    <div style={{ display: "flex", gap: 8 }}>
      {options.map((o) => (
        <button key={o.id} onClick={() => onChange(o.id)} style={{
          flex: 1, padding: "9px 0", borderRadius: 8, cursor: "pointer",
          fontFamily: mono, fontSize: 11, letterSpacing: 1.2, textTransform: "uppercase",
          border: `1px solid ${value === o.id ? C.text : C.line}`,
          background: value === o.id ? C.text : "transparent",
          color: value === o.id ? C.bg : C.dim, fontWeight: 600,
        }}>{o.label}</button>
      ))}
    </div>
  );
}

function Standings() {
  const [view, setView] = useState("drivers");
  const [seg, setSeg] = useState("top");

  const isTeam = view === "teams";
  const full = isTeam ? CONSTRUCTORS : DRIVERS;
  const max = full[0].pts;

  // Drivers split into two halves; teams (11) shown in one list.
  const rows = isTeam ? full : seg === "top" ? full.slice(0, 10) : full.slice(10);
  // key forces remount so the stagger animation replays on every switch
  const animKey = `${view}-${isTeam ? "all" : seg}`;

  return (
    <div>
      <style>{`@keyframes slideIn {from{opacity:0;transform:translateX(-14px)} to{opacity:1;transform:translateX(0)}}`}</style>

      <Segmented
        options={[{ id: "drivers", label: "Drivers" }, { id: "teams", label: "Teams" }]}
        value={view}
        onChange={(v) => { setView(v); setSeg("top"); }}
      />

      {!isTeam && (
        <div style={{ marginTop: 10 }}>
          <Segmented
            options={[{ id: "top", label: "P1–10" }, { id: "bottom", label: "P11–22" }]}
            value={seg}
            onChange={setSeg}
          />
        </div>
      )}

      <div style={{ fontFamily: mono, fontSize: 10, color: C.dim, letterSpacing: 1, margin: "16px 2px 12px" }}>
        AFTER ROUND 7 · CATALUNYA GP
      </div>

      <div key={animKey}>
        {rows.map((row, i) => (
          <StandingRow key={row.pos} row={row} max={max} index={i} isTeam={isTeam} />
        ))}
      </div>
    </div>
  );
}


function Circuits() {
  const [open, setOpen] = useState(0);
  return (
    <div>
      {CIRCUITS.map((c, i) => (
        <div key={c.name} style={{
          background: C.panel, border: `1px solid ${open === i ? C.line : "transparent"}`,
          borderLeft: `3px solid ${open === i ? C.red : C.line}`,
          borderRadius: 10, marginBottom: 10, overflow: "hidden",
        }}>
          <button onClick={() => setOpen(open === i ? -1 : i)} style={{
            width: "100%", display: "flex", alignItems: "center", gap: 12,
            padding: "16px 16px", background: "none", border: "none", cursor: "pointer", color: C.text,
          }}>
            <span style={{ fontSize: 26 }}>{c.flag}</span>
            <div style={{ flex: 1, textAlign: "left" }}>
              <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 16 }}>{c.name}</div>
              <div style={{ fontFamily: mono, fontSize: 11, color: C.dim }}>{c.country} · {c.length}</div>
            </div>
            <span style={{ fontFamily: mono, color: C.dim, transform: open === i ? "rotate(90deg)" : "none", transition: "transform .2s" }}>›</span>
          </button>
          {open === i && (
            <div style={{ padding: "0 16px 18px" }}>
              <p style={{ fontFamily: sans, fontSize: 14, color: "#C3CCD4", lineHeight: 1.55, margin: "0 0 14px" }}>{c.blurb}</p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8, marginBottom: 14 }}>
                {[["LAPS", c.laps], ["CORNERS", c.corners], ["DRS", c.drs], ["LAP REC", c.lap]].map(([l, v]) => (
                  <div key={l} style={{ background: C.bg, borderRadius: 8, padding: "10px 4px", textAlign: "center" }}>
                    <div style={{ fontFamily: mono, fontSize: 13, fontWeight: 700, color: C.teal }}>{v}</div>
                    <div style={{ fontFamily: mono, fontSize: 8, letterSpacing: 1, color: C.dim, marginTop: 4 }}>{l}</div>
                  </div>
                ))}
              </div>
              {c.facts.map((f, k) => (
                <div key={k} style={{ display: "flex", gap: 10, marginBottom: 9 }}>
                  <span style={{ fontFamily: mono, fontSize: 11, color: C.red, fontWeight: 700, flexShrink: 0 }}>{String(k + 1).padStart(2, "0")}</span>
                  <span style={{ fontFamily: sans, fontSize: 13, color: "#B7C0C9", lineHeight: 1.5 }}>{f}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function News() {
  return (
    <div>
      <div style={{ marginBottom: 18 }}>
        <SectionLabel>TEAM UPGRADE TRACKER</SectionLabel>
        <div style={{ display: "grid", gap: 8 }}>
          {UPGRADES.map((u) => (
            <div key={u.team} style={{
              display: "flex", alignItems: "center", gap: 12, padding: "12px 14px",
              background: C.panel, border: `1px solid ${C.line}`, borderRadius: 10,
            }}>
              <span style={{ width: 4, height: 34, borderRadius: 2, background: u.color, flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                  <span style={{ fontFamily: sans, fontWeight: 700, fontSize: 14 }}>{u.team}</span>
                  <span style={{ fontFamily: mono, fontSize: 10, color: u.color, letterSpacing: 1 }}>{u.part}</span>
                </div>
                <div style={{ fontFamily: sans, fontSize: 12.5, color: C.dim, marginTop: 3, lineHeight: 1.4 }}>{u.note}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <SectionLabel>PADDOCK & GOSSIP</SectionLabel>
      {NEWS.map((n, i) => (
        <div key={i} style={{
          padding: "14px 16px", background: C.panel, border: `1px solid ${C.line}`,
          borderRadius: 10, marginBottom: 8,
        }}>
          <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 7 }}>
            <span style={{
              fontFamily: mono, fontSize: 9, letterSpacing: 1, color: C.red,
              border: `1px solid ${C.red}`, borderRadius: 4, padding: "2px 6px",
            }}>{n.tag}</span>
            <span style={{ fontFamily: mono, fontSize: 10, color: C.dim }}>{n.time} ago · {n.src}</span>
          </div>
          <div style={{ fontFamily: sans, fontSize: 15, fontWeight: 600, lineHeight: 1.4 }}>{n.title}</div>
        </div>
      ))}
      <p style={{ fontFamily: mono, fontSize: 10, color: C.dim, textAlign: "center", marginTop: 14, lineHeight: 1.6 }}>
        In production this feed comes from licensed news partners + RSS,<br />with a community discussion thread under each story.
      </p>
    </div>
  );
}

function Trivia() {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const q = TRIVIA[i];

  const pick = (idx) => {
    if (picked !== null) return;
    setPicked(idx);
    if (idx === q.correct) setScore((s) => s + 1);
  };
  const next = () => {
    if (i + 1 >= TRIVIA.length) { setDone(true); return; }
    setI(i + 1); setPicked(null);
  };
  const reset = () => { setI(0); setPicked(null); setScore(0); setDone(false); };

  if (done) return (
    <div style={{ textAlign: "center", padding: "40px 20px", background: C.panel, border: `1px solid ${C.line}`, borderRadius: 14 }}>
      <div style={{ fontFamily: mono, fontSize: 11, letterSpacing: 2, color: C.dim }}>CHEQUERED FLAG</div>
      <div style={{ fontFamily: mono, fontSize: 56, fontWeight: 700, color: C.teal, margin: "10px 0" }}>{score}/{TRIVIA.length}</div>
      <div style={{ fontFamily: sans, color: C.dim, marginBottom: 22 }}>
        {score === TRIVIA.length ? "Pole position. Flawless." : score >= 3 ? "Points finish. Solid." : "Back to the simulator."}
      </div>
      <button onClick={reset} style={btn(C)}>Race again</button>
    </div>
  );

  const optColor = (idx) => {
    if (picked === null) return C.line;
    if (idx === q.correct) return C.teal;
    if (idx === picked) return C.red;
    return C.line;
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14, fontFamily: mono, fontSize: 11, color: C.dim }}>
        <span>Q{i + 1} / {TRIVIA.length}</span>
        <span>SCORE <span style={{ color: C.teal }}>{score}</span></span>
      </div>
      <div style={{ height: 3, background: C.line, borderRadius: 2, marginBottom: 22, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${((i) / TRIVIA.length) * 100}%`, background: C.red, transition: "width .3s" }} />
      </div>
      <div style={{ fontFamily: sans, fontSize: 19, fontWeight: 700, lineHeight: 1.35, marginBottom: 20 }}>{q.q}</div>
      <div style={{ display: "grid", gap: 9 }}>
        {q.a.map((opt, idx) => (
          <button key={idx} onClick={() => pick(idx)} disabled={picked !== null} style={{
            textAlign: "left", padding: "14px 16px", borderRadius: 10,
            border: `1px solid ${optColor(idx)}`,
            background: picked !== null && idx === q.correct ? "rgba(39,244,210,.08)" : C.panel,
            color: C.text, fontFamily: sans, fontSize: 14.5, cursor: picked === null ? "pointer" : "default",
            display: "flex", justifyContent: "space-between", alignItems: "center",
          }}>
            {opt}
            {picked !== null && idx === q.correct && <span style={{ color: C.teal }}>✓</span>}
            {picked === idx && idx !== q.correct && <span style={{ color: C.red }}>✕</span>}
          </button>
        ))}
      </div>
      {picked !== null && (
        <button onClick={next} style={{ ...btn(C), width: "100%", marginTop: 18 }}>
          {i + 1 >= TRIVIA.length ? "See result" : "Next question"}
        </button>
      )}
    </div>
  );
}

function RaceHub() {
  return (
    <div>
      <Countdown />
      <div style={{ marginTop: 22 }}>
        <SectionLabel>UPCOMING ROUNDS</SectionLabel>
        {SCHEDULE.slice(1).map((r) => (
          <div key={r.rnd} style={{
            display: "flex", alignItems: "center", gap: 12, padding: "13px 14px",
            background: C.panel, border: `1px solid ${C.line}`, borderRadius: 10, marginBottom: 8,
          }}>
            <span style={{ fontFamily: mono, fontSize: 11, color: C.dim, width: 22 }}>R{r.rnd}</span>
            <span style={{ fontSize: 22 }}>{r.flag}</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 14 }}>{r.name}</div>
              <div style={{ fontFamily: mono, fontSize: 11, color: C.dim }}>{r.circuit}</div>
            </div>
            <div style={{ fontFamily: mono, fontSize: 11, color: C.dim, textAlign: "right" }}>
              {new Date(r.start).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}
              {r.sprint && <span style={{ color: C.red, display: "block", fontSize: 9 }}>SPRINT</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* --------------------------- primitives -------------------------- */
function SectionLabel({ children }) {
  return <div style={{ fontFamily: mono, fontSize: 10, letterSpacing: 2, color: C.dim, marginBottom: 12 }}>{children}</div>;
}
const btn = (C) => ({
  padding: "12px 28px", borderRadius: 10, border: "none", cursor: "pointer",
  fontFamily: mono, fontSize: 12, letterSpacing: 1.5, fontWeight: 600,
  background: C.red, color: "#fff", textTransform: "uppercase",
});

/* ------------------------------ app ------------------------------ */
export default function App() {
  const [tab, setTab] = useState("Race");
  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: C.text, fontFamily: sans }}>
      <div style={{ maxWidth: 440, margin: "0 auto", padding: "0 0 90px" }}>
        {/* header */}
        <header style={{
          position: "sticky", top: 0, zIndex: 10, background: `${C.bg}F2`,
          backdropFilter: "blur(10px)", borderBottom: `1px solid ${C.line}`,
          padding: "16px 20px", display: "flex", alignItems: "center", gap: 10,
        }}>
          <div style={{ width: 8, height: 22, background: C.red, borderRadius: 1, transform: "skewX(-12deg)" }} />
          <div style={{ width: 8, height: 22, background: C.teal, borderRadius: 1, transform: "skewX(-12deg)", marginLeft: -4 }} />
          <span style={{ fontFamily: mono, fontWeight: 700, fontSize: 18, letterSpacing: 4, marginLeft: 6 }}>DELTA</span>
          <span style={{ fontFamily: mono, fontSize: 9, color: C.dim, letterSpacing: 1, marginLeft: "auto" }}>2026 SEASON</span>
        </header>

        <main style={{ padding: "22px 20px" }}>
          {tab === "Race" && <RaceHub />}
          {tab === "Standings" && <Standings />}
          {tab === "Circuits" && <Circuits />}
          {tab === "News" && <News />}
          {tab === "Trivia" && <Trivia />}
        </main>
      </div>

      {/* bottom nav */}
      <nav style={{
        position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 20,
        background: `${C.panel}F5`, backdropFilter: "blur(12px)", borderTop: `1px solid ${C.line}`,
      }}>
        <div style={{ maxWidth: 440, margin: "0 auto", display: "flex" }}>
          {TABS.map((t) => (
            <button key={t} onClick={() => setTab(t)} style={{
              flex: 1, padding: "12px 2px 14px", background: "none", border: "none", cursor: "pointer",
              borderTop: `2px solid ${tab === t ? C.red : "transparent"}`,
              color: tab === t ? C.text : C.dim, fontFamily: mono, fontSize: 10,
              letterSpacing: 1, textTransform: "uppercase", fontWeight: tab === t ? 700 : 400,
            }}>{t}</button>
          ))}
        </div>
      </nav>
    </div>
  );
}
