import { useState, useEffect } from 'react';
import BottomNav from '../components/common/BottomNav';
import { ArticleCard, ArticleModal } from '../components/articles/ArticleModal';
import BookingModal from '../components/consult/BookingModal';
import AiChatModal from '../components/ai/AiChatModal';
import { C, ARTICLE_CATEGORIES, ARTICLES_SEED, INSIGHTS } from '../utils/constants';
import api from '../services/api';

const DOCTOR_SPECS = ['All', 'Gynaecology & Obstetrics', 'Reproductive Endocrinology',
  'PCOS & Metabolic Health', 'Sexual & Reproductive Health'];

export default function Explore() {
  const [mainTab, setMainTab]   = useState('learn');  // learn | consult
  const [artFilter, setArtFilter] = useState('All');
  const [articles, setArticles] = useState(ARTICLES_SEED);
  const [readModal, setReadModal] = useState(null);

  const [doctors, setDoctors]   = useState([]);
  const [consultSearch, setConsultSearch] = useState('');
  const [consultSpec, setConsultSpec]     = useState('All');
  const [bookModal, setBookModal]         = useState(null);

  const [aiModal, setAiModal]   = useState(false);
  const [artLoading, setArtLoading] = useState(false);

  useEffect(() => {
    // Load articles from API (falls back to seed data above)
    api.get(`/articles?category=${encodeURIComponent(artFilter)}`)
      .then((r) => { if (r.data.data.articles?.length) setArticles(r.data.data.articles); })
      .catch(() => {});
  }, [artFilter]);

  useEffect(() => {
    api.get('/consult/doctors')
      .then((r) => setDoctors(r.data.data.doctors || []))
      .catch(() => {});
  }, []);

  const filteredDocs = doctors.filter((d) => {
    const matchQ    = !consultSearch || d.name.toLowerCase().includes(consultSearch.toLowerCase())
      || d.specialty.toLowerCase().includes(consultSearch.toLowerCase());
    const matchSpec = consultSpec === 'All' || d.specialty === consultSpec;
    return matchQ && matchSpec;
  });

  const displayArticles = artFilter === 'All' ? articles
    : articles.filter((a) => a.category === artFilter);
  const featured = displayArticles[0];
  const rest     = displayArticles.slice(1);

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif", background: C.bg,
      minHeight: '100vh', maxWidth: 430, margin: '0 auto' }}>
      <div style={{ paddingBottom: 88 }}>

        {/* Header */}
        <div style={{
          background: `linear-gradient(135deg, ${C.primaryDark}, ${C.primary} 60%, ${C.primaryLight})`,
          padding: '52px 24px 0', overflow: 'hidden', position: 'relative',
        }}>
          <div style={{ position: 'absolute', width: 180, height: 180, borderRadius: '50%',
            background: 'rgba(255,255,255,0.07)', top: -60, right: -40 }} />
          <div style={{ color: '#fff', fontSize: 22, fontWeight: 900, marginBottom: 4 }}>
            Explore & Learn
          </div>
          <div style={{ color: 'rgba(255,255,255,0.75)', fontSize: 13, marginBottom: 16 }}>
            Expert articles · Doctor consultations · AI insights
          </div>
          <div style={{ display: 'flex' }}>
            {[
              { id: 'learn',   label: '📖 Learn'   },
              { id: 'consult', label: '👩‍⚕️ Consult' },
            ].map((t) => (
              <button key={t.id} onClick={() => setMainTab(t.id)} style={{
                flex: 1, padding: '11px 0', border: 'none', cursor: 'pointer',
                background: mainTab === t.id ? 'rgba(255,255,255,0.2)' : 'transparent',
                color: mainTab === t.id ? '#fff' : 'rgba(255,255,255,0.6)',
                fontWeight: mainTab === t.id ? 800 : 400, fontSize: 13,
                fontFamily: "'DM Sans', sans-serif",
                borderBottom: mainTab === t.id ? '2px solid #fff' : '2px solid transparent',
              }}>{t.label}</button>
            ))}
          </div>
        </div>

        <div style={{ padding: '16px 18px 0' }}>

          {/* ── LEARN TAB ── */}
          {mainTab === 'learn' && (
            <>
              {/* AI Insights row */}
              <div style={{ fontSize: 13, fontWeight: 800, color: C.text, marginBottom: 10, letterSpacing: 0.5 }}>
                💡 TODAY'S INSIGHTS
              </div>
              <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 4, marginBottom: 20 }}>
                {INSIGHTS.map((ins, i) => (
                  <div key={i} style={{ minWidth: 200, background: ins.color + '15', borderRadius: 16,
                    padding: '14px 14px', border: `1.5px solid ${ins.color}30`, flexShrink: 0 }}>
                    <div style={{ fontSize: 22, marginBottom: 6 }}>{ins.icon}</div>
                    <div style={{ background: ins.color + '20', color: ins.color, borderRadius: 8,
                      padding: '2px 8px', fontSize: 10, fontWeight: 700, display: 'inline-block', marginBottom: 6 }}>
                      {ins.category}
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: C.text, lineHeight: 1.4 }}>{ins.title}</div>
                  </div>
                ))}
              </div>

              {/* Ask AI banner */}
              <button onClick={() => setAiModal(true)} style={{
                width: '100%', padding: '14px 16px', borderRadius: 16, border: 'none',
                background: 'linear-gradient(135deg,#9B5DE5,#E8245E)', cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20, fontFamily: "'DM Sans', sans-serif",
              }}>
                <div style={{ width: 42, height: 42, borderRadius: '50%', background: 'rgba(255,255,255,0.2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>
                  🌸
                </div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ color: '#fff', fontWeight: 800, fontSize: 14 }}>Ask Ovula AI</div>
                  <div style={{ color: 'rgba(255,255,255,0.75)', fontSize: 12 }}>
                    Questions about your cycle, PCOS, fertility & more
                  </div>
                </div>
                <div style={{ marginLeft: 'auto', color: '#fff', fontSize: 18 }}>›</div>
              </button>

              {/* Article feed header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: C.text, letterSpacing: 0.5 }}>
                  📖 STORIES FOR YOU
                </div>
                <div style={{ fontSize: 11, color: C.primary, fontWeight: 600 }}>
                  {displayArticles.length} articles
                </div>
              </div>

              {/* Category filter chips */}
              <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 8, marginBottom: 16 }}>
                {ARTICLE_CATEGORIES.map((cat) => (
                  <button key={cat} onClick={() => setArtFilter(cat)} style={{
                    padding: '7px 14px', borderRadius: 20, border: `1.5px solid ${artFilter === cat ? C.primary : 'transparent'}`,
                    background: artFilter === cat ? C.primary + '22' : '#F5F5F5',
                    color: artFilter === cat ? C.primary : '#555',
                    fontSize: 12, fontWeight: artFilter === cat ? 700 : 400,
                    cursor: 'pointer', whiteSpace: 'nowrap', fontFamily: "'DM Sans', sans-serif",
                  }}>{cat}</button>
                ))}
              </div>

              {displayArticles.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 20px', color: C.muted, fontSize: 13 }}>
                  No articles in this category yet.
                </div>
              ) : (
                <>
                  {featured && <ArticleCard article={featured} onRead={setReadModal} featured />}
                  {rest.length > 0 && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
                      {rest.slice(0, 4).map((art) => (
                        <ArticleCard key={art.id || art.slug} article={art} onRead={setReadModal} />
                      ))}
                    </div>
                  )}
                  {rest.length > 4 && rest.slice(4).map((art) => (
                    <div key={art.id || art.slug} onClick={() => setReadModal(art)} style={{
                      display: 'flex', gap: 12, background: '#fff', borderRadius: 14, overflow: 'hidden',
                      marginBottom: 10, cursor: 'pointer', boxShadow: '0 2px 10px rgba(0,0,0,0.06)',
                    }}>
                      <div style={{ width: 90, height: 90, flexShrink: 0, position: 'relative' }}>
                        <img src={art.img || art.imageUrl} alt={art.title}
                          onError={(e) => { e.target.style.display='none'; e.target.nextSibling.style.display='flex'; }}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        <div style={{ display: 'none', width: '100%', height: '100%',
                          background: art.fallback || '#fce', alignItems: 'center', justifyContent: 'center', fontSize: 28 }}>💊</div>
                      </div>
                      <div style={{ flex: 1, padding: '10px 12px 10px 0' }}>
                        <div style={{ fontSize: 9, color: art.color, fontWeight: 700, marginBottom: 4 }}>
                          {art.category.toUpperCase()}
                        </div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: C.text, lineHeight: 1.4 }}>
                          {art.title.length > 60 ? art.title.slice(0, 60) + '…' : art.title}
                        </div>
                        <div style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>{art.readTime} read</div>
                      </div>
                    </div>
                  ))}
                </>
              )}
            </>
          )}

          {/* ── CONSULT TAB ── */}
          {mainTab === 'consult' && (
            <>
              {/* Search */}
              <input
                type="search"
                placeholder="🔍 Search doctor or specialty…"
                value={consultSearch}
                onChange={(e) => setConsultSearch(e.target.value)}
                style={{ width: '100%', padding: '12px 16px', borderRadius: 14,
                  border: '1.5px solid #FFD6E5', fontSize: 14,
                  fontFamily: "'DM Sans', sans-serif", outline: 'none',
                  boxSizing: 'border-box', marginBottom: 12 }}
              />

              {/* Specialty chips */}
              <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 8, marginBottom: 16 }}>
                {DOCTOR_SPECS.map((spec) => (
                  <button key={spec} onClick={() => setConsultSpec(spec)} style={{
                    padding: '7px 14px', borderRadius: 20,
                    border: `1.5px solid ${consultSpec === spec ? C.primary : 'transparent'}`,
                    background: consultSpec === spec ? C.primary + '22' : '#F5F5F5',
                    color: consultSpec === spec ? C.primary : '#555',
                    fontSize: 12, fontWeight: consultSpec === spec ? 700 : 400,
                    cursor: 'pointer', whiteSpace: 'nowrap', fontFamily: "'DM Sans', sans-serif",
                  }}>{spec}</button>
                ))}
              </div>

              {filteredDocs.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 20px', color: C.muted }}>
                  <div style={{ fontSize: 40, marginBottom: 10 }}>👩‍⚕️</div>
                  <div>No doctors found for this search.</div>
                </div>
              ) : (
                filteredDocs.map((doc) => (
                  <DoctorCard key={doc.id} doc={doc} onBook={() => setBookModal(doc)} />
                ))
              )}
            </>
          )}
        </div>
      </div>

      {readModal  && <ArticleModal article={readModal} onClose={() => setReadModal(null)} />}
      {bookModal  && <BookingModal doctor={bookModal} onClose={() => setBookModal(null)} onBooked={() => setBookModal(null)} />}
      {aiModal    && <AiChatModal onClose={() => setAiModal(false)} />}

      <BottomNav />
    </div>
  );
}

