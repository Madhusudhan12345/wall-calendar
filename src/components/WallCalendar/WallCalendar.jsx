import { useState, useEffect, useCallback, useRef } from "react";
import styles from "./WallCalendar.module.css";

// ─── Constants ────────────────────────────────────────────────────────────────

const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];
const DAYS_SHORT = ["Su","Mo","Tu","We","Th","Fr","Sa"];

const THEMES = [
  { name: "terracotta", accent: "#D85A30", accentLight: "#FAECE7", range: "#FAC775", rangeLight: "#FAEEDA", hero: "🌄" },
  { name: "forest",     accent: "#0F6E56", accentLight: "#E1F5EE", range: "#9FE1CB", rangeLight: "#E1F5EE", hero: "🌲" },
  { name: "ocean",      accent: "#185FA5", accentLight: "#E6F1FB", range: "#85B7EB", rangeLight: "#E6F1FB", hero: "🌊" },
  { name: "berry",      accent: "#993556", accentLight: "#FBEAF0", range: "#ED93B1", rangeLight: "#FBEAF0", hero: "🍇" },
  { name: "slate",      accent: "#5F5E5A", accentLight: "#F1EFE8", range: "#B4B2A9", rangeLight: "#F1EFE8", hero: "⛰️" },
];

const MONTH_EMOJIS = ["🌨️","❄️","🌸","🌼","☀️","🌊","🏖️","🌻","🍂","🎃","❄️","🎄"];

