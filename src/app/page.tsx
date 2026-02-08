import Link from "next/link";

type Skill = {
  id: string;
  name: string;
  total: string;
  hint: string;
};

const skills: Skill[] = [
  { id: "piano", name: "Piano", total: "Total: 7h", hint: "If you want: ~15 min/day (optional)" },
  { id: "spanish", name: "Spanish", total: "Total: 3h", hint: "If you want: ~15 min/day (optional)" },
  { id: "drawing", name: "Drawing", total: "Total: 1h 30m", hint: "If you want: ~15 min/day (optional)" },
];

export default function HomePage() {
  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <h1 style={styles.h1}>
          Build skills.
          <br />
          Not burnout.
        </h1>
        <p style={styles.sub}>No streaks. No guilt. Just honest progress.</p>
      </header>

      <section style={styles.list}>
        {skills.map((s) => (
          <div key={s.id} style={styles.card}>
            <div style={styles.cardLeft}>
              <div style={styles.skillName}>{s.name}</div>
              <div style={styles.total}>{s.total}</div>
              <div style={styles.hint}>{s.hint}</div>
            </div>

            <div style={styles.cardRight}>
              <Link href={`/skills/${s.id}/log`} style={styles.logBtn}>
                Log
              </Link>
            </div>
          </div>
        ))}
      </section>

      <div style={styles.addWrap}>
        <button style={styles.addBtn} type="button">
          +&nbsp; Add Skill
        </button>
      </div>
    </main>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    padding: "40px 20px 56px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    background: "#fff",
    color: "#111",
  },
  header: {
    width: "100%",
    maxWidth: 760,
    textAlign: "center",
    marginBottom: 32,
  },
  h1: {
    fontSize: 56,
    lineHeight: 1.05,
    letterSpacing: "-0.02em",
    margin: 0,
    fontWeight: 800,
  },
  sub: {
    marginTop: 12,
    fontSize: 16,
    color: "#444",
  },
  list: {
    width: "100%",
    maxWidth: 760,
    display: "flex",
    flexDirection: "column",
    gap: 14,
  },
  card: {
    border: "1px solid #E5E5E5",
    borderRadius: 12,
    padding: "22px 22px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    background: "#fff",
  },
  cardLeft: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
  },
  cardRight: {
    display: "flex",
    alignItems: "center",
  },
  skillName: {
    fontSize: 30,
    fontWeight: 800,
    marginBottom: 2,
  },
  total: {
    fontSize: 16,
    color: "#222",
  },
  hint: {
    fontSize: 13,
    color: "#666",
  },
  logBtn: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: 72,
    height: 40,
    borderRadius: 8,
    background: "#111",
    color: "#fff",
    textDecoration: "none",
    fontSize: 14,
    fontWeight: 600,
  },
  addWrap: {
    marginTop: 26,
  },
  addBtn: {
    border: "1px solid #D6D6D6",
    background: "#fff",
    borderRadius: 10,
    padding: "10px 18px",
    fontSize: 14,
    cursor: "pointer",
  },
};
