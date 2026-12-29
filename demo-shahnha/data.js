/* ============================================================
   شحّنها — نموذج تجريبي من بنيان
   بيانات المتجر (كل الأسماء والأسعار توضيحية داخل النموذج فقط)
   ============================================================ */

const CATEGORIES = [
  { id: 'all',    name: 'الكل' },
  { id: 'games',  name: 'ألعاب' },
  { id: 'apps',   name: 'تطبيقات وبث' },
  { id: 'stores', name: 'متاجر رقمية' },
  { id: 'subs',   name: 'اشتراكات' }
];

const ICONS = {
  crosshair: '<circle cx="12" cy="12" r="7.5"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
  gamepad:   '<rect x="2.5" y="7" width="19" height="10.5" rx="5"/><path d="M7 10.5v3M5.5 12h3M15.5 11.2h.01M17.8 13.4h.01"/>',
  crown:     '<path d="M3 8l4 3 5-6 5 6 4-3-2 10H5L3 8z"/>',
  diamond:   '<path d="M12 2.5l7 6-7 13-7-13 7-6z"/><path d="M5 8.5h14"/>',
  sword:     '<path d="M20 3l-9 9M14.5 3H20v5.5"/><path d="M4 20l4.5-4.5M3 15l6 6"/>',
  cube:      '<path d="M12 2.8l8 4.4v9.6l-8 4.4-8-4.4V7.2l8-4.4z"/><path d="M4 7.2l8 4.4 8-4.4M12 11.6V21"/>',
  sparkle:   '<path d="M12 2.5l2.2 6.3 6.3 2.2-6.3 2.2L12 19.5l-2.2-6.3L3.5 11l6.3-2.2L12 2.5z"/>',
  shield:    '<path d="M12 2.7l8 3v6.1c0 5-3.4 8.3-8 9.5-4.6-1.2-8-4.5-8-9.5V5.7l8-3z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
  pickaxe:   '<path d="M4 20l9-9M8.5 4.5C12 3 17 4 19.5 8.5c-4.5-1-7 .5-8 2.5-1-2-2.5-3.5-3-6.5z"/>',
  bolt:      '<path d="M13 2.5L4.5 13.5H11l-1 8L19 10.5h-6.5l.5-8z"/>',
  ball:      '<circle cx="12" cy="12" r="9"/><path d="M12 3c3 3.5 3 14.5 0 18M3.2 9.5c4 1.5 13.6 1.5 17.6 0M3.2 14.5c4-1.5 13.6-1.5 17.6 0"/>',
  music:     '<circle cx="7" cy="18" r="3"/><circle cx="18" cy="15.5" r="3"/><path d="M10 18V6.5l11-2.5v11.5"/>',
  play:      '<rect x="2.5" y="4.5" width="19" height="15" rx="4"/><path d="M10.5 9.2l5 2.8-5 2.8V9.2z"/>',
  store:     '<path d="M4 9.5V20h16V9.5"/><path d="M2.5 9.5L5 4h14l2.5 5.5c0 1.7-1.3 3-3 3s-2.6-1.3-3-3c-.4 1.7-1.5 3-3 3s-2.6-1.3-3-3c-.4 1.7-1.5 3-3 3s-3-1.3-3-3z"/>',
  card:      '<rect x="2.5" y="5.5" width="19" height="13" rx="3"/><path d="M2.5 10h19M6 14.5h4"/>',
  wallet:    '<rect x="2.5" y="6" width="19" height="13" rx="3.5"/><path d="M2.5 10.5h19M16.5 15h2"/>',
  tv:        '<rect x="2.5" y="4" width="19" height="13" rx="3"/><path d="M8 21h8M12 17v4"/>',
  mic:       '<rect x="9" y="2.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0013 0M12 18v3.5"/>',
  coin:      '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v9M9.5 10h5M9.5 14h5"/>',
  star:      '<path d="M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.2L12 17.2 6.4 20l1.2-6.2L3 9.5l6.3-.8L12 3z"/>',
  phone:     '<rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M10.5 18.5h3"/>',
  fire:      '<path d="M12 2.5s5.5 4.5 5.5 9.5a5.5 5.5 0 11-11 0c0-2 1-3.5 2-4.5.5 2 1.5 2.5 2 2.5 0-3 .5-5 1.5-7.5z"/>',
  shieldCheck:'<path d="M12 2.7l8 3v6.1c0 5-3.4 8.3-8 9.5-4.6-1.2-8-4.5-8-9.5V5.7l8-3z"/><path d="M8.8 11.8l2.3 2.3 4.1-4.4"/>',
  clock:     '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3.4 2"/>',
  headset:   '<path d="M4 13v-1a8 8 0 1116 0v1"/><rect x="2.5" y="13" width="4.5" height="6.5" rx="2"/><rect x="17" y="13" width="4.5" height="6.5" rx="2"/><path d="M19 19.5c0 1.4-1.6 2-4 2"/>',
  search:    '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5l5 5"/>',
  cart:      '<path d="M3 4h2.2l2.3 11h10.3l2.2-8H6.2"/><circle cx="9.5" cy="19" r="1.6"/><circle cx="17" cy="19" r="1.6"/>',
  close:     '<path d="M6 6l12 12M18 6L6 18"/>',
  check:     '<path d="M4.5 12.5l5 5 10-11"/>'
};

