import Link from "next/link";

// Fallback for paths outside any locale (rare: the proxy redirects most of them).
export default function RootNotFound() {
  return (
    <html lang="en">
      <body style={{ background: "#F2F8F4", color: "#0A120E", fontFamily: "system-ui, sans-serif", display: "grid", placeItems: "center", minHeight: "100vh", margin: 0 }}>
        <main style={{ textAlign: "center", padding: 24 }}>
          <p style={{ color: "#006B36", letterSpacing: "0.14em", fontSize: 12, textTransform: "uppercase" }}>Error 404</p>
          <h1 style={{ fontSize: 32, margin: "12px 0" }}>This string is out of tune</h1>
          <Link href="/en" style={{ color: "#006B36", fontWeight: 700 }}>Back to home</Link>
        </main>
      </body>
    </html>
  );
}
