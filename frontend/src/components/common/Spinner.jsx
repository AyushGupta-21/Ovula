const C = { primary: '#E8245E', bg: '#FFF5F8' };

export default function Spinner({ fullPage = true }) {
  const wrap = fullPage
    ? { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.bg }
    : { display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 0' };

  return (
    <div style={wrap}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
        <div style={{ fontSize: 32 }}>🌸</div>
        <div style={{ display: 'flex', gap: 6 }}>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{
                width: 8, height: 8, borderRadius: '50%', background: C.primary,
                animation: `bounce${i} 1.4s ease-in-out infinite`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
