export const C = {
  primary:      '#E8245E',
  primaryLight: '#FF6B9D',
  primaryDark:  '#B01048',
  bg:           '#FFF5F8',
  text:         '#1A0A10',
  muted:        '#8B5A6B',
  gold:         '#F4A261',
  teal:         '#2EC4B6',
  purple:       '#9B5DE5',
};

export const PHASE_META = [
  { name: 'Menstruation', short: 'Period',    color: '#E8245E', icon: '🔴', bg: '#FFE8EF' },
  { name: 'Follicular',   short: 'Follicular',color: '#FF9BBB', icon: '🌸', bg: '#FFF0F5' },
  { name: 'Ovulation',    short: 'Ovulation', color: '#F4A261', icon: '✨', bg: '#FFF5EC' },
  { name: 'Luteal',       short: 'Luteal',    color: '#9B5DE5', icon: '🌙', bg: '#F5EFFF' },
];

export const FLOW_LABELS   = ['None', 'Spotting', 'Light', 'Medium', 'Heavy'];
export const MOOD_LABELS   = ['😔 Low', '😐 Okay', '🙂 Good', '😊 Great', '🌟 Amazing'];
export const MOOD_COLORS   = ['#E8245E', '#F4A261', '#2EC4B6', '#4CAF50', '#9B5DE5'];

export const SYMPTOM_LIST  = [
  'Cramps', 'Bloating', 'Headache', 'Fatigue', 'Breast tenderness',
  'Backache', 'Nausea', 'Mood swings', 'Acne', 'Insomnia',
  'Hot flashes', 'Spotting', 'Discharge', 'Appetite change', 'Brain fog',
];

export const LANGS = [
  { code: 'en',  name: 'English',    native: 'English'       },
  { code: 'hi',  name: 'Hindi',      native: 'हिन्दी'          },
  { code: 'bn',  name: 'Bengali',    native: 'বাংলা'           },
  { code: 'ta',  name: 'Tamil',      native: 'தமிழ்'           },
  { code: 'te',  name: 'Telugu',     native: 'తెలుగు'          },
  { code: 'mr',  name: 'Marathi',    native: 'मराठी'           },
  { code: 'gu',  name: 'Gujarati',   native: 'ગુજરાતી'         },
  { code: 'kn',  name: 'Kannada',    native: 'ಕನ್ನಡ'           },
  { code: 'pa',  name: 'Punjabi',    native: 'ਪੰਜਾਬੀ'          },
  { code: 'ml',  name: 'Malayalam',  native: 'മലയാളം'          },
  { code: 'or',  name: 'Odia',       native: 'ଓଡ଼ିଆ'            },
  { code: 'as',  name: 'Assamese',   native: 'অসমীয়া'          },
  { code: 'ur',  name: 'Urdu',       native: 'اردو'            },
];

