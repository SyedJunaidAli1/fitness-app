export default function HomePage() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
      }}
    >
      <p style={{ color: "#A4AEA5" }}>
        Fitness App API is running. Try{" "}
        <code style={{ color: "#B7FF00" }}>GET /api/health</code>
      </p>
    </main>
  );
}
