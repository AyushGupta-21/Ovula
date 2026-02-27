export default function Modal({ onClose, children, maxHeight = '88vh', noPad = false }) {
  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(26,10,16,0.6)',
        zIndex: 200, display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: '#fff', borderRadius: '28px 28px 0 0',
          width: '100%', maxWidth: 430,
          padding: noPad ? 0 : '28px 24px 40px',
          maxHeight, overflowY: 'auto',
        }}
      >
        {children}
      </div>
    </div>
  );
}