export const ARTICLES_SEED = [
  {
    id: 1, slug: 'pcos-indian-diet',
    title: "PCOS & the Indian Diet: What Your Doctor Won't Tell You",
    summary: "77% of Indian women with PCOS are never counselled on diet. Here's the evidence-based guide to eating for your hormones — the desi way.",
    body: `PCOS affects 1 in 5 Indian women, making India the PCOS capital of the world. Yet most gynaecologists spend under 3 minutes discussing nutrition. The key is understanding insulin resistance — the root cause in 70% of PCOS cases.\n\n**What to eat daily:**\nLow-GI foods like ragi, jowar, and brown rice over maida and white rice. Methi seeds soaked overnight can improve insulin sensitivity. Include palak, fenugreek, and drumstick leaves regularly.\n\n**What to limit:**\nDairy is controversial — many Indian women with PCOS see improvement reducing full-fat milk. Refined carbs like poha, white bread, and biscuits spike insulin sharply.\n\n**The Ayurvedic angle:**\nAshwagandha, shatavari, and spearmint tea have peer-reviewed evidence for reducing androgen levels. Consult your doctor before starting supplements.\n\n**Exercise matters more than you think:**\nJust 30 minutes of walking 5 days a week can reduce testosterone levels by 11% in women with PCOS. Strength training beats cardio for long-term hormonal balance.`,
    img: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=700&h=420&fit=crop&q=85',
    fallback: 'linear-gradient(135deg,#E8245E,#FF6B9D)',
    category: 'Hormones', readTime: '6 min', tag: '#PCOS', color: '#E8245E',
  },
  {
    id: 2, slug: 'vaginal-discharge-guide',
    title: "Vaginal Discharge: Your Body's Daily Health Report",
    summary: "Clear, white, yellow, brown — decoding what's normal and what's a red flag.",
    body: `Vaginal discharge is normal — and it changes throughout your cycle. Understanding it is one of the most powerful things you can do for your health.\n\n**The cycle of discharge:**\n- Days 1–5: Blood\n- Days 6–9: Little to none (dry)\n- Days 10–14: Cloudy/white, thickening\n- Day 14 (Ovulation): Clear, stretchy, egg-white — peak fertility\n- Days 15–28: Creamy white\n\n**When to see a doctor:**\n🔴 Grey/green discharge — possible BV or STI\n🔴 Cottage cheese texture with itching — yeast infection\n🔴 Strong fishy odour — bacterial vaginosis\n🔴 Blood between periods — needs investigation\n\n**What NOT to do:**\nV-wash, douches, and scented wipes disrupt your vaginal pH (3.8–4.5) and cause the very problems they claim to prevent. Your vagina is self-cleaning.`,
    img: 'https://images.unsplash.com/photo-1607746882042-944635dfe10e?w=700&h=420&fit=crop&q=85',
    fallback: 'linear-gradient(135deg,#9B5DE5,#C77DFF)',
    category: 'Body Literacy', readTime: '5 min', tag: '#Discharge', color: '#9B5DE5',
  },
  {
    id: 3, slug: 'hpv-india',
    title: "HPV: India's Silent Epidemic Every Woman Must Know",
    summary: "1 in 4 Indian women carry HPV. It causes 99% of cervical cancers — and most women don't know they have it.",
    body: `India accounts for nearly 25% of the world's cervical cancer deaths, yet awareness remains critically low.\n\n**The facts:**\n- 80% of sexually active people will have HPV at some point\n- Most infections clear on their own within 2 years\n- High-risk strains (HPV 16 & 18) cause 70% of cervical cancers\n- There are NO symptoms — which is why screening is critical\n\n**Who needs to get tested:**\nAll women aged 21–65. Sexually active women over 25 should have a Pap smear or HPV DNA test every 3–5 years.\n\n**The HPV vaccine:**\nGardasil 9 is recommended for girls aged 9–14 and can be given up to age 45. Two doses if under 15, three doses if older.\n\n**Treatment:**\nHPV itself has no cure, but cervical changes detected early are 100% treatable.`,
    img: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=700&h=420&fit=crop&q=85',
    fallback: 'linear-gradient(135deg,#E8245E,#B01048)',
    category: 'Cancer Prevention', readTime: '7 min', tag: '#HPV', color: '#E8245E',
  },
  {
    id: 4, slug: 'period-poverty-india',
    title: "Period Poverty in India: The Health Emergency Nobody Talks About",
    summary: "71% of Indian girls don't know what menstruation is before their first period. 23 million drop out of school every year.",
    body: `In India, 300 million women menstruate. Only 36% have access to safe menstrual products.\n\n**What period poverty looks like:**\n- Reusing cloth without proper washing → infections\n- Missing school, work, or social events for 3–7 days every month\n- Shame preventing girls from seeking medical care\n\n**The health consequences:**\n⚠️ Reproductive tract infections from unhygienic materials\n⚠️ Anaemia from untreated heavy bleeding\n⚠️ Psychological trauma from shame and stigma\n\n**What's changing:**\n- GST on sanitary pads was removed in 2018\n- Period-positive organisations like Menstrupedia and The Period Project\n\n**What you can do:**\nDonate pads to NGOs. Talk openly about periods. Normalise this in your home.`,
    img: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=700&h=420&fit=crop&q=85',
    fallback: 'linear-gradient(135deg,#F4A261,#E76F51)',
    category: 'Social Health', readTime: '5 min', tag: '#PeriodPoverty', color: '#F4A261',
  },
  {
    id: 5, slug: 'endometriosis',
    title: "Endometriosis: The Disease Taking 10 Years to Diagnose",
    summary: "'Period pain is normal' is the lie that delays diagnosis for millions. One in ten Indian women has endometriosis.",
    body: `Endometriosis occurs when tissue similar to the uterine lining grows outside the uterus — on ovaries, fallopian tubes, the bladder, or intestines.\n\n**Why diagnosis takes so long:**\n- Normalisation of pain ('all women have painful periods')\n- The only definitive diagnosis is laparoscopic surgery\n- Symptoms overlap with IBS, UTIs, and PID\n\n**Symptoms to take seriously:**\n🔴 Debilitating pain during periods\n🔴 Pain during sex\n🔴 Pain during urination or bowel movements\n🔴 Heavy bleeding\n🔴 Infertility\n\n**Treatment options in India:**\nHormonal therapy (OCP, progesterone, GnRH agonists), laparoscopic excision surgery, and pain management. Endometriosis has no cure but is highly manageable.`,
    img: 'https://images.unsplash.com/photo-1531123414780-f74242c2b052?w=700&h=420&fit=crop&q=85',
    fallback: 'linear-gradient(135deg,#9B5DE5,#E8245E)',
    category: 'Chronic Illness', readTime: '7 min', tag: '#Endometriosis', color: '#9B5DE5',
  },
  {
    id: 6, slug: 'sex-ed-india',
    title: "The Sex Education India Never Gave You",
    summary: "Consent, pleasure, STIs, contraception — the complete guide your school replaced with 'reproductive biology'.",
    body: `India's school sex education curriculum is woefully inadequate.\n\n**Consent:**\nConsent is freely given, reversible, informed, enthusiastic, and specific (FRIES). It cannot be given when drunk, asleep, underage, or under pressure.\n\n**STIs Indian women don't know about:**\n- Chlamydia: Often symptomless, but causes infertility if untreated\n- Herpes: Extremely common, manageable with medication\n- HPV: The vaccine changes everything\n\n**Contraception beyond 'condoms and pills':**\n- Copper IUD (Copper-T): 10+ year protection, no hormones\n- Hormonal IUD (Mirena): Can eliminate periods entirely\n- Implant (Nexplanon): 3-year arm implant\n- Emergency contraception: Must be taken within 72 hours\n\n**Pleasure:**\nUnderstanding your own anatomy is not shameful — it is essential for recognising what's normal and what isn't.`,
    img: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=700&h=420&fit=crop&q=85',
    fallback: 'linear-gradient(135deg,#FF6B9D,#9B5DE5)',
    category: 'Sexual Health', readTime: '8 min', tag: '#SexEd', color: '#FF6B9D',
  },
  {
    id: 7, slug: 'uti-prevention',
    title: "Why You Keep Getting UTIs — 5 Indian Habits Making It Worse",
    summary: "UTIs send 8 million women to doctors every year. The causes — and cures — are simpler than you think.",
    body: `Urinary Tract Infections are the second most common infection in women after respiratory infections.\n\n**The 5 habits to change:**\n1. **Holding urine too long** — urinate when you need to\n2. **Insufficient water intake** — you need 2–2.5L minimum daily\n3. **Wiping back to front** — always front to back. E. coli causes 80% of UTIs\n4. **Synthetic underwear** — cotton prevents the environment bacteria thrive in\n5. **Cleaning post-sex with harsh products** — plain water is sufficient. Urinate after sex\n\n**When it's more than a UTI:**\nIf you have more than 3 UTIs in a year, further investigation is needed — possible kidney problems or antibiotic-resistant bacteria.`,
    img: 'https://images.unsplash.com/photo-1614204424926-197e7f55484b?w=700&h=420&fit=crop&q=85',
    fallback: 'linear-gradient(135deg,#2EC4B6,#0077B6)',
    category: 'Infections', readTime: '4 min', tag: '#UTI', color: '#2EC4B6',
  },
  {
    id: 8, slug: 'breast-self-exam',
    title: "Breast Self-Exam: 5 Minutes That Could Save Your Life",
    summary: "Breast cancer is the most common cancer among Indian women. Early detection increases survival rates to 99%.",
    body: `India diagnoses approximately 178,000 new breast cancer cases every year. Caught early (Stage 1), survival rate is over 99%.\n\n**In the shower:**\nUsing the pads of your three middle fingers, move in small circular motions covering the entire breast. Press lightly, medium, then firm. Feel for lumps, thickening, or knots.\n\n**In front of the mirror:**\nHands on hips, look for: changes in contour, puckering or dimpling of skin, nipple changes.\n\n**What you're looking for:**\n🔴 Hard, painless lump\n🔴 Swelling in the armpit\n🔴 Nipple discharge (that's not breast milk)\n🔴 Orange peel texture on the skin\n\n**When to start mammograms:**\nIndian guidelines suggest beginning at 40, or earlier if you have a family history of BRCA mutations.`,
    img: 'https://images.unsplash.com/photo-1545167622-3a6ac756afa4?w=700&h=420&fit=crop&q=85',
    fallback: 'linear-gradient(135deg,#E8245E,#F4A261)',
    category: 'Cancer Prevention', readTime: '4 min', tag: '#BreastHealth', color: '#E8245E',
  },
  {
    id: 9, slug: 'menopause-myths',
    title: "Menopause Myths Indian Families Still Believe",
    summary: "'It's just part of getting old.' The myths keeping Indian women from care that can transform their quality of life.",
    body: `Menopause — the natural end of menstruation — typically occurs between ages 45–55 in Indian women.\n\n**The 5 biggest myths:**\n\n❌ **Myth 1: You just have to suffer through it**\nFact: HRT, lifestyle changes, and medications can dramatically reduce symptoms.\n\n❌ **Myth 2: HRT causes cancer**\nFact: Modern HRT formulations show no increased breast cancer risk.\n\n❌ **Myth 3: Menopause means the end of your sex life**\nFact: Vaginal oestrogen and pelvic floor exercises maintain sexual health.\n\n❌ **Myth 4: Weight gain is inevitable**\nFact: Targeted strength training and high-protein diet prevent most menopausal weight gain.\n\n**Symptoms to take seriously:**\nHot flashes, night sweats, brain fog, joint pain, vaginal dryness — all are treatable. Do not suffer in silence.`,
    img: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=700&h=420&fit=crop&q=85',
    fallback: 'linear-gradient(135deg,#F4A261,#9B5DE5)',
    category: 'Menopause', readTime: '6 min', tag: '#Menopause', color: '#F4A261',
  },
  {
    id: 10, slug: 'pcod-vs-pcos',
    title: "PCOD vs PCOS: The Difference Your Treatment Depends On",
    summary: "Doctors use these terms interchangeably. They shouldn't. Understanding the difference could change everything.",
    body: `PCOD and PCOS are often used interchangeably in India — but they are distinct conditions.\n\n**PCOD — Polycystic Ovarian Disease:**\n- Ovaries produce immature eggs that accumulate as cysts\n- Caused primarily by hormonal imbalance, poor diet, or stress\n- Ovaries remain functional — fertility largely preserved\n- Can often be reversed with lifestyle changes alone\n\n**PCOS — Polycystic Ovarian Syndrome:**\n- A metabolic and endocrine disorder — more serious\n- Ovaries produce excess androgens (male hormones)\n- Strongly linked to insulin resistance and Type 2 diabetes risk\n- Requires medical treatment\n\n**The diagnostic difference:**\nPCOS is diagnosed using the Rotterdam criteria: 2 of 3 must be present:\n1. Irregular or absent periods\n2. High androgen levels\n3. Polycystic ovaries on ultrasound\n\nIf your doctor hasn't mentioned this distinction, ask them directly.`,
    img: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=700&h=420&fit=crop&q=85',
    fallback: 'linear-gradient(135deg,#9B5DE5,#2EC4B6)',
    category: 'Hormones', readTime: '5 min', tag: '#PCOD', color: '#9B5DE5',
  },
];