const GAMES = [
  {
    id: 'pubg', name: 'ببجي موبايل', cat: 'games', unit: 'UC', icon: 'crosshair',
    g1: '#1D3B7A', g2: '#0EA5E9', hot: true,
    idLabel: 'آي دي اللاعب', idHint: 'الرقم الظاهر تحت اسمك في اللعبة (10 أرقام)',
    packages: [
      { amount: '60 UC', price: 95 },
      { amount: '325 UC', price: 450, old: 480 },
      { amount: '660 UC', price: 880 },
      { amount: '1800 UC', price: 2250 }
    ]
  },
  {
    id: 'freefire', name: 'فري فاير', cat: 'games', unit: 'جوهرة', icon: 'fire',
    g1: '#7F1D1D', g2: '#F97316', hot: true,
    idLabel: 'آي دي اللاعب', idHint: '8 أو 9 أرقام من ملفك الشخصي',
    packages: [
      { amount: '100 جوهرة', price: 85 },
      { amount: '310 جوهرة', price: 240, old: 260 },
      { amount: '520 جوهرة', price: 390 },
      { amount: '1060 جوهرة', price: 760 }
    ]
  },
  {
    id: 'clash', name: 'كلاش أوف كلانس', cat: 'games', unit: 'جواهر', icon: 'crown',
    g1: '#3B2F0B', g2: '#EAB308',
    idLabel: 'وسم اللاعب', idHint: 'مثال: #8YQ2LP0R',
    packages: [
      { amount: '500 جوهرة', price: 120 },
      { amount: '1200 جوهرة', price: 280 },
      { amount: '2500 جوهرة', price: 560 },
      { amount: '6500 جوهرة', price: 1400 }
    ]
  },
  {
    id: 'royale', name: 'كلاش رويال', cat: 'games', unit: 'جواهر', icon: 'shield',
    g1: '#1E3A8A', g2: '#6366F1',
    idLabel: 'وسم اللاعب', idHint: 'مثال: #2LQ8VYRC',
    packages: [
      { amount: '500 جوهرة', price: 120 },
      { amount: '1200 جوهرة', price: 280 },
      { amount: '2500 جوهرة', price: 560 },
      { amount: '6500 جوهرة', price: 1400 }
    ]
  },
  {
    id: 'brawl', name: 'براول ستارز', cat: 'games', unit: 'جواهر', icon: 'star',
    g1: '#4C1D95', g2: '#EC4899',
    idLabel: 'وسم اللاعب', idHint: 'مثال: #9PQ2LXR8',
    packages: [
      { amount: '30 جوهرة', price: 75 },
      { amount: '80 جوهرة', price: 180 },
      { amount: '170 جوهرة', price: 360 },
      { amount: '360 جوهرة', price: 720 }
    ]
  },
  {
    id: 'roblox', name: 'روبلوكس', cat: 'games', unit: 'روبوكس', icon: 'cube',
    g1: '#3F1D1D', g2: '#DC2626', hot: true,
    idLabel: 'اسم المستخدم', idHint: 'اسم الحساب في روبلوكس (مش الإيميل)',
    packages: [
      { amount: '400 روبوكس', price: 190 },
      { amount: '800 روبوكس', price: 370, old: 400 },
      { amount: '1700 روبوكس', price: 760 },
      { amount: '4500 روبوكس', price: 1950 }
    ]
  },
  {
    id: 'genshin', name: 'جينشين إمباكت', cat: 'games', unit: 'كريستال', icon: 'sparkle',
    g1: '#0F3D3E', g2: '#22D3EE',
    idLabel: 'UID', idHint: 'رقم UID الظاهر في إعدادات الحساب',
    packages: [
      { amount: '60 كريستال', price: 100 },
      { amount: '330 كريستال', price: 480 },
      { amount: '1090 كريستال', price: 1550 },
      { amount: '2240 كريستال', price: 3100 }
    ]
  },
  {
    id: 'cod', name: 'كول أوف ديوتي موبايل', cat: 'games', unit: 'CP', icon: 'sword',
    g1: '#1F2937', g2: '#84CC16',
    idLabel: 'آي دي اللاعب', idHint: 'من صفحة الملف الشخصي داخل اللعبة',
    packages: [
      { amount: '80 CP', price: 110 },
      { amount: '420 CP', price: 520 },
      { amount: '880 CP', price: 1050 },
      { amount: '2400 CP', price: 2800 }
    ]
  },
  {
    id: 'minecraft', name: 'ماينكرافت', cat: 'games', unit: 'ماينكوينز', icon: 'pickaxe',
    g1: '#14532D', g2: '#65A30D',
    idLabel: 'اسم المستخدم', idHint: 'اسم الحساب على Java أو Bedrock',
    packages: [
      { amount: '300 ماينكوينز', price: 130 },
      { amount: '1000 ماينكوينز', price: 400 },
      { amount: '1720 ماينكوينز', price: 650 },
      { amount: '3500 ماينكوينز', price: 1250 }
    ]
  },
  {
    id: 'fortnite', name: 'فورتنايت', cat: 'games', unit: 'V-Bucks', icon: 'bolt',
    g1: '#1E1B4B', g2: '#818CF8',
    idLabel: 'اسم الحساب', idHint: 'الاسم الظاهر في Epic Games',
    packages: [
      { amount: '1000 V-Bucks', price: 180 },
      { amount: '2800 V-Bucks', price: 450 },
      { amount: '5000 V-Bucks', price: 780 },
      { amount: '13500 V-Bucks', price: 1950 }
    ]
  },
  {
    id: 'efootball', name: 'eFootball', cat: 'games', unit: 'عملات', icon: 'ball',
    g1: '#0C4A6E', g2: '#38BDF8',
    idLabel: 'آي دي اللاعب', idHint: 'الرقم الظاهر في شاشة الحساب',
    packages: [
      { amount: '100 عملة', price: 90 },
      { amount: '300 عملة', price: 250 },
      { amount: '600 عملة', price: 480 },
      { amount: '1200 عملة', price: 920 }
    ]
  },
  {
    id: 'valorant', name: 'فالورانت', cat: 'games', unit: 'VP', icon: 'crosshair',
    g1: '#4A0E1E', g2: '#FB7185',
    idLabel: 'Riot ID', idHint: 'مثال: Player#EGY',
    packages: [
      { amount: '475 VP', price: 200 },
      { amount: '1000 VP', price: 400 },
      { amount: '2050 VP', price: 780 },
      { amount: '3650 VP', price: 1350 }
    ]
  },

  /* ---------- تطبيقات وبث ---------- */
  {
    id: 'tiktok', name: 'تيك توك', cat: 'apps', unit: 'كوينز', icon: 'music',
    g1: '#111827', g2: '#22D3EE', hot: true,
    idLabel: 'اسم المستخدم', idHint: 'من غير علامة @',
    packages: [
      { amount: '30 كوينز', price: 60 },
      { amount: '70 كوينز', price: 130 },
      { amount: '150 كوينز', price: 270 },
      { amount: '350 كوينز', price: 620 }
    ]
  },
  {
    id: 'bigo', name: 'بيجو لايف', cat: 'apps', unit: 'ماسات', icon: 'mic',
    g1: '#3B0764', g2: '#A855F7',
    idLabel: 'آي دي الحساب', idHint: 'الرقم الظاهر في الملف الشخصي',
    packages: [
      { amount: '100 ماسة', price: 70 },
      { amount: '300 ماسة', price: 200 },
      { amount: '700 ماسة', price: 450 },
      { amount: '1500 ماسة', price: 950 }
    ]
  },
  {
    id: 'likee', name: 'لايكي', cat: 'apps', unit: 'ماسات', icon: 'video',
    g1: '#831843', g2: '#F472B6',
    idLabel: 'آي دي الحساب', idHint: 'من صفحة الحساب',
    packages: [
      { amount: '100 ماسة', price: 65 },
      { amount: '300 ماسة', price: 190 },
      { amount: '700 ماسة', price: 430 }
    ]
  },

  /* ---------- متاجر رقمية ---------- */
  {
    id: 'googleplay', name: 'جوجل بلاي', cat: 'stores', unit: 'بطاقة هدايا', icon: 'store',
    g1: '#064E3B', g2: '#34D399',
    idLabel: 'الإيميل المستلم', idHint: 'الإيميل المسجل على حساب جوجل',
    packages: [
      { amount: '10 دولار', price: 560 },
      { amount: '25 دولار', price: 1350 },
      { amount: '50 دولار', price: 2650 },
      { amount: '100 دولار', price: 5250 }
    ]
  },
  {
    id: 'itunes', name: 'آبل ستور', cat: 'stores', unit: 'بطاقة هدايا', icon: 'card',
    g1: '#1F2937', g2: '#94A3B8',
    idLabel: 'الإيميل المستلم', idHint: 'الإيميل المسجل على Apple ID',
    packages: [
      { amount: '10 دولار', price: 580 },
      { amount: '25 دولار', price: 1400 },
      { amount: '50 دولار', price: 2750 }
    ]
  },
  {
    id: 'steam', name: 'ستيم', cat: 'stores', unit: 'رصيد محفظة', icon: 'gamepad',
    g1: '#0B2545', g2: '#2563EB',
    idLabel: 'اسم الحساب', idHint: 'Steam ID أو رابط البروفايل',
    packages: [
      { amount: '5 دولار', price: 300 },
      { amount: '10 دولار', price: 580 },
      { amount: '20 دولار', price: 1150 },
      { amount: '50 دولار', price: 2800 }
    ]
  },

  /* ---------- اشتراكات ---------- */
  {
    id: 'netflix', name: 'نتفليكس', cat: 'subs', unit: 'اشتراك شهر', icon: 'play',
    g1: '#450A0A', g2: '#EF4444',
    idLabel: 'إيميل الاشتراك', idHint: 'الإيميل اللي هيتسجل عليه الاشتراك',
    packages: [
      { amount: 'شهر أساسي', price: 200 },
      { amount: 'شهر ستاندرد', price: 320 },
      { amount: 'شهر بريميوم', price: 450 }
    ]
  },
  {
    id: 'spotify', name: 'سبوتيفاي', cat: 'subs', unit: 'بريميوم', icon: 'music',
    g1: '#052E16', g2: '#22C55E',
    idLabel: 'إيميل الاشتراك', idHint: 'الإيميل اللي هيتسجل عليه الاشتراك',
    packages: [
      { amount: 'شهر', price: 130 },
      { amount: '3 شهور', price: 360 },
      { amount: '6 شهور', price: 650 }
    ]
  },
  {
    id: 'shahid', name: 'شاهد', cat: 'subs', unit: 'باقة', icon: 'tv',
    g1: '#0C4A6E', g2: '#0EA5E9',
    idLabel: 'إيميل الاشتراك', idHint: 'الإيميل اللي هيتسجل عليه الاشتراك',
    packages: [
      { amount: 'شهر', price: 150 },
      { amount: '3 شهور', price: 400 }
    ]
  }
];

