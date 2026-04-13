import { useState } from "react";
import { Home, Plus, List, Wallet, Target, Settings, X, RefreshCw } from "lucide-react";

const T = {
  bg: '#060D1A', surface: '#0C1828', card: '#102038',
  border: 'rgba(255,255,255,0.055)', accent: '#22C55E',
  accentBg: 'rgba(34,197,94,0.11)', accentBorder: 'rgba(34,197,94,0.22)',
  expense: '#F87171', expenseBg: 'rgba(248,113,113,0.1)',
  income: '#4ADE80', incomeBg: 'rgba(74,222,128,0.1)',
  transfer: '#60A5FA', transferBg: 'rgba(96,165,250,0.1)',
  warn: '#FBBF24', warnBg: 'rgba(251,191,36,0.1)', warnBorder: 'rgba(251,191,36,0.22)',
  text: '#E2E8F0', secondary: '#7A95AD', muted: '#324557',
  mono: "'SF Mono','Fira Code','Consolas',monospace",
  ui: '-apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif',
};

// ─── Замініть на свій базовий URL n8n після налаштування вебхуків ───────────
// Очікувані ендпойнти:
//   GET  {base}/transactions   → [{id, date, amount, type, accountFrom, accountTo, category, note}]
//   GET  {base}/accounts       → [{id, name, type, currency, balance}]
//   GET  {base}/categories     → [{id, name, emoji}]
//   GET  {base}/budgets        → [{id, category, target, spent, emoji}]
//   POST {base}/transaction    → {type, amount, accountFrom, accountTo, category, note, date}
// ────────────────────────────────────────────────────────────────────────────

const MOCK = {
  accounts: [
    { id: 1, name: 'Monobank White', type: 'Debit Card', currency: 'UAH', balance: 161.49 },
    { id: 2, name: 'Abank', type: 'Debit Card', currency: 'UAH', balance: 321.58 },
    { id: 3, name: 'Cash', type: 'Cash', currency: 'UAH', balance: 184.00 },
  ],
  categories: [
    { id: 1, name: 'Food', emoji: '🍽' },
    { id: 2, name: 'Beauty', emoji: '💅' },
    { id: 3, name: 'Transport', emoji: '🚌' },
    { id: 4, name: 'Car', emoji: '🚗' },
    { id: 5, name: 'Public Transport', emoji: '🎫' },
  ],
  transactions: [
    { id: 8,  date: '2026-04-13T10:33', amount: 2000, type: 'Expense',  accountFrom: 'Abank', accountTo: null, category: 'Food', note: 'їда' },
    { id: 7,  date: '2026-04-13T10:26', amount: 300,  type: 'Expense',  accountFrom: 'Cash',  accountTo: null, category: 'Car',  note: 'пилосос машина' },
    { id: 9,  date: '2026-04-13T09:00', amount: 200,  type: 'Transfer', accountFrom: 'Cash',  accountTo: 'Abank', category: null, note: '' },
    { id: 10, date: '2026-04-13T11:39', amount: 100,  type: 'Transfer', accountFrom: 'Monobank White', accountTo: 'Abank', category: null, note: 'Переказ між рахунками' },
  ],
  budgets: [
    { id: 1, category: 'Food', target: 10000, spent: 2000, emoji: '🍽' },
    { id: 2, category: 'Beauty', target: 2000, spent: 0, emoji: '💅' },
    { id: 3, category: 'Transport', target: 4000, spent: 300, emoji: '🚌' },
  ],
};

const typeInfo = (type) => ({
  Expense:  { color: T.expense,  bg: T.expenseBg,  label: 'Витрата', sym: '−' },
  Income:   { color: T.income,   bg: T.incomeBg,   label: 'Дохід',   sym: '+' },
  Transfer: { color: T.transfer, bg: T.transferBg, label: 'Переказ', sym: '↔' },
}[type] || { color: T.secondary, bg: 'transparent', label: type, sym: '·' });