export const ARTICLE_CATEGORIES = [
  'All', 'Hormones', 'Cancer Prevention', 'Sexual Health', 'Mental Health',
  'Body Literacy', 'Fertility', 'Menopause', 'Social Health',
  'Contraception', 'Body Care', 'Chronic Illness', 'Infections',
];

export const INSIGHTS = [
  { icon: '💡', category: 'Cycle Science', color: '#E8245E',
    title: 'Your cycle is a vital sign — like blood pressure, it reflects your overall health.' },
  { icon: '🧬', category: 'Hormones', color: '#9B5DE5',
    title: 'Estrogen peaks at ovulation, boosting verbal fluency and pain tolerance by up to 30%.' },
  { icon: '🌡️', category: 'BBT Tracking', color: '#F4A261',
    title: 'A sustained BBT rise of 0.2–0.5°C confirms ovulation has occurred. Measure daily at wake.' },
  { icon: '🫀', category: 'Heart Health', color: '#2EC4B6',
    title: 'Estrogen protects the heart. Cardiovascular risk doubles in the 10 years after menopause.' },
  { icon: '🧠', category: 'Mental Health', color: '#9B5DE5',
    title: 'Progesterone metabolite allopregnanolone modulates GABA-A receptors — the anxiety brain circuit.' },
  { icon: '🌿', category: 'Nutrition', color: '#4CAF50',
    title: 'Iron absorption from plant sources (ragi, rajma) increases 3× when eaten with vitamin C.' },
];