const PAY_METHODS = [
  { id: 'vodafone', name: 'فودافون كاش', desc: 'تحويل فوري من محفظتك', icon: 'phone' },
  { id: 'instapay', name: 'إنستاباي', desc: 'من أي بنك في مصر', icon: 'wallet' },
  { id: 'card',     name: 'بطاقة بنكية', desc: 'فيزا أو ماستركارد', icon: 'card' },
  { id: 'wallet',   name: 'رصيد المحفظة', desc: 'لو عندك رصيد في المتجر', icon: 'coin' }
];

const PROMO_CODES = { 'شحن10': 10, 'DEMO10': 10 };

/* طلبات تجريبية تظهر في لوحة الطلبات عشان الشكل يبقى كامل */
const DEMO_ORDERS = [
  { id: 'SH-7Q4K2', ts: Date.now() - 1000 * 60 * 12,  gameId: 'pubg',      pkg: { amount: '660 UC', price: 880 },   qty: 1, playerId: '5123456789', customer: { name: 'أحمد م.', email: 'a***@mail.com', phone: '010****1234' }, method: 'vodafone', total: 880,  status: 'pending', demo: true },
  { id: 'SH-9M2P1', ts: Date.now() - 1000 * 60 * 48,  gameId: 'freefire',  pkg: { amount: '520 جوهرة', price: 390 }, qty: 1, playerId: '109876543', customer: { name: 'منة الله س.', email: 'm***@mail.com', phone: '011****5678' }, method: 'instapay', total: 390,  status: 'done',    demo: true },
  { id: 'SH-3X8L5', ts: Date.now() - 1000 * 60 * 95,  gameId: 'roblox',    pkg: { amount: '800 روبوكس', price: 370 }, qty: 2, playerId: 'youssef_2010', customer: { name: 'يوسف ر.', email: 'y***@mail.com', phone: '012****9012' }, method: 'card', total: 740, status: 'done', demo: true },
  { id: 'SH-6B1N7', ts: Date.now() - 1000 * 60 * 180, gameId: 'tiktok',    pkg: { amount: '150 كوينز', price: 270 }, qty: 1, playerId: 'nour.hassan', customer: { name: 'نور ح.', email: 'n***@mail.com', phone: '010****3344' }, method: 'vodafone', total: 270, status: 'done', demo: true },
  { id: 'SH-2T9R4', ts: Date.now() - 1000 * 60 * 300, gameId: 'netflix',   pkg: { amount: 'شهر ستاندرد', price: 320 }, qty: 1, playerId: 'family@mail.com', customer: { name: 'كريم ع.', email: 'k***@mail.com', phone: '015****7788' }, method: 'instapay', total: 320, status: 'canceled', demo: true },
  { id: 'SH-8H5V3', ts: Date.now() - 1000 * 60 * 420, gameId: 'genshin',   pkg: { amount: '330 كريستال', price: 480 }, qty: 1, playerId: '701234567', customer: { name: 'سلمى ط.', email: 's***@mail.com', phone: '011****2211' }, method: 'card', total: 480, status: 'done', demo: true }
];