const fmt = (n) => Number(n).toLocaleString('uk-UA', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const Card = ({ children, style = {} }) => (
  <div style={{ background: T.card, borderRadius: 14, border: `0.5px solid ${T.border}`, padding: '20px 22px', ...style }}>
    {children}
  </div>
);

const Lbl = ({ children }) => (
  <p style={{ color: T.secondary, fontSize: 12, margin: '0 0 6px', fontFamily: T.ui }}>{children}</p>
);

const inp = {
  width: '100%', padding: '10px 13px', background: T.surface, border: `0.5px solid ${T.border}`,
  borderRadius: 8, color: T.text, fontSize: 14, outline: 'none', boxSizing: 'border-box', fontFamily: T.ui,
};

// ─── DASHBOARD ───────────────────────────────────────────────────────────────
function Dashboard({ data }) {
  const total = data.accounts.reduce((s, a) => s + a.balance, 0);
  const totalExpense = data.transactions.filter(t => t.type === 'Expense').reduce((s, t) => s + t.amount, 0);
  return (
    <div>
      <Card style={{ marginBottom: 14, background: 'linear-gradient(135deg,#0A1F40 0%,#0E2647 100%)' }}>
        <p style={{ color: T.secondary, fontSize: 12, margin: '0 0 6px' }}>Загальний баланс</p>
        <p style={{ color: T.text, fontSize: 34, fontFamily: T.mono, fontWeight: 700, margin: '0 0 16px', letterSpacing: '-1px' }}>
          {fmt(total)} <span style={{ fontSize: 16, color: T.secondary, fontWeight: 400 }}>UAH</span>
        </p>
        <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
          {data.accounts.map(a => (
            <div key={a.id}>
              <p style={{ color: T.muted, fontSize: 11, margin: '0 0 3px' }}>{a.name}</p>
              <p style={{ color: T.text, fontFamily: T.mono, fontSize: 14, margin: 0, fontWeight: 600 }}>{fmt(a.balance)}</p>
            </div>
          ))}
        </div>
      </Card>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
        <Card>
          <p style={{ color: T.secondary, fontSize: 12, margin: '0 0 8px' }}>Витрати (всього)</p>
          <p style={{ color: T.expense, fontFamily: T.mono, fontSize: 22, fontWeight: 700, margin: 0 }}>
            −{fmt(totalExpense)}
          </p>
        </Card>
        <Card>
          <p style={{ color: T.secondary, fontSize: 12, margin: '0 0 8px' }}>Транзакцій</p>
          <p style={{ color: T.text, fontFamily: T.mono, fontSize: 22, fontWeight: 700, margin: 0 }}>
            {data.transactions.length}
          </p>
        </Card>
      </div>

      <Card style={{ marginBottom: 14 }}>
        <p style={{ color: T.secondary, fontSize: 12, fontWeight: 500, margin: '0 0 14px' }}>Бюджет · квітень</p>
        {data.budgets.map(b => {
          const pct = Math.min((b.spent / b.target) * 100, 100);
          const col = pct > 80 ? T.expense : pct > 50 ? T.warn : T.accent;
          return (
            <div key={b.id} style={{ marginBottom: 13 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                <span style={{ color: T.text, fontSize: 13 }}>{b.emoji} {b.category}</span>
                <span style={{ color: T.secondary, fontSize: 12, fontFamily: T.mono }}>
                  {b.spent.toLocaleString()} / {b.target.toLocaleString()} ₴
                </span>
              </div>
              <div style={{ height: 4, background: T.surface, borderRadius: 4, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${pct}%`, background: col, borderRadius: 4, transition: 'width 0.5s' }} />
              </div>
            </div>
          );
        })}
      </Card>

      <Card>
        <p style={{ color: T.secondary, fontSize: 12, fontWeight: 500, margin: '0 0 12px' }}>Останні транзакції</p>
        {data.transactions.slice(0, 4).map((tx, i) => {
          const info = typeInfo(tx.type);
          return (
            <div key={tx.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: i < 3 ? `0.5px solid ${T.border}` : 'none' }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: info.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: info.color, fontSize: 17, flexShrink: 0 }}>
                  {info.sym}
                </div>
                <div>
                  <p style={{ color: T.text, fontSize: 13, fontWeight: 500, margin: 0 }}>
                    {tx.category || (tx.accountTo ? `${tx.accountFrom} → ${tx.accountTo}` : tx.accountFrom)}
                  </p>
                  <p style={{ color: T.muted, fontSize: 11, margin: '2px 0 0' }}>
                    {tx.note || new Date(tx.date).toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
              <p style={{ color: info.color, fontFamily: T.mono, fontSize: 14, fontWeight: 600, margin: 0, flexShrink: 0 }}>
                {info.sym !== '↔' ? info.sym : ''}{tx.amount.toLocaleString()} ₴
              </p>
            </div>
          );
        })}
      </Card>
    </div>
  );
}

// ─── ADD TRANSACTION ─────────────────────────────────────────────────────────
function AddTx({ data, onSubmit }) {
  const init = { type: 'Expense', amount: '', accountFrom: '', accountTo: '', category: '', note: '', date: new Date().toISOString().slice(0, 16) };
  const [form, setForm] = useState(init);
  const [status, setStatus] = useState('idle');
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const typeColors = { Expense: T.expense, Income: T.income, Transfer: T.transfer };
  const valid = form.amount && form.accountFrom && (form.type !== 'Transfer' || form.accountTo);

  const submit = async () => {
    if (!valid || status !== 'idle') return;
    setStatus('loading');
    await onSubmit({ ...form, amount: parseFloat(form.amount) });
    setStatus('success');
    setTimeout(() => { setStatus('idle'); setForm(f => ({ ...f, amount: '', note: '', category: '' })); }, 1800);
  };

  return (
    <Card>
      <div style={{ display: 'flex', gap: 8, marginBottom: 22 }}>
        {['Expense', 'Income', 'Transfer'].map(t => {
          const active = form.type === t;
          const col = typeColors[t];
          return (
            <button key={t} onClick={() => set('type', t)} style={{
              flex: 1, padding: '9px 0', borderRadius: 8, cursor: 'pointer', fontSize: 13,
              fontWeight: 500, fontFamily: T.ui, transition: 'all 0.12s',
              border: `1px solid ${active ? col : T.border}`,
              background: active ? `${col}18` : 'transparent',
              color: active ? col : T.secondary,
            }}>
              {t === 'Expense' ? 'Витрата' : t === 'Income' ? 'Дохід' : 'Переказ'}
            </button>
          );
        })}
      </div>

      <div style={{ marginBottom: 14 }}>
        <Lbl>Сума</Lbl>
        <input type="number" placeholder="0.00" value={form.amount}
          onChange={e => set('amount', e.target.value)}
          style={{ ...inp, fontSize: 28, fontFamily: T.mono, padding: '12px 14px' }} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: form.type === 'Transfer' ? '1fr 1fr' : '1fr', gap: 12, marginBottom: 14 }}>
        <div>
          <Lbl>{form.type === 'Transfer' ? 'З рахунку' : 'Рахунок'}</Lbl>
          <select value={form.accountFrom} onChange={e => set('accountFrom', e.target.value)} style={inp}>
            <option value="">Оберіть рахунок...</option>
            {data.accounts.map(a => <option key={a.id} value={a.id}>{a.name} ({fmt(a.balance)} ₴)</option>)}
          </select>
        </div>
        {form.type === 'Transfer' && (
          <div>
            <Lbl>На рахунок</Lbl>
            <select value={form.accountTo} onChange={e => set('accountTo', e.target.value)} style={inp}>
              <option value="">Оберіть рахунок...</option>
              {data.accounts.filter(a => a.name !== form.accountFrom).map(a => <option key={a.id} value={a.name}>{a.name}</option>)}
            </select>
          </div>
        )}
      </div>

      {form.type !== 'Transfer' && (
        <div style={{ marginBottom: 14 }}>
          <Lbl>Категорія</Lbl>
          <select value={form.category} onChange={e => set('category', e.target.value)} style={inp}>
            <option value="">Оберіть категорію...</option>
            {data.categories.map(c => <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>)}
          </select>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 22 }}>
        <div>
          <Lbl>Дата та час</Lbl>
          <input type="datetime-local" value={form.date} onChange={e => set('date', e.target.value)}
            style={{ ...inp, colorScheme: 'dark' }} />
        </div>
        <div>
          <Lbl>Примітка</Lbl>
          <input type="text" placeholder="Необов'язково..." value={form.note}
            onChange={e => set('note', e.target.value)} style={inp} />
        </div>
      </div>

      <button onClick={submit} disabled={!valid || status !== 'idle'} style={{
        width: '100%', padding: 13, borderRadius: 10, border: 'none', cursor: valid ? 'pointer' : 'not-allowed',
        background: status === 'success' ? '#16A34A' : T.accent,
        color: '#fff', fontSize: 15, fontWeight: 600, fontFamily: T.ui,
        opacity: (!valid || status === 'loading') ? 0.45 : 1, transition: 'all 0.2s',
      }}>
        {status === 'success' ? '✓ Збережено' : status === 'loading' ? 'Збереження...' : 'Зберегти транзакцію'}
      </button>
    </Card>
  );
}

// ─── TRANSACTIONS LIST ───────────────────────────────────────────────────────
function Transactions({ data }) {
  return (
    <Card>
      {data.transactions.length === 0
        ? <p style={{ color: T.muted, textAlign: 'center', padding: 40 }}>Транзакцій ще немає</p>
        : data.transactions.map((tx, i) => {
          const info = typeInfo(tx.type);
          return (
            <div key={tx.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: i < data.transactions.length - 1 ? `0.5px solid ${T.border}` : 'none' }}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <div style={{ width: 40, height: 40, borderRadius: 12, background: info.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: info.color, fontSize: 18, flexShrink: 0 }}>
                  {info.sym}
                </div>
                <div>
                  <p style={{ color: T.text, fontSize: 14, fontWeight: 500, margin: 0 }}>
                    {tx.category || (tx.accountTo ? `${tx.accountFrom} → ${tx.accountTo}` : tx.accountFrom)}
                  </p>
                  <p style={{ color: T.muted, fontSize: 12, margin: '3px 0 0' }}>
                    {tx.accountFrom} · {new Date(tx.date).toLocaleString('uk-UA', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                    {tx.note ? ` · ${tx.note}` : ''}
                  </p>
                </div>
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0, marginLeft: 12 }}>
                <p style={{ color: info.color, fontFamily: T.mono, fontSize: 15, fontWeight: 600, margin: '0 0 4px' }}>
                  {info.sym !== '↔' ? info.sym : ''}{tx.amount.toLocaleString()} ₴
                </p>
                <span style={{ fontSize: 11, padding: '2px 7px', borderRadius: 5, background: info.bg, color: info.color }}>{info.label}</span>
              </div>
            </div>
          );
        })
      }
    </Card>
  );
}

// ─── ACCOUNTS ────────────────────────────────────────────────────────────────
function Accounts({ data }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
      {data.accounts.map((acc, i) => (
        <Card key={acc.id} style={{ gridColumn: i === 2 && data.accounts.length === 3 ? 'span 2' : undefined }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
            <div>
              <p style={{ color: T.muted, fontSize: 11, margin: '0 0 3px' }}>{acc.type}</p>
              <p style={{ color: T.text, fontSize: 16, fontWeight: 600, margin: 0 }}>{acc.name}</p>
            </div>
            <span style={{ fontSize: 11, padding: '3px 8px', borderRadius: 6, background: T.accentBg, color: T.accent, border: `0.5px solid ${T.accentBorder}` }}>
              {acc.currency}
            </span>
          </div>
          <p style={{ color: T.text, fontFamily: T.mono, fontSize: 30, fontWeight: 700, margin: '0 0 4px', letterSpacing: '-1px' }}>
            {fmt(acc.balance)}
          </p>
          <p style={{ color: T.muted, fontSize: 12, margin: 0 }}>гривень</p>
        </Card>
      ))}
    </div>
  );
}

// ─── BUDGET ──────────────────────────────────────────────────────────────────
function Budget({ data }) {
  return (
    <div>
      {data.budgets.map(b => {
        const pct = Math.min((b.spent / b.target) * 100, 100);
        const remaining = b.target - b.spent;
        const col = pct > 80 ? T.expense : pct > 50 ? T.warn : T.accent;
        return (
          <Card key={b.id} style={{ marginBottom: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 42, height: 42, borderRadius: 12, background: `${col}14`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>
                  {b.emoji}
                </div>
                <div>
                  <p style={{ color: T.text, fontSize: 15, fontWeight: 600, margin: 0 }}>{b.category}</p>
                  <p style={{ color: T.muted, fontSize: 12, margin: '2px 0 0' }}>квітень 2026</p>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ color: col, fontSize: 20, fontFamily: T.mono, fontWeight: 700, margin: 0 }}>{pct.toFixed(0)}%</p>
                <p style={{ color: T.muted, fontSize: 11, margin: '2px 0 0' }}>{remaining.toLocaleString()} ₴ залишилось</p>
              </div>
            </div>
            <div style={{ height: 6, background: T.surface, borderRadius: 6, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${pct}%`, background: col, borderRadius: 6, transition: 'width 0.6s ease' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10 }}>
              <span style={{ color: T.muted, fontSize: 12 }}>Витрачено: <span style={{ color: T.text, fontFamily: T.mono }}>{b.spent.toLocaleString()} ₴</span></span>
              <span style={{ color: T.muted, fontSize: 12 }}>Ліміт: <span style={{ color: T.text, fontFamily: T.mono }}>{b.target.toLocaleString()} ₴</span></span>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

// ─── CONFIG MODAL ────────────────────────────────────────────────────────────
function ConfigModal({ n8nBase, onSave, onClose }) {
  const [val, setVal] = useState(n8nBase);
  return (
    <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.72)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, borderRadius: 16 }}>
      <Card style={{ width: 380 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <h3 style={{ color: T.text, margin: 0, fontSize: 16, fontFamily: T.ui }}>Підключення до n8n</h3>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: T.muted, cursor: 'pointer', padding: 0, display: 'flex' }}>
            <X size={20} />
          </button>
        </div>
        <p style={{ color: T.secondary, fontSize: 13, lineHeight: 1.6, marginBottom: 14, fontFamily: T.ui }}>
          Введіть базовий URL ваших n8n вебхуків. Необхідні ендпойнти:
        </p>
        <div style={{ background: T.surface, borderRadius: 8, padding: '12px 14px', marginBottom: 16, fontFamily: T.mono, fontSize: 12, color: T.secondary, lineHeight: 2, border: `0.5px solid ${T.border}` }}>
          <span style={{ color: T.accent }}>GET</span>  /transactions<br />
          <span style={{ color: T.accent }}>GET</span>  /accounts<br />
          <span style={{ color: T.accent }}>GET</span>  /categories<br />
          <span style={{ color: T.accent }}>GET</span>  /budgets<br />
          <span style={{ color: T.transfer }}>POST</span> /transaction
        </div>
        <Lbl>Базовий URL</Lbl>
        <input placeholder="https://n8n.yourdomain.com/webhook" value={val}
          onChange={e => setVal(e.target.value)} style={{ ...inp, marginBottom: 16 }} />
        <button onClick={() => { onSave(val); onClose(); }} style={{
          width: '100%', padding: 12, borderRadius: 8, border: 'none',
          background: T.accent, color: '#fff', fontWeight: 600, cursor: 'pointer',
          fontSize: 14, fontFamily: T.ui,
        }}>
          Зберегти та підключити
        </button>
      </Card>
    </div>
  );
}

// ─── APP SHELL ───────────────────────────────────────────────────────────────
const NAV = [
  { id: 'dashboard',    label: 'Дашборд',     Icon: Home },
  { id: 'add',          label: 'Додати',       Icon: Plus },
  { id: 'transactions', label: 'Транзакції',   Icon: List },
  { id: 'accounts',     label: 'Рахунки',      Icon: Wallet },
  { id: 'budget',       label: 'Бюджет',       Icon: Target },
];
const TITLES = { dashboard: 'Дашборд', add: 'Нова транзакція', transactions: 'Транзакції', accounts: 'Рахунки', budget: 'Бюджет' };

export default function App() {
  const [view, setView] = useState('dashboard');
  const [n8nBase, setN8nBase] = useState('');
  const [showConfig, setShowConfig] = useState(false);
  const [data, setData] = useState(MOCK);
  const [loading, setLoading] = useState(false);

  const fetchAll = async (base = n8nBase) => {
    if (!base) return;
    setLoading(true);
    try {
      const [txR, accR, catR, budR] = await Promise.all([
        fetch(`${base}/transactions`).then(r => r.json()),
        fetch(`${base}/accounts`).then(r => r.json()),
        fetch(`${base}/categories`).then(r => r.json()),
        fetch(`${base}/budgets`).then(r => r.json()),
      ]);
      setData({ transactions: txR, accounts: accR, categories: catR, budgets: budR });
    } catch (e) { console.error('n8n fetch error:', e); }
    setLoading(false);
  };

  const handleSaveConfig = (base) => { setN8nBase(base); if (base) fetchAll(base); };

  const submitTx = async (formData) => {
    if (n8nBase) {
      try {
        await fetch(`${n8nBase}/transaction`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });
        await fetchAll();
      } catch (e) { console.error(e); }
    } else {
      setData(d => ({ ...d, transactions: [{ ...formData, id: Date.now() }, ...d.transactions] }));
    }
  };

  const navItem = (active) => ({
    display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px',
    borderRadius: 9, cursor: 'pointer', marginBottom: 3, transition: 'all 0.12s',
    background: active ? T.accentBg : 'transparent',
    color: active ? T.accent : T.secondary,
    border: `0.5px solid ${active ? T.accentBorder : 'transparent'}`,
    fontSize: 13, fontWeight: active ? 500 : 400, fontFamily: T.ui,
    userSelect: 'none',
  });

  return (
    <div style={{ display: 'flex', height: 640, background: T.bg, borderRadius: 16, overflow: 'hidden', fontFamily: T.ui, color: T.text, position: 'relative' }}>

      {/* Sidebar */}
      <aside style={{ width: 196, flexShrink: 0, padding: '22px 12px', borderRight: `0.5px solid ${T.border}`, display: 'flex', flexDirection: 'column', background: T.surface }}>
        <div style={{ marginBottom: 26, paddingLeft: 4 }}>
          <p style={{ color: T.accent, fontSize: 18, fontFamily: T.mono, fontWeight: 700, margin: '0 0 2px', letterSpacing: '-0.5px' }}>₴ Finance</p>
          <p style={{ color: T.muted, fontSize: 11, margin: 0 }}>Mazur · Nazar</p>
        </div>
        {NAV.map(({ id, label, Icon }) => (
          <div key={id} style={navItem(view === id)} onClick={() => setView(id)}>
            <Icon size={15} />
            {label}
          </div>
        ))}
        <div style={{ flex: 1 }} />
        <div style={{ ...navItem(false), marginBottom: 8 }} onClick={() => setShowConfig(true)}>
          <Settings size={15} /> n8n
        </div>
        {!n8nBase && (
          <div style={{ padding: '8px 12px', borderRadius: 8, background: T.warnBg, border: `0.5px solid ${T.warnBorder}` }}>
            <p style={{ color: T.warn, fontSize: 11, margin: 0, lineHeight: 1.5 }}>⚠ Демо-режим<br />Налаштуйте n8n URL</p>
          </div>
        )}
      </aside>

      {/* Main */}
      <main style={{ flex: 1, overflow: 'auto', padding: '22px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 style={{ color: T.text, fontSize: 17, fontWeight: 600, margin: 0 }}>{TITLES[view]}</h2>
          {n8nBase && (
            <button onClick={() => fetchAll()} style={{ background: 'transparent', border: `0.5px solid ${T.border}`, borderRadius: 7, padding: '5px 11px', color: T.secondary, cursor: 'pointer', fontSize: 12, display: 'flex', alignItems: 'center', gap: 6, fontFamily: T.ui }}>
              <RefreshCw size={12} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} /> Оновити
            </button>
          )}
        </div>
        {view === 'dashboard'    && <Dashboard data={data} />}
        {view === 'add'          && <AddTx data={data} onSubmit={submitTx} />}
        {view === 'transactions' && <Transactions data={data} />}
        {view === 'accounts'     && <Accounts data={data} />}
        {view === 'budget'       && <Budget data={data} />}
      </main>

      {showConfig && <ConfigModal n8nBase={n8nBase} onSave={handleSaveConfig} onClose={() => setShowConfig(false)} />}

      <style>{`
        * { box-sizing: border-box; }
        input[type=number]::-webkit-outer-spin-button,
        input[type=number]::-webkit-inner-spin-button { -webkit-appearance: none; }
        select option { background: #0C1828; color: #E2E8F0; }
        @keyframes spin { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #1E3A5F; border-radius: 4px; }
      `}</style>
    </div>
  );
}
