import { useNavigate, useLocation } from 'react-router-dom';

const C = { primary: '#E8245E' };

const NAV_ITEMS = [
  { path: '/',        icon: '🏠', label: 'Home'    },
  { path: '/cycle',   icon: '📅', label: 'Cycle'   },
  { path: '/shop',    icon: '🧪', label: 'Shop'    },
  { path: '/explore', icon: '📖', label: 'Learn'   },
  { path: '/profile', icon: '👤', label: 'Profile' },
];

export default function BottomNav() {
  const navigate  = useNavigate();
  const { pathname } = useLocation();

  return (
    <nav style={{
      position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)',
      width: '100%', maxWidth: 430, background: '#fff',
      borderTop: '1px solid #FFD6E5', display: 'flex', zIndex: 100,
      paddingBottom: 'env(safe-area-inset-bottom, 8px)',
    }}>
      {NAV_ITEMS.map((item) => {
        const active = pathname === item.path;
        return (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            style={{
              flex: 1, padding: '10px 4px 6px', border: 'none',
              background: 'transparent', cursor: 'pointer',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
            }}
          >
            <span style={{ fontSize: 20, lineHeight: 1 }}>{item.icon}</span>
            <span style={{
              fontSize: 10, fontWeight: active ? 700 : 400,
              color: active ? C.primary : '#8B5A6B',
              fontFamily: "'DM Sans', sans-serif",
            }}>
              {item.label}
            </span>
            {active && (
              <span style={{ width: 4, height: 4, borderRadius: '50%', background: C.primary }} />
            )}
          </button>
        );
      })}
    </nav>
  );
}
