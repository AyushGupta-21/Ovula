import Modal from '../common/Modal';
import { C } from '../../utils/constants';

export function ArticleCard({ article, onRead, featured = false }) {
  if (featured) {
    return (
      <div
        onClick={() => onRead(article)}
        style={{ borderRadius: 20, overflow: 'hidden', marginBottom: 14, cursor: 'pointer',
          boxShadow: '0 4px 20px rgba(232,36,94,0.15)' }}>
        <div style={{ position: 'relative', height: 220 }}>
          <img
            src={article.img || article.imageUrl}
            alt={article.title}
            onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
          <div style={{ display: 'none', width: '100%', height: '100%',
            background: article.fallback || article.color + '44',
            alignItems: 'center', justifyContent: 'center', fontSize: 48 }}>🌸</div>
          <div style={{ position: 'absolute', inset: 0,
            background: 'linear-gradient(to top,rgba(26,10,16,0.9) 0%,rgba(26,10,16,0.3) 50%,transparent 100%)' }} />
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '16px 18px' }}>
            <div style={{ background: article.color + '22', color: article.color, borderRadius: 10,
              padding: '3px 10px', fontSize: 10, fontWeight: 700, display: 'inline-block', marginBottom: 8 }}>
              {article.category} · {article.readTime} read
            </div>
            <div style={{ fontSize: 17, fontWeight: 800, color: '#fff', lineHeight: 1.3 }}>
              {article.title}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div onClick={() => onRead(article)}
      style={{ borderRadius: 16, overflow: 'hidden', cursor: 'pointer',
        boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
      <div style={{ position: 'relative', height: 120 }}>
        <img
          src={article.img || article.imageUrl}
          alt={article.title}
          onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
        <div style={{ display: 'none', width: '100%', height: '100%',
          background: article.fallback || article.color + '44',
          alignItems: 'center', justifyContent: 'center', fontSize: 32 }}>💊</div>
        <div style={{ position: 'absolute', inset: 0,
          background: 'linear-gradient(to top,rgba(0,0,0,0.7),transparent)' }} />
      </div>
      <div style={{ padding: '10px 12px', background: '#fff' }}>
        <div style={{ fontSize: 9, color: article.color, fontWeight: 700, marginBottom: 4 }}>
          {article.category.toUpperCase()}
        </div>
        <div style={{ fontSize: 12, fontWeight: 700, color: C.text, lineHeight: 1.4 }}>
          {article.title.length > 55 ? article.title.slice(0, 55) + '…' : article.title}
        </div>
        <div style={{ fontSize: 10, color: C.muted, marginTop: 4 }}>{article.readTime} read</div>
      </div>
    </div>
  );
}

export function ArticleModal({ article, onClose }) {
  if (!article) return null;

  const paragraphs = article.body.split('\n\n');

  return (
    <Modal onClose={onClose} maxHeight="92vh">
      {/* Cover image */}
      <div style={{ margin: '-28px -24px 20px', height: 200, position: 'relative', overflow: 'hidden',
        borderRadius: '28px 28px 0 0' }}>
        <img
          src={article.img || article.imageUrl}
          alt={article.title}
          onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
        <div style={{ display: 'none', width: '100%', height: '100%',
          background: article.fallback || article.color + '44',
          alignItems: 'center', justifyContent: 'center', fontSize: 60 }}>🌸</div>
        <div style={{ position: 'absolute', inset: 0,
          background: 'linear-gradient(to top,rgba(26,10,16,0.7),transparent 60%)' }} />
        <button onClick={onClose} style={{ position: 'absolute', top: 14, right: 14,
          background: 'rgba(0,0,0,0.4)', border: 'none', borderRadius: '50%', width: 34, height: 34,
          color: '#fff', fontSize: 18, cursor: 'pointer', display: 'flex',
          alignItems: 'center', justifyContent: 'center' }}>×</button>
      </div>

      {/* Meta */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
        <div style={{ background: article.color + '22', color: article.color, borderRadius: 10,
          padding: '3px 10px', fontSize: 11, fontWeight: 700 }}>{article.category}</div>
        <div style={{ background: '#F5F5F5', color: C.muted, borderRadius: 10,
          padding: '3px 10px', fontSize: 11 }}>{article.readTime} read</div>
        <div style={{ background: '#F5F5F5', color: C.muted, borderRadius: 10,
          padding: '3px 10px', fontSize: 11 }}>{article.tag}</div>
      </div>

      <h2 style={{ fontSize: 20, fontWeight: 900, color: C.text, lineHeight: 1.3, marginBottom: 10 }}>
        {article.title}
      </h2>
      <p style={{ fontSize: 14, color: C.muted, lineHeight: 1.6, marginBottom: 16 }}>
        {article.summary}
      </p>

      <div style={{ borderTop: '1px solid #FFD6E5', paddingTop: 16 }}>
        {paragraphs.map((para, i) => {
          // Heading detection: starts with **
          if (para.startsWith('**') && para.endsWith('**')) {
            return (
              <h3 key={i} style={{ fontSize: 15, fontWeight: 800, color: C.text, margin: '16px 0 8px' }}>
                {para.replace(/\*\*/g, '')}
              </h3>
            );
          }
          // Render markdown-ish bold inline
          const parts = para.split(/(\*\*[^*]+\*\*)/g);
          return (
            <p key={i} style={{ fontSize: 14, color: C.text, lineHeight: 1.7, marginBottom: 12 }}>
              {parts.map((part, j) =>
                part.startsWith('**') && part.endsWith('**')
                  ? <strong key={j}>{part.replace(/\*\*/g, '')}</strong>
                  : part
              )}
            </p>
          );
        })}
      </div>

      <div style={{ marginTop: 16, padding: '12px 14px', background: '#FFF5F8', borderRadius: 12,
        fontSize: 12, color: C.muted, lineHeight: 1.5 }}>
        ⚠️ This article is for educational purposes only and does not constitute medical advice.
        Always consult a qualified healthcare professional for diagnosis and treatment.
      </div>
    </Modal>
  );
}
