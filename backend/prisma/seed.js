const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const ARTICLES = [
  {
    slug: 'pcos-indian-diet',
    title: "PCOS & the Indian Diet: What Your Doctor Won't Tell You",
    summary: "77% of Indian women with PCOS are never counselled on diet. Here's the evidence-based guide to eating for your hormones — the desi way.",
    body: `PCOS affects 1 in 5 Indian women, making India the PCOS capital of the world. Yet most gynaecologists spend under 3 minutes discussing nutrition. The key is understanding insulin resistance — the root cause in 70% of PCOS cases.\n\n**What to eat daily:**\nLow-GI foods like ragi, jowar, and brown rice over maida and white rice. Methi seeds soaked overnight and consumed on an empty stomach can improve insulin sensitivity.\n\n**What to limit:**\nDairy is controversial — many Indian women with PCOS see improvement reducing full-fat milk. Refined carbs spike insulin sharply.\n\n**The Ayurvedic angle:**\nAshwagandha, shatavari, and spearmint tea have peer-reviewed evidence for reducing androgen levels.\n\n**Exercise matters more than you think:**\nJust 30 minutes of walking 5 days a week can reduce testosterone levels by 11% in women with PCOS.`,
    category: 'Hormones', tag: '#PCOS', readTime: '6 min',
    imageUrl: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=700&h=420&fit=crop&q=85',
    color: '#E8245E',
  },
  {
    slug: 'vaginal-discharge-guide',
    title: "Vaginal Discharge: Your Body's Daily Health Report",
    summary: "Clear, white, yellow, brown — decoding what's normal and what's a red flag. A guide Indian women are never given.",
    body: `Vaginal discharge is normal — and it changes throughout your cycle.\n\n**The cycle of discharge:**\n- Days 1–5 (Menstruation): Blood\n- Days 6–9: Little to none, dry feeling\n- Days 10–14: Cloudy/white, thickening\n- Day 14 (Ovulation): Clear, stretchy, egg-white — this is peak fertility\n- Days 15–28: Creamy white\n\n**When to see a doctor:**\n🔴 Grey/green discharge — possible BV or STI\n🔴 Cottage cheese texture with itching — yeast infection\n🔴 Strong fishy odour — bacterial vaginosis\n🔴 Blood between periods\n\n**What NOT to do:**\nV-wash, douches, and scented wipes disrupt your vaginal pH (3.8–4.5). Your vagina is self-cleaning.`,
    category: 'Body Literacy', tag: '#Discharge', readTime: '5 min',
    imageUrl: 'https://images.unsplash.com/photo-1607746882042-944635dfe10e?w=700&h=420&fit=crop&q=85',
    color: '#9B5DE5',
  },
  {
    slug: 'hpv-india',
    title: "HPV: India's Silent Epidemic Every Woman Must Know",
    summary: "1 in 4 Indian women carry HPV. It causes 99% of cervical cancers — and most women don't know they have it.",
    body: `India accounts for nearly 25% of the world's cervical cancer deaths, yet awareness remains critically low.\n\n**The facts:**\n- 80% of sexually active people will have HPV at some point in their lives\n- Most infections clear on their own within 2 years\n- High-risk strains (HPV 16 & 18) cause 70% of cervical cancers\n- There are NO symptoms\n\n**Who needs to get tested:**\nAll women aged 21–65. Sexually active women over 25 should have a Pap smear every 3–5 years.\n\n**The HPV vaccine:**\nGardasil 9 is available in India and recommended for girls aged 9–14. Can be given up to age 45.\n\n**Treatment:**\nHPV itself has no cure, but cervical changes detected early are 100% treatable.`,
    category: 'Cancer Prevention', tag: '#HPV', readTime: '7 min',
    imageUrl: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=700&h=420&fit=crop&q=85',
    color: '#E8245E',
  },
  {
    slug: 'endometriosis',
    title: "Endometriosis: The Disease Taking 10 Years to Diagnose",
    summary: "'Period pain is normal' is the lie that delays diagnosis for millions. One in ten Indian women has endometriosis.",
    body: `Endometriosis occurs when tissue similar to the uterine lining grows outside the uterus.\n\n**Why diagnosis takes so long:**\n- Normalisation of pain\n- Only definitive diagnosis is laparoscopic surgery\n- Symptoms overlap with IBS, UTIs, and PID\n\n**Symptoms to take seriously:**\n🔴 Debilitating pain during periods\n🔴 Pain during sex\n🔴 Pain during urination or bowel movements\n🔴 Heavy bleeding\n🔴 Infertility\n\n**Treatment options in India:**\nHormonal therapy (OCP, progesterone, GnRH agonists), laparoscopic excision surgery, pain management. Endometriosis has no cure but is highly manageable.`,
    category: 'Chronic Illness', tag: '#Endometriosis', readTime: '7 min',
    imageUrl: 'https://images.unsplash.com/photo-1531123414780-f74242c2b052?w=700&h=420&fit=crop&q=85',
    color: '#9B5DE5',
  },
  {
    slug: 'breast-self-exam',
    title: "Breast Self-Exam: 5 Minutes That Could Save Your Life",
    summary: "Breast cancer is the most common cancer among Indian women. Early detection increases survival rates to 99%.",
    body: `India diagnoses approximately 178,000 new breast cancer cases every year. Caught early (Stage 1), survival rate is over 99%.\n\n**In the shower:**\nUsing the pads of your three middle fingers, move in small circular motions covering the entire breast. Press lightly, medium, then firm.\n\n**In front of the mirror:**\nLook for: changes in contour, puckering or dimpling of skin, nipple changes.\n\n**What you're looking for:**\n🔴 Hard, painless lump\n🔴 Swelling in the armpit\n🔴 Nipple discharge\n🔴 Orange peel texture on the skin\n\n**When to start mammograms:**\nIndian guidelines suggest beginning at 40, or earlier if you have a family history of BRCA mutations.`,
    category: 'Cancer Prevention', tag: '#BreastHealth', readTime: '4 min',
    imageUrl: 'https://images.unsplash.com/photo-1545167622-3a6ac756afa4?w=700&h=420&fit=crop&q=85',
    color: '#E8245E',
  },
  {
    slug: 'menopause-myths',
    title: "Menopause Myths Indian Families Still Believe",
    summary: "'It's just part of getting old.' The myths keeping Indian women from care that can transform their quality of life.",
    body: `Menopause — the natural end of menstruation — typically occurs between ages 45–55 in Indian women.\n\n**The biggest myths:**\n\n❌ **Myth 1: You just have to suffer through it**\nFact: HRT, lifestyle changes, and medications can dramatically reduce symptoms.\n\n❌ **Myth 2: HRT causes cancer**\nFact: Modern HRT formulations for women without a uterus show no increased breast cancer risk.\n\n❌ **Myth 3: Menopause means the end of your sex life**\nFact: Vaginal oestrogen and pelvic floor exercises maintain sexual health.\n\n**Symptoms to take seriously:**\nHot flashes, night sweats, brain fog, joint pain, vaginal dryness — all are treatable. Do not suffer in silence.`,
    category: 'Menopause', tag: '#Menopause', readTime: '6 min',
    imageUrl: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=700&h=420&fit=crop&q=85',
    color: '#F4A261',
  },
  {
    slug: 'pcod-vs-pcos',
    title: "PCOD vs PCOS: The Difference Your Treatment Depends On",
    summary: "Doctors use these terms interchangeably. They shouldn't. Understanding the difference could change everything.",
    body: `PCOD and PCOS are often used interchangeably in India — but they are distinct conditions.\n\n**PCOD:**\n- Ovaries produce immature eggs that accumulate as cysts\n- Caused by hormonal imbalance, poor diet, or stress\n- Fertility largely preserved\n- Can often be reversed with lifestyle changes alone\n\n**PCOS:**\n- A metabolic and endocrine disorder\n- Ovaries produce excess androgens (male hormones)\n- Strongly linked to insulin resistance and Type 2 diabetes risk\n- Requires medical treatment\n\n**The diagnostic difference:**\nPCOS is diagnosed using the Rotterdam criteria: 2 of 3 must be present:\n1. Irregular or absent periods\n2. High androgen levels\n3. Polycystic ovaries on ultrasound`,
    category: 'Hormones', tag: '#PCOD', readTime: '5 min',
    imageUrl: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=700&h=420&fit=crop&q=85',
    color: '#9B5DE5',
  },
  {
    slug: 'uti-prevention',
    title: "Why You Keep Getting UTIs — 5 Indian Habits Making It Worse",
    summary: "UTIs send 8 million women to doctors every year. The causes — and cures — are simpler than you think.",
    body: `Urinary Tract Infections are the second most common infection in women after respiratory infections.\n\n**The 5 habits to change:**\n1. **Holding urine too long** — urinate when you need to\n2. **Insufficient water intake** — you need 2–2.5L minimum\n3. **Wiping back to front** — always front to back. E. coli causes 80% of UTIs\n4. **Synthetic underwear** — cotton prevents the environment bacteria thrive in\n5. **Cleaning post-sex with harsh products** — plain water is sufficient. Urinate after sex\n\n**When it's more than a UTI:**\nIf you have more than 3 UTIs in a year, further investigation is needed.`,
    category: 'Infections', tag: '#UTI', readTime: '4 min',
    imageUrl: 'https://images.unsplash.com/photo-1614204424926-197e7f55484b?w=700&h=420&fit=crop&q=85',
    color: '#2EC4B6',
  },
  {
    slug: 'sex-ed-india',
    title: "The Sex Education India Never Gave You",
    summary: "Consent, pleasure, STIs, contraception — the complete guide your school replaced with 'reproductive biology'.",
    body: `India's school sex education curriculum is woefully inadequate.\n\n**Consent:**\nConsent is freely given, reversible, informed, enthusiastic, and specific (FRIES). It cannot be given when drunk, asleep, underage, or under pressure.\n\n**Contraception beyond 'condoms and pills':**\n- Copper IUD (Copper-T): 10+ year protection, no hormones\n- Hormonal IUD (Mirena): Can eliminate periods entirely\n- Implant (Nexplanon): 3-year arm implant\n- Emergency contraception: Must be taken within 72 hours\n\n**STIs:**\n- Chlamydia: Often symptomless, but causes infertility if untreated\n- Herpes: Extremely common, manageable with medication\n- HPV: The vaccine changes everything`,
    category: 'Sexual Health', tag: '#SexEd', readTime: '8 min',
    imageUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=700&h=420&fit=crop&q=85',
    color: '#FF6B9D',
  },
  {
    slug: 'period-poverty-india',
    title: "Period Poverty in India: The Health Emergency Nobody Talks About",
    summary: "71% of Indian girls don't know what menstruation is before their first period. 23 million drop out of school every year.",
    body: `In India, 300 million women menstruate. Only 36% have access to safe menstrual products.\n\n**What period poverty looks like:**\n- Reusing cloth without proper washing → infections\n- Missing school, work, or social events for 3–7 days every month\n- Shame preventing girls from seeking medical care\n\n**The health consequences:**\n⚠️ Reproductive tract infections from unhygienic materials\n⚠️ Anaemia from untreated heavy bleeding\n⚠️ Psychological trauma from shame and stigma\n\n**What's changing:**\n- GST on sanitary pads was removed in 2018\n- Period-positive organisations like Menstrupedia and The Period Project\n\n**What you can do:**\nDonate pads to NGOs. Talk openly about periods. Normalise this in your home.`,
    category: 'Social Health', tag: '#PeriodPoverty', readTime: '5 min',
    imageUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=700&h=420&fit=crop&q=85',
    color: '#F4A261',
  },
];

async function main() {
  console.log('🌱 Seeding articles...');
  for (const article of ARTICLES) {
    await prisma.article.upsert({
      where: { slug: article.slug },
      update: article,
      create: article,
    });
    process.stdout.write('.');
  }
  console.log(`\n✅ Seeded ${ARTICLES.length} articles.`);
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
