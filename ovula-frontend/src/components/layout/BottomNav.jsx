import { NavLink } from "react-router-dom";
import Icon from "@/components/ui/Icon.jsx";

const NAV_ITEMS = [
  { to: "/",            icon: "home",     label: "Home"      },
  { to: "/calendar",   icon: "calendar", label: "Calendar"  },
  { to: "/insights",   icon: "trending", label: "Insights"  },
  { to: "/diagnostics",icon: "flask",    label: "Tests"     },
  { to: "/profile",    icon: "user",     label: "Profile"   },
];

export default function BottomNav() {
  return (
    <nav style={{
      position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)",
      width: "100%", maxWidth: 520,
      background: "rgba(28, 17, 24, 0.93)",
      backdropFilter: "blur(20px)",
      borderTop: "1px solid rgba(232,160,160,0.08)",
      display: "flex", justifyContent: "space-around",
      padding: "8px 10px env(safe-area-inset-bottom, 16px)",
      zIndex: 50,
    }}>
      {NAV_ITEMS.map(({ to, icon, label }) => (
        <NavLink
          key={to}
          to={to}
          end={to === "/"}
          style={{ textDecoration: "none" }}
        >
          {({ isActive }) => (
            <div style={{
              display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
              padding: "6px 14px",
              borderRadius: 12,
              color: isActive ? "var(--rose)" : "var(--muted)",
              transition: "color 0.2s",
              cursor: "pointer",
            }}>
              <Icon
                name={icon}
                size={20}
                color={isActive ? "var(--mauve)" : "var(--muted)"}
              />
              <span style={{ fontSize: 10, fontWeight: 400 }}>{label}</span>
            </div>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