function DoctorCard({ doc, onBook }) {
  return (
    <div style={{ background: '#fff', borderRadius: 20, padding: '16px 18px', marginBottom: 14,
      boxShadow: '0 2px 16px rgba(232,36,94,0.07)' }}>
      <div style={{ display: 'flex', gap: 14, marginBottom: 12 }}>
        <div style={{ width: 56, height: 56, borderRadius: '50%', background: C.primary + '18',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, flexShrink: 0 }}>
          {doc.avatar || '👩‍⚕️'}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 800, fontSize: 15, color: C.text }}>{doc.name}</div>
          <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{doc.specialty}</div>
          <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
            <span style={{ background: C.teal + '20', color: C.teal, borderRadius: 8,
              padding: '2px 8px', fontSize: 11, fontWeight: 700 }}>⭐ {doc.rating}</span>
            <span style={{ background: '#F5F5F5', color: C.muted, borderRadius: 8,
              padding: '2px 8px', fontSize: 11 }}>{doc.exp}</span>
            {doc.badge && (
              <span style={{ background: C.gold + '20', color: C.gold, borderRadius: 8,
                padding: '2px 8px', fontSize: 11, fontWeight: 700 }}>{doc.badge}</span>
            )}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
        {(doc.langs || []).map((l) => (
          <span key={l} style={{ background: '#F5F5F5', color: C.muted, borderRadius: 8,
            padding: '3px 10px', fontSize: 11 }}>🗣️ {l}</span>
        ))}
        {(doc.modes || []).map((m) => (
          <span key={m} style={{ background: C.primary + '10', color: C.primary, borderRadius: 8,
            padding: '3px 10px', fontSize: 11, fontWeight: 600 }}>
            {m === 'VIDEO' ? '📹 Video' : '🏥 In-Clinic'}
          </span>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 900, color: C.primary }}>
            ₹{((doc.fee || 0) / 100).toFixed(0)}
          </div>
          <div style={{ fontSize: 11, color: C.muted }}>{doc.reviews} reviews · {doc.city}</div>
        </div>
        <button onClick={onBook} style={{ background: C.primary, color: '#fff', border: 'none',
          borderRadius: 12, padding: '11px 22px', fontWeight: 700, fontSize: 13,
          fontFamily: "'DM Sans', sans-serif", cursor: 'pointer' }}>
          Book Now
        </button>
      </div>
    </div>
  );
}