// Add your own country's holidays here
const HOLIDAYS = {
  "2026-01-26": "Republic Day",
  "2026-03-03": "Holi",
  "2026-04-03": "Good Friday",
  "2026-08-15": "Independence Day",
  "2026-10-02": "Gandhi Jayanti",
  "2026-10-20": "Diwali",
  "2026-12-25": "Christmas Day",
  "2025-01-26": "Republic Day",
  "2025-03-14": "Holi",
  "2025-08-15": "Independence Day",
  "2025-10-02": "Gandhi Jayanti",
  "2025-12-25": "Christmas Day",
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmtDate(y, m, d) {
  return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function getDatesInRange(start, end) {
  if (!start) return [];
  const s = new Date(start), e = new Date(end || start);
  const [lo, hi] = s <= e ? [s, e] : [e, s];
  const dates = [];
  const cur = new Date(lo);
  while (cur <= hi) {
    dates.push(cur.toISOString().slice(0, 10));
    cur.setDate(cur.getDate() + 1);
  }
  return dates;
}

function storageGet(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}

function storageSet(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function RingHoles() {
  return (
    <div className={styles.ringHoles}>
      {Array.from({ length: 9 }).map((_, i) => (
        <div key={i} className={styles.ringHole} />
      ))}
    </div>
  );
}

function HeroPanel({ theme, month, year, heroSrc, onUpload }) {
  const fileRef = useRef(null);
  return (
    <div className={styles.hero} onClick={() => fileRef.current?.click()}>
      {heroSrc
        ? <img src={heroSrc} alt="hero" className={styles.heroImg} />
        : (
          <div className={styles.heroPlaceholder}>
            <span className={styles.heroEmoji}>{theme.hero || MONTH_EMOJIS[month]}</span>
            <span className={styles.heroHint}>Click to upload image</span>
          </div>
        )
      }
      <div className={styles.heroOverlay}>
        <div className={styles.heroMonth}>{MONTHS[month]}</div>
        <div className={styles.heroYear}>{year}</div>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className={styles.hidden}
        onChange={onUpload}
      />
    </div>
  );
}

function ThemeStrip({ themeIdx, onSelect }) {
  return (
    <div className={styles.themeStrip}>
      <span className={styles.themeLabel}>Theme</span>
      {THEMES.map((t, i) => (
        <button
          key={t.name}
          className={`${styles.themeDot} ${i === themeIdx ? styles.themeDotActive : ""}`}
          style={{ background: t.accent }}
          onClick={() => onSelect(i)}
          title={t.name}
          aria-label={`Select ${t.name} theme`}
        />
      ))}
    </div>
  );
}

function CalendarGrid({ year, month, startDate, endDate, hoverDate, selecting, notes, onMouseDown, onMouseEnter, onMouseUp }) {
  const today = new Date();
  const todayStr = fmtDate(today.getFullYear(), today.getMonth(), today.getDate());
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();

  // Resolve effective range (including hover preview)
  let effStart = startDate, effEnd = endDate;
  if (selecting && startDate && hoverDate && !endDate) {
    [effStart, effEnd] = [startDate, hoverDate].sort();
  }

  const cells = [];

  // Empty leading cells
  for (let i = 0; i < firstDay; i++) {
    cells.push(<div key={`e${i}`} className={styles.dayEmpty} />);
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const ds = fmtDate(year, month, d);
    const isToday = ds === todayStr;
    const isHoliday = !!HOLIDAYS[ds];
    const hasNote = !!notes[ds];
    const isStart = effStart && ds === effStart;
    const isEnd = effEnd && ds === effEnd;
    const inRange = effStart && effEnd && ds > effStart && ds < effEnd;

    const cls = [
      styles.dayCell,
      isToday ? styles.today : "",
      isHoliday ? styles.holiday : "",
      hasNote ? styles.hasNote : "",
      isStart ? styles.rangeStart : "",
      isEnd ? styles.rangeEnd : "",
      inRange ? styles.inRange : "",
      isStart && isEnd ? styles.rangeSingle : "",
    ].filter(Boolean).join(" ");

    cells.push(
      <div
        key={ds}
        className={cls}
        data-date={ds}
        title={isHoliday ? HOLIDAYS[ds] : undefined}
        onMouseDown={(e) => { e.preventDefault(); onMouseDown(ds); }}
        onMouseEnter={() => onMouseEnter(ds)}
        onMouseUp={() => onMouseUp(ds)}
      >
        {d}
      </div>
    );
  }

  return (
    <div className={styles.calGrid}>
      <div className={styles.dayHeaders}>
        {DAYS_SHORT.map((d, i) => (
          <div key={d} className={`${styles.dayHeader} ${i === 0 || i === 6 ? styles.weekend : ""}`}>{d}</div>
        ))}
      </div>
      <div className={styles.daysGrid}>{cells}</div>
    </div>
  );
}

function NotesPanel({ activeTab, onTabChange, startDate, endDate, monthKey, notes, monthNotes, onSaveRange, onSaveMonth, onDeleteNote }) {
  const [rangeDraft, setRangeDraft] = useState("");
  const [monthDraft, setMonthDraft] = useState(monthNotes[monthKey] || "");

  // Sync month draft when month changes
  useEffect(() => {
    setMonthDraft(monthNotes[monthKey] || "");
  }, [monthKey, monthNotes]);

  // Sync range draft when selection changes
  useEffect(() => {
    if (!startDate) { setRangeDraft(""); return; }
    const dates = getDatesInRange(startDate, endDate);
    const found = dates.map(d => notes[d]).find(Boolean) || "";
    setRangeDraft(found);
  }, [startDate, endDate, notes]);

  const rangeLabel = () => {
    if (!startDate) return null;
    const e = endDate || startDate;
    return startDate === e
      ? startDate.slice(5).replace("-", "/")
      : `${startDate.slice(5).replace("-","/")} → ${e.slice(5).replace("-","/")}`;
  };

  const allNotes = Object.entries(notes).sort(([a],[b]) => a > b ? 1 : -1);

  return (
    <div className={styles.notesPanel}>
      <div className={styles.notesHeader}>
        <span className={styles.notesTitle}>Notes</span>
        {startDate && <span className={styles.rangeBadge}>{rangeLabel()}</span>}
      </div>

      <div className={styles.notesTabs}>
        {[["month","Monthly"],["range","Date note"],["all","All notes"]].map(([id, label]) => (
          <button
            key={id}
            className={`${styles.notesTab} ${activeTab === id ? styles.notesTabActive : ""}`}
            onClick={() => onTabChange(id)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className={styles.notesBody}>
        {activeTab === "month" && (
          <div>
            <p className={styles.notesMeta}>Monthly memo</p>
            <textarea
              className={styles.textarea}
              placeholder="Add notes for the month..."
              rows={5}
              value={monthDraft}
              onChange={e => setMonthDraft(e.target.value)}
            />
            <div className={styles.noteActions}>
              <button className={styles.saveBtn} onClick={() => onSaveMonth(monthKey, monthDraft)}>Save</button>
              <button className={styles.clearBtn} onClick={() => { setMonthDraft(""); onSaveMonth(monthKey, ""); }}>Clear</button>
            </div>
          </div>
        )}

        {activeTab === "range" && (
          !startDate
            ? <p className={styles.emptyState}>Select a date or range on the calendar to add a note.</p>
            : (
              <div>
                <p className={styles.notesMeta}>Note for {rangeLabel()}</p>
                <textarea
                  className={styles.textarea}
                  placeholder="Add a note for this date..."
                  rows={4}
                  value={rangeDraft}
                  onChange={e => setRangeDraft(e.target.value)}
                />
                <div className={styles.noteActions}>
                  <button className={styles.saveBtn} onClick={() => onSaveRange(startDate, endDate, rangeDraft)}>Save</button>
                  <button className={styles.clearBtn} onClick={() => setRangeDraft("")}>Clear</button>
                </div>
              </div>
            )
        )}

        {activeTab === "all" && (
          allNotes.length === 0
            ? <p className={styles.emptyState}>No saved notes yet.</p>
            : allNotes.map(([date, text]) => (
              <div key={date} className={styles.noteItem}>
                <div className={styles.noteDate}>{date}</div>
                <div className={styles.noteText}>{text}</div>
                <button className={styles.noteDelete} onClick={() => onDeleteNote(date)} aria-label="Delete note">✕</button>
              </div>
            ))
        )}
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function WallCalendar() {
  const today = new Date();

  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [themeIdx, setThemeIdx] = useState(0);
  const [heroSrc, setHeroSrc] = useState(null);
  const [animKey, setAnimKey] = useState(0);

  // Selection state
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [selecting, setSelecting] = useState(false);
  const [hoverDate, setHoverDate] = useState(null);

  // Notes
  const [notes, setNotes] = useState(() => storageGet("wcal_notes", {}));
  const [monthNotes, setMonthNotes] = useState(() => storageGet("wcal_month_notes", {}));
  const [activeTab, setActiveTab] = useState("month");

  const monthKey = `${year}-${month}`;
  const theme = THEMES[themeIdx];

  // Persist notes
  useEffect(() => { storageSet("wcal_notes", notes); }, [notes]);
  useEffect(() => { storageSet("wcal_month_notes", monthNotes); }, [monthNotes]);

  // Global mouseup to cancel drag
  useEffect(() => {
    const handler = () => setSelecting(false);
    window.addEventListener("mouseup", handler);
    return () => window.removeEventListener("mouseup", handler);
  }, []);

  const navigate = useCallback((dir) => {
    setAnimKey(k => k + 1);
    setMonth(m => {
      const next = m + dir;
      if (next < 0) { setYear(y => y - 1); return 11; }
      if (next > 11) { setYear(y => y + 1); return 0; }
      return next;
    });
  }, []);

  const handleMouseDown = useCallback((ds) => {
    setSelecting(true);
    setStartDate(ds);
    setEndDate(null);
    setHoverDate(null);
    setActiveTab("range");
  }, []);

  const handleMouseEnter = useCallback((ds) => {
    if (selecting) setHoverDate(ds);
  }, [selecting]);

  const handleMouseUp = useCallback((ds) => {
    setSelecting(false);
    setHoverDate(null);
    if (startDate && ds !== startDate) {
      const [a, b] = [startDate, ds].sort();
      setStartDate(a);
      setEndDate(b);
    }
  }, [startDate]);

  const handleSaveRange = useCallback((start, end, text) => {
    const dates = getDatesInRange(start, end);
    setNotes(prev => {
      const next = { ...prev };
      dates.forEach(d => { text.trim() ? next[d] = text : delete next[d]; });
      return next;
    });
  }, []);

  const handleSaveMonth = useCallback((key, text) => {
    setMonthNotes(prev => {
      const next = { ...prev };
      text.trim() ? next[key] = text : delete next[key];
      return next;
    });
  }, []);

  const handleDeleteNote = useCallback((date) => {
    setNotes(prev => { const n = { ...prev }; delete n[date]; return n; });
  }, []);

  const handleUpload = useCallback((e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setHeroSrc(ev.target.result);
    reader.readAsDataURL(file);
  }, []);

  // Dynamic CSS custom properties for active theme
  const cssVars = {
    "--accent": theme.accent,
    "--accent-light": theme.accentLight,
    "--range": theme.range,
    "--range-light": theme.rangeLight,
  };

  const daysSelected = startDate
    ? getDatesInRange(startDate, endDate || startDate).length
    : 0;

  const holidaysThisMonth = Object.keys(HOLIDAYS).filter(k =>
    k.startsWith(`${year}-${String(month + 1).padStart(2, "0")}`)
  ).length;

  return (
    <div className={styles.root} style={cssVars}>
      <RingHoles />
      <div className={styles.wrapper} key={animKey}>
        {/* Top decorative bar */}
        <div className={styles.topBar}>
          <span /><span /><span />
        </div>

        <div className={styles.body}>
          {/* ── Left: Hero + Grid ── */}
          <div className={styles.left}>
            <HeroPanel
              theme={theme}
              month={month}
              year={year}
              heroSrc={heroSrc}
              onUpload={handleUpload}
            />

            <ThemeStrip themeIdx={themeIdx} onSelect={setThemeIdx} />

            <div className={styles.nav}>
              <button className={styles.navBtn} onClick={() => navigate(-1)} aria-label="Previous month">&#8249;</button>
              <span className={styles.navLabel}>{MONTHS[month]} {year}</span>
              <button className={styles.navBtn} onClick={() => navigate(1)} aria-label="Next month">&#8250;</button>
            </div>

            <CalendarGrid
              year={year}
              month={month}
              startDate={startDate}
              endDate={endDate}
              hoverDate={hoverDate}
              selecting={selecting}
              notes={notes}
              onMouseDown={handleMouseDown}
              onMouseEnter={handleMouseEnter}
              onMouseUp={handleMouseUp}
            />
          </div>

          {/* ── Right: Notes ── */}
          <NotesPanel
            activeTab={activeTab}
            onTabChange={setActiveTab}
            startDate={startDate}
            endDate={endDate}
            monthKey={monthKey}
            notes={notes}
            monthNotes={monthNotes}
            onSaveRange={handleSaveRange}
            onSaveMonth={handleSaveMonth}
            onDeleteNote={handleDeleteNote}
          />
        </div>

        {/* Footer */}
        <div className={styles.footer}>
          <div className={styles.legend}>
            <span className={`${styles.dot} ${styles.dotAccent}`} /> Today / selection
            <span className={`${styles.dot} ${styles.dotBlue}`} style={{ marginLeft: 10 }} /> Has note
            {holidaysThisMonth > 0 && (
              <span className={styles.holidayCount}>
                {holidaysThisMonth} holiday{holidaysThisMonth > 1 ? "s" : ""} this month
              </span>
            )}
          </div>
          <div className={styles.footerRight}>
            {daysSelected > 0
              ? `${daysSelected} day${daysSelected > 1 ? "s" : ""} selected`
              : "Click to select · drag for range"
            }
          </div>
        </div>
      </div>
    </div>
  );
}
