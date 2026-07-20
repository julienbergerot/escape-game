import Link from "next/link";

const LINKS = [
  {
    href: "/board",
    label: "Vue générale",
    desc: "À projeter — intro, QR code, suivi des équipes",
  },
  {
    href: "/welcome",
    label: "Rejoindre",
    desc: "Page joueur — saisie du code trouvé",
  },
  {
    href: "/admin",
    label: "Organisateur",
    desc: "Lancer la partie, suivre les connexions",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 py-16">
      <p className="eg-kicker">Dossier n° 0 — accès</p>
      <h1
        className="eg-title flicker"
        style={{ fontSize: "clamp(2.5rem, 8vw, 5rem)", margin: "0.6rem 0 2rem" }}
      >
        Disparition
      </h1>

      <div
        className="w-full grid gap-4"
        style={{ maxWidth: 720, gridTemplateColumns: "1fr" }}
      >
        {LINKS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="panel"
            style={{
              padding: "1.25rem 1.5rem",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "1rem",
              textDecoration: "none",
              color: "var(--ink)",
            }}
          >
            <div>
              <div className="eg-display" style={{ fontSize: "1.25rem" }}>
                {l.label}
              </div>
              <div style={{ color: "var(--ink-dim)", fontSize: "0.85rem" }}>
                {l.desc}
              </div>
            </div>
            <span style={{ color: "var(--blood)", fontSize: "1.5rem" }}>→</span>
          </Link>
        ))}
      </div>

      <p
        style={{
          color: "var(--ink-faint)",
          fontSize: "0.75rem",
          marginTop: "2.5rem",
        }}
      >
        Écran d&apos;aiguillage (dev). Les joueurs arriveront directement sur
        /welcome via le QR code.
      </p>
    </main>
  );
}