/* ---------------- helpers ---------------- */
const STORE_KEYS = { orders: 'shahinha_orders_v1', draft: 'shahinha_draft_v1' };

function icon(name, cls) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" ' +
    'stroke-linecap="round" stroke-linejoin="round" class="' + (cls || '') + '">' +
    (ICONS[name] || '') + '</svg>';
}
function money(n) {
  return Number(n).toLocaleString('en-US') + ' ج.م';
}
function gameById(id) { return GAMES.find(g => g.id === id); }
function catName(id) { const c = CATEGORIES.find(c => c.id === id); return c ? c.name : ''; }

function getOrders() {
  try { return JSON.parse(localStorage.getItem(STORE_KEYS.orders) || '[]'); } catch (e) { return []; }
}
function saveOrders(list) {
  localStorage.setItem(STORE_KEYS.orders, JSON.stringify(list));
}
function addOrder(order) {
  const list = getOrders();
  list.unshift(order);
  saveOrders(list);
  return order;
}
function updateOrderStatus(id, status) {
  const list = getOrders();
  const i = list.findIndex(o => o.id === id);
  if (i > -1) { list[i].status = status; saveOrders(list); }
}
function getDraft() {
  try { return JSON.parse(sessionStorage.getItem(STORE_KEYS.draft) || 'null'); } catch (e) { return null; }
}
function setDraft(d) { sessionStorage.setItem(STORE_KEYS.draft, JSON.stringify(d)); }
function clearDraft() { sessionStorage.removeItem(STORE_KEYS.draft); }

function orderId() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < 5; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return 'SH-' + s;
}
function statusInfo(s) {
  return s === 'done' ? { cls: 'done', label: 'مكتمل' }
    : s === 'canceled' ? { cls: 'canceled', label: 'ملغي' }
    : { cls: 'pending', label: 'قيد التنفيذ' };
}
function fmtDate(ts) {
  const d = new Date(ts);
  const days = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return days[d.getDay()] + ' ' + d.getDate() + ' ' + months[d.getMonth()] + ' — ' + hh + ':' + mm;
}
function toast(msg) {
  let t = document.querySelector('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = msg;
  requestAnimationFrame(() => t.classList.add('show'));
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove('show'), 2600);
}
