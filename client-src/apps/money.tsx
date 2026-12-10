import { memo, useCallback, useMemo, useState } from "react";
import { ActBtn, Card, Meter, SearchBox, SectionTitle, ShowMore, SubNav, fmt, fmtPrice, fmtQty, useGame, useSubView } from "../ui";
import type { MarketAsset } from "../snap";

function SparkSvg({ pts, up }: { pts: string; up: boolean }) {
  if (!pts) return null;
  return (
    <svg width="96" height="28" aria-hidden="true" style={{ display: "block" }}>
      <polyline points={pts} fill="none" stroke={up ? "var(--accent)" : "var(--red)"} strokeWidth="1.6" />
    </svg>
  );
}

// One market row, memoized on VALUES (not object identity): the 2.5s state
// poll hands back a fresh snapshot object every time, and re-rendering every
// row on every poll repaints the list mid-flick — the iOS double-print ghost
// the rendering law exists to kill. With value props, an unchanged row does
// not re-render at all, and the tile is paint-contained so a row that does
// change repaints only itself.
const AssetRow = memo(function AssetRow(props: {
  sym: string; name: string; kind: string; ownerId?: number; meId: number;
  price: number; open: number; histKey: string; dead?: boolean;
  posQty?: number; posAvg?: number; selected: boolean; onSelect: (sym: string) => void;
}) {
  const pts = useMemo(() => {
    const h = props.histKey ? props.histKey.split(",").map(Number) : [];
    if (h.length < 2) return "";
    const min = Math.min(...h), max = Math.max(...h);
    const range = max - min || 1;
    return h.map((v, i) => `${(i / (h.length - 1)) * 96},${26 - ((v - min) / range) * 22}`).join(" ");
  }, [props.histKey]);
  const chg = props.open ? ((props.price - props.open) / props.open) * 100 : 0;
  return (
    <button type="button" className="w-full text-left" onClick={() => props.onSelect(props.sym)} aria-label={`Select ${props.sym}`}>
      <div className="flex items-center gap-2 rounded-xl px-3 py-2" style={{ background: props.selected ? "var(--surface2)" : "var(--surface)", border: "1px solid var(--border)", contain: "layout paint" }}>
        <div className="flex-1">
          <p className="text-sm font-semibold">{props.sym} <span className="font-normal" style={{ color: "var(--dim)" }}>{props.name}{props.kind === "coin" ? (props.ownerId === props.meId ? " · yours" : " · player coin") : ""}</span></p>
          {props.posQty !== undefined && <p className="text-[11px]" style={{ color: "var(--dim)" }}>You hold {fmtQty(props.posQty)} @ avg {fmtPrice(props.posAvg ?? 0)}</p>}
          {props.dead && <p className="text-[11px]" style={{ color: "var(--red)" }}>RUGGED — dead coin</p>}
        </div>
        <SparkSvg pts={pts} up={chg >= 0} />
        <div className="w-24 text-right">
          <p className="font-mono text-sm">{fmtPrice(props.price)}</p>
          <p className="font-mono text-[11px]" style={{ color: chg >= 0 ? "var(--accent)" : "var(--red)" }}>{chg >= 0 ? "+" : ""}{chg.toFixed(1)}%</p>
        </div>
      </div>
    </button>
  );
});

// One loan row, memoized on VALUES — Bank's list rows get the same
// rendering-law treatment as Markets: an unchanged row does not re-render
// (and repaint) when the 2.5s poll hands back a fresh snapshot.
const LoanRow = memo(function LoanRow(props: { id: number; dir: string; otherName: string; amount: number; dueDay: number }) {
  return (
    <Card style={{ contain: "layout paint" }}>
      <p className="text-sm">
        {props.dir === "pending" && <><b>{props.otherName}</b> offers you a loan: repay <b>{fmt(props.amount)}</b> by Day {props.dueDay}.</>}
        {props.dir === "owe" && <>You owe <b>{props.otherName}</b> <b>{fmt(props.amount)}</b> by Day {props.dueDay}. Defaulting burns cred.</>}
        {props.dir === "owed" && <><b>{props.otherName}</b> owes you <b>{fmt(props.amount)}</b> by Day {props.dueDay}.</>}
      </p>
      {props.dir === "pending" && <div className="mt-2 flex gap-2"><ActBtn kind="loanRespond" args={{ loanId: props.id, accept: true }}>Accept</ActBtn><ActBtn kind="loanRespond" args={{ loanId: props.id, accept: false }} color="var(--surface2)">Decline</ActBtn></div>}
      {props.dir === "owe" && <div className="mt-2"><ActBtn kind="loanRepay" args={{ loanId: props.id }}>Repay {fmt(props.amount)}</ActBtn></div>}
    </Card>
  );
});

export function BankApp() {
  const { snap, act } = useGame();
  const me = snap.me.state;
  const others = snap.players.filter((p) => p.id !== snap.me.id);
  const [toId, setToId] = useState(others[0]?.id ?? 0);
  const [amount, setAmount] = useState("");
  const [via, setVia] = useState("bank");
  const [loanTo, setLoanTo] = useState(others[0]?.id ?? 0);
  const [loanAmt, setLoanAmt] = useState("");
  const [loanDays, setLoanDays] = useState("3");
  const [view, setView] = useSubView("bank", "overview", ["overview", "send", "loans"] as const);
  const offshoreTotal = me.offshore.caymans + me.offshore.panama + me.offshore.dubai + (me.offshore.okafor ?? 0);
  const portfolioValue = Object.entries(me.portfolio).reduce((s, [sym, pos]) => s + pos.qty * (snap.world.market[sym]?.price ?? 0), 0)
    + Object.entries(me.shorts).reduce((s, [sym, sh]) => s + sh.margin + (sh.entry - (snap.world.market[sym]?.price ?? sh.entry)) * sh.qty, 0);

  return (
    <div>
      <SubNav label="Bank sections" value={view} onChange={setView}
        options={[
          { id: "overview", label: "🏦 Overview" },
          { id: "send", label: "💸 Send money" },
          { id: "loans", label: "🤝 Loans", badge: me.loans.length },
        ]} />
      {view === "overview" && (
      <Card>
        <p className="text-xs" style={{ color: "var(--dim)" }}>{snap.meta.banks.find((b) => b.id === me.profile.bankId)?.name} — {snap.meta.banks.find((b) => b.id === me.profile.bankId)?.perk}</p>
        <p className="mt-1 font-mono text-3xl font-bold">{fmt(me.balance)}</p>
        <div className="mt-2 grid grid-cols-3 gap-2 text-center text-xs" style={{ color: "var(--dim)" }}>
          <div>Offshore<br /><span className="font-mono text-sm" style={{ color: "var(--text)" }}>{fmt(offshoreTotal)}</span></div>
          <div>Portfolio<br /><span className="font-mono text-sm" style={{ color: "var(--text)" }}>{fmt(portfolioValue)}</span></div>
          <div>Net worth<br /><span className="font-mono text-sm" style={{ color: "var(--accent)" }}>{fmt(snap.me.netWorth)}</span></div>
        </div>
        {me.status === "fugitive" && <p className="mt-2 text-sm" style={{ color: "var(--red)" }}>Account frozen — the feds flagged it the hour you ran. Offshore still answers.</p>}
        <p className="mt-3 text-xs" style={{ color: "var(--dim)" }}>
          Moving money: bank wire 1% · Cash App free · laundry 5% · Panama offshore 2.5%. Send money and Loans live in the groups above.
        </p>
      </Card>
      )}
      {view === "send" && (<>
      <SectionTitle>Send money to an operator</SectionTitle>
      <Card>
        <p className="text-xs" style={{ color: "var(--dim)" }}>Bank wires cost 1% (Cash App is free) and leave a clean trail. Laundry transfers cost 5% and raise eyebrows — but they're how bribes and bail really move.</p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <select aria-label="Transfer recipient" className="rounded-xl px-2 py-2 text-sm" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }} value={toId} onChange={(e) => setToId(Number(e.target.value))}>
            {others.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <select aria-label="Transfer route" className="rounded-xl px-2 py-2 text-sm" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }} value={via} onChange={(e) => setVia(e.target.value)}>
            <option value="bank">{me.profile.bankId === "cashapp" ? "Cash App (free)" : "Bank wire (1%)"}</option>
            <option value="laundry">Through the laundry (5%)</option>
          </select>
        </div>
        {(() => {
          // The Send button tells the truth: green only when the form can
          // actually submit (a recipient exists, the amount is a positive
          // number the balance covers). Dimmed and inert otherwise — in a
          // solo room, with an empty field, with a bad amount, in any state.
          const amt = Number(amount);
          const fee = via === "laundry" ? Math.round(amt * 0.05) : me.profile.bankId === "cashapp" ? 0 : Math.round(amt * 0.01);
          const canSend = others.length > 0 && toId > 0 && amount.trim() !== "" && Number.isInteger(amt) && amt >= 1 && amt + fee <= me.balance;
          return (
            <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (canSend) { void act("transfer", { toId, amount: amt, via }); setAmount(""); } }}>
              <input aria-label="Transfer amount" type="number" min={1} className="flex-1 rounded-xl px-3 py-2 text-sm" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount" />
              <button type="submit" disabled={!canSend} className="rounded-xl px-3 py-2 text-sm font-semibold disabled:opacity-40" style={{ background: "var(--accent-dim)", border: "1px solid var(--border)" }}>Send</button>
            </form>
          );
        })()}
        {others.length === 0 && <p className="mt-2 text-sm" style={{ color: "var(--dim)" }}>Solo room — transfers unlock when partners join.</p>}
      </Card>
      </>)}
      {view === "loans" && (<>
      <SectionTitle>Loans — written terms</SectionTitle>
      <div className="space-y-2">
        {me.loans.map((l) => (
          <LoanRow key={l.id} id={l.id} dir={l.dir} otherName={l.otherName} amount={l.amount} dueDay={l.dueDay} />
        ))}
        {others.length > 0 && (
          <Card>
            <div className="grid grid-cols-3 gap-2">
              <select aria-label="Loan borrower" className="rounded-xl px-2 py-2 text-sm" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }} value={loanTo} onChange={(e) => setLoanTo(Number(e.target.value))}>
                {others.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
              <input aria-label="Loan amount" type="number" min={10} className="rounded-xl px-2 py-2 text-sm" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }} value={loanAmt} onChange={(e) => setLoanAmt(e.target.value)} placeholder="Amount" />
              <input aria-label="Loan due in days" type="number" min={1} max={14} className="rounded-xl px-2 py-2 text-sm" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }} value={loanDays} onChange={(e) => setLoanDays(e.target.value)} placeholder="Days" />
            </div>
            <button type="button" className="mt-2 w-full rounded-xl px-3 py-2 text-sm font-semibold disabled:opacity-40" style={{ background: "var(--accent-dim)", border: "1px solid var(--border)" }}
              disabled={!loanAmt || !loanTo} onClick={() => { void act("loanOffer", { toId: loanTo, amount: Number(loanAmt), dueDays: Number(loanDays) }); setLoanAmt(""); }}>
              Offer loan (10% on top, in writing)
            </button>
          </Card>
        )}
        {me.loans.length === 0 && others.length === 0 && (
          <Card><p className="text-sm" style={{ color: "var(--dim)" }}>No loans, and nobody to lend to — solo room. Loans unlock when partners join.</p></Card>
        )}
      </div>
      </>)}
    </div>
  );
}

export function OffshoreApp() {
  const { snap, act } = useGame();
  const me = snap.me.state;
  const [jur, setJur] = useState("panama");
  const [amount, setAmount] = useState("");
  const [view, setView] = useSubView("offshore", "accounts", ["accounts", "chain"] as const);
  const info = snap.meta.jurisdictions[jur]!;
  return (
    <div>
      <SubNav label="Offshore sections" value={view} onChange={setView}
        options={[{ id: "accounts", label: "🌍 Accounts & moves" }, { id: "chain", label: "🧺 Laundry chain" }]} />
      {view === "accounts" && (<>
      <Card>
        <p className="text-sm">Offshore money <b>survives seizures</b> — the feds can't take what they can't reach. But moving it has fees and scrutiny, and the task force watches the <b>day's total movement</b>, not the pieces. Slicing $5,000 into little hops still reads as $5,000.</p>
        <p className="mt-2 text-xs" style={{ color: "var(--dim)" }}>Moved today: <span className="font-mono" style={{ color: me.movedToday > 5000 ? "var(--red)" : "var(--text)" }}>{fmt(me.movedDay === snap.world.day ? me.movedToday : 0)}</span> · over $5,000 in a day trips the structuring flag</p>
      </Card>
      <div className="mt-3 space-y-2">
        {Object.entries(snap.meta.jurisdictions).map(([key, j]) => (
          <button key={key} type="button" className="w-full text-left" onClick={() => setJur(key)} aria-label={`Select ${j.name}`}>
            <Card style={{ borderColor: jur === key ? "var(--accent)" : "var(--border)" }}>
              <div className="flex items-baseline justify-between">
                <p className="font-semibold">{j.name}</p>
                <span className="font-mono">{fmt(me.offshore[key as keyof typeof me.offshore])}</span>
              </div>
              <p className="text-xs" style={{ color: "var(--dim)" }}>Fee {(j.fee * 100).toFixed(1)}% · scrutiny {j.scrutiny.toFixed(2)} · {j.speed}</p>
            </Card>
          </button>
        ))}
      </div>
      <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (amount) { void act("offshoreMove", { jurisdiction: jur, amount: Number(amount), dir: "out" }); setAmount(""); } }}>
        <input aria-label="Amount to move offshore" type="number" min={10} className="flex-1 rounded-xl px-3 py-2 text-sm" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder={`Amount → ${info.name}`} />
        <button type="submit" className="rounded-xl px-3 py-2 text-sm font-semibold" style={{ background: "var(--accent-dim)", border: "1px solid var(--border)" }}>Move out</button>
      </form>
      <div className="mt-2 flex gap-2">
        <ActBtn kind="offshoreMove" args={{ jurisdiction: jur, amount: 500, dir: "in" }} color="var(--surface2)">Bring $500 back</ActBtn>
        <ActBtn kind="offshoreMove" args={{ jurisdiction: jur, amount: Math.floor(me.offshore[jur as keyof typeof me.offshore] ?? 0), dir: "in" }} color="var(--surface2)">Bring it all back</ActBtn>
      </div>
      <p className="mt-3 text-xs" style={{ color: "var(--dim)" }}>Route planner: Panama is cheap but lands next morning; Dubai is pricey, slow, and quiet; the Caymans sit between. Okafor Private Banking is cheapest and instant — ask yourself why a bank would be both. Every hop is a risk decision.</p>
      {me.pendingOffshore.length > 0 && (
        <Card style={{ marginTop: 12, borderColor: "var(--amber)" }}>
          <p className="text-sm font-semibold">⏳ In the pipe</p>
          {me.pendingOffshore.map((p, i) => <p key={i} className="text-sm" style={{ color: "var(--dim)" }}>{fmt(p.amount)} → {snap.meta.jurisdictions[p.jur]?.name ?? p.jur} · lands Day {p.landDay}</p>)}
        </Card>
      )}
      </>)}
      {view === "chain" && (<>
      <SectionTitle>Laundry chain — one tap, three hops</SectionTitle>
      <Card>
        <p className="text-xs" style={{ color: "var(--dim)" }}>Bank → KVN → Caymans in one motion. Each hop takes its fee and leaves its own paper trail; the chain is convenient, not invisible.</p>
        <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); const el = (e.currentTarget.elements.namedItem("chainAmt") as HTMLInputElement); if (el?.value) { void act("laundryChain", { amount: Number(el.value) }); el.value = ""; } }}>
          <input name="chainAmt" aria-label="Laundry chain amount" type="number" min={50} className="flex-1 rounded-xl px-3 py-2 text-sm" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }} placeholder="Amount to run the chain" />
          <button type="submit" className="rounded-xl px-3 py-2 text-sm font-semibold" style={{ background: "var(--accent-dim)", border: "1px solid var(--border)" }}>Run chain</button>
        </form>
      </Card>
      </>)}
    </div>
  );
}

export function MarketsApp() {
  const { snap, act } = useGame();
  const me = snap.me.state;
  const [sel, setSel] = useState<string>("BTCN");
  const [buyAmt, setBuyAmt] = useState("");
  const [sellQty, setSellQty] = useState("");
  const [shortQty, setShortQty] = useState("");
  const [alertPrice, setAlertPrice] = useState("");
  const [limitPrice, setLimitPrice] = useState("");
  const [limitQty, setLimitQty] = useState("");
  const [coinName, setCoinName] = useState("");
  const [coinSym, setCoinSym] = useState("");
  const [coinSeed, setCoinSeed] = useState("");
  const [view, setView] = useSubView("markets", "board", ["board", "trade", "coin"] as const);
  const [query, setQuery] = useState("");
  const [kindFilter, setKindFilter] = useState<"all" | "stock" | "crypto" | "mine">("all");
  const [assetCap, setAssetCap] = useState(10);
  const assets = Object.values(snap.world.market);
  const visibleAssets = assets.filter((a) => {
    const needle = query.trim().toLowerCase();
    if (needle && !`${a.sym} ${a.name}`.toLowerCase().includes(needle)) return false;
    if (kindFilter === "stock") return a.kind === "stock";
    if (kindFilter === "crypto") return a.kind === "crypto";
    if (kindFilter === "mine") return (me.portfolio[a.sym]?.qty ?? 0) > 0 || a.ownerId === snap.me.id;
    return true;
  });
  const selectAsset = useCallback((sym: string) => { setSel(sym); setView("trade"); }, [setView]);
  const asset: MarketAsset | undefined = snap.world.market[sel] ?? assets[0];
  const myCoin = me.coinSym ? snap.world.market[me.coinSym] : null;

  return (
    <div>
      <SubNav label="Markets sections" value={view} onChange={setView}
        options={[
          { id: "board", label: "📈 Board" },
          { id: "trade", label: `💱 Trade ${asset?.sym ?? ""}`.trim() },
          { id: "coin", label: "🪙 Your coin" },
        ]} />
      {view === "board" && (<>
      <p className="text-xs" style={{ color: "var(--dim)" }}>One market for the whole room — the price you see is the price your partners see. Stocks keep market hours (9:30–4:00, frozen on weekends); crypto trades all night and gaps while you sleep.</p>
      {(() => {
        const minute = snap.world.clockMin % 720;
        const stocksOpen = !snap.world.weekend && minute >= 30 && minute <= 420;
        return <p className="mt-1 text-xs font-semibold" style={{ color: stocksOpen ? "var(--accent)" : "var(--amber)" }}>{stocksOpen ? "🟢 Stock market OPEN" : "🌙 Stock market CLOSED — orders rest, crypto still trades"} · Earnings this season: {snap.meta.corps.map((c) => { const ed = snap.world.corps[c.id]?.earningsDay ?? 99; return ed >= 90 ? null : `${c.stockSym} on season day ${ed}`; }).filter(Boolean).join(" · ") || "none left"}</p>;
      })()}
      <div className="mt-3">
        <SearchBox label="Search markets" value={query}
          onChange={(v) => { setQuery(v); setAssetCap(10); }} placeholder="Search by ticker or name…" />
      </div>
      <div className="mb-2 flex flex-wrap gap-1.5" role="group" aria-label="Market filter">
        {([["all", "All"], ["stock", "Stocks"], ["crypto", "Crypto"], ["mine", "Mine"]] as const).map(([k, label]) => (
          <button key={k} type="button" aria-pressed={kindFilter === k}
            className="rounded-full px-3 py-1.5 text-xs font-semibold"
            style={{ background: kindFilter === k ? "var(--accent-dim)" : "var(--surface)", border: "1px solid var(--border)", color: "var(--text)" }}
            onClick={() => { setKindFilter(k); setAssetCap(10); }}>{label}</button>
        ))}
      </div>
      <div className="space-y-1.5">
        {visibleAssets.slice(0, assetCap).map((a) => {
          const pos = me.portfolio[a.sym];
          return (
            <AssetRow key={a.sym} sym={a.sym} name={a.name} kind={a.kind} ownerId={a.ownerId} meId={snap.me.id}
              price={a.price} open={a.open} histKey={a.history.join(",")} dead={a.dead}
              posQty={pos?.qty} posAvg={pos?.avg} selected={sel === a.sym} onSelect={selectAsset} />
          );
        })}
        {visibleAssets.length === 0 && (
          <p className="text-sm" style={{ color: "var(--dim)" }}>
            {kindFilter === "mine" && !query.trim() ? "You don't hold anything yet — buy from the Trade group." : `Nothing on the board matches "${query.trim()}".`}
          </p>
        )}
      </div>
      <ShowMore shown={Math.min(assetCap, visibleAssets.length)} total={visibleAssets.length} noun="assets"
        onMore={() => setAssetCap((n) => n + 10)} />
      <p className="mt-2 text-xs" style={{ color: "var(--dim)" }}>Tap an asset to trade it.</p>
      </>)}
      {view === "trade" && (<>
      {asset && (
        <Card style={{ marginTop: 12 }}>
          <p className="font-semibold">{asset.name} ({asset.sym})</p>
          <p className="text-xs" style={{ color: "var(--dim)" }}>Day range {fmtPrice(asset.low)} – {fmtPrice(asset.high)} · {asset.kind}{asset.kind === "coin" && asset.hype !== undefined ? ` · hype ${Math.round(asset.hype)} · pool ${fmt(asset.pool ?? 0)}` : ""}</p>
          <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (buyAmt) { void act("marketBuy", { sym: asset.sym, amount: Number(buyAmt) }); setBuyAmt(""); } }}>
            <input aria-label="Buy amount in dollars" type="number" min={10} className="flex-1 rounded-xl px-3 py-2 text-sm" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }} value={buyAmt} onChange={(e) => setBuyAmt(e.target.value)} placeholder="Buy $…" />
            <button type="submit" className="rounded-xl px-3 py-2 text-sm font-semibold" style={{ background: "var(--accent-dim)", border: "1px solid var(--border)" }}>Buy</button>
          </form>
          <div className="mt-2 flex gap-2">
            <input aria-label="Sell quantity" type="number" min={0} className="flex-1 rounded-xl px-3 py-2 text-sm" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }} value={sellQty} onChange={(e) => setSellQty(e.target.value)} placeholder="Sell qty" />
            <ActBtn kind="marketSell" args={{ sym: asset.sym, qty: Number(sellQty || 0) }} color="var(--surface2)">Sell</ActBtn>
            <ActBtn kind="marketSell" args={{ sym: asset.sym, all: true }} color="var(--surface2)">Sell all</ActBtn>
          </div>
          <div className="mt-2 flex gap-2">
            <input aria-label="Short quantity" type="number" min={0} className="flex-1 rounded-xl px-3 py-2 text-sm" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }} value={shortQty} onChange={(e) => setShortQty(e.target.value)} placeholder="Short qty (50% margin)" />
            {me.shorts[asset.sym]
              ? <ActBtn kind="shortClose" args={{ sym: asset.sym }} color="#3f1d1d">Close short ({fmt((me.shorts[asset.sym]!.entry - asset.price) * me.shorts[asset.sym]!.qty)})</ActBtn>
              : <ActBtn kind="shortOpen" args={{ sym: asset.sym, qty: Number(shortQty || 0) }} color="var(--surface2)">Short it</ActBtn>}
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <div className="flex gap-1">
              <input aria-label="Alert price" type="number" min={0} className="w-full rounded-xl px-2 py-2 text-sm" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }} value={alertPrice} onChange={(e) => setAlertPrice(e.target.value)} placeholder="Alert $" />
              <ActBtn kind="setAlert" args={{ sym: asset.sym, dir: Number(alertPrice) >= asset.price ? "above" : "below", price: Number(alertPrice || 0) }} color="var(--surface2)">Alert</ActBtn>
            </div>
            <div className="flex gap-1">
              <input aria-label="Limit order quantity" type="number" min={0} className="w-full rounded-xl px-2 py-2 text-sm" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }} value={limitQty} onChange={(e) => setLimitQty(e.target.value)} placeholder="Qty" />
              <input aria-label="Limit order price" type="number" min={0} className="w-full rounded-xl px-2 py-2 text-sm" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }} value={limitPrice} onChange={(e) => setLimitPrice(e.target.value)} placeholder="Limit $" />
              <ActBtn kind="addLimit" args={{ sym: asset.sym, side: "buy", qty: Number(limitQty || 0), price: Number(limitPrice || 0) }} color="var(--surface2)">Resting buy</ActBtn>
            </div>
          </div>
          {(me.alerts.length > 0 || me.limitOrders.length > 0) && (
            <div className="mt-2 space-y-1">
              {me.limitOrders.map((o) => <p key={o.id} className="flex justify-between text-xs" style={{ color: "var(--dim)" }}><span>Limit {o.side} {o.qty} {o.sym} @ {fmtPrice(o.price)}</span><button type="button" style={{ color: "var(--red)" }} onClick={() => void act("cancelOrder", { id: o.id })}>cancel</button></p>)}
              {me.alerts.map((o) => <p key={o.id} className="flex justify-between text-xs" style={{ color: "var(--dim)" }}><span>Alert {o.sym} {o.dir} {fmtPrice(o.price)}</span><button type="button" style={{ color: "var(--red)" }} onClick={() => void act("cancelOrder", { id: o.id })}>cancel</button></p>)}
            </div>
          )}
        </Card>
      )}

      </>)}
      {view === "coin" && (<>
      <SectionTitle>Coin launchpad</SectionTitle>
      {!me.coinSym ? (
        <Card>
          <p className="text-sm" style={{ color: "var(--dim)" }}>Launch your own coin into the shared market. Price runs on hype — shill it in the group chat, watch partners buy in. Exits pay from the real liquidity pool. Rug-pulling pays 92% of the pool and puts your name on an SEC thread.</p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            <input aria-label="Coin name" className="rounded-xl px-2 py-2 text-sm" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }} value={coinName} onChange={(e) => setCoinName(e.target.value)} placeholder="Name" maxLength={24} />
            <input aria-label="Coin ticker" className="rounded-xl px-2 py-2 text-sm uppercase" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }} value={coinSym} onChange={(e) => setCoinSym(e.target.value)} placeholder="TICK" maxLength={5} />
            <input aria-label="Coin seed in dollars" type="number" min={100} className="rounded-xl px-2 py-2 text-sm" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }} value={coinSeed} onChange={(e) => setCoinSeed(e.target.value)} placeholder="Seed $" />
          </div>
          <button type="button" className="mt-2 w-full rounded-xl px-3 py-2 text-sm font-semibold disabled:opacity-40" style={{ background: "var(--accent-dim)", border: "1px solid var(--border)" }}
            disabled={!coinName.trim() || !coinSym.trim() || !coinSeed} onClick={() => { void act("launchCoin", { name: coinName, sym: coinSym, seed: Number(coinSeed) }); setCoinName(""); setCoinSym(""); setCoinSeed(""); }}>
            Launch the coin
          </button>
        </Card>
      ) : myCoin ? (
        <Card>
          <div className="flex items-baseline justify-between">
            <p className="font-semibold">{myCoin.name} ({myCoin.sym})</p>
            <span className="font-mono">{fmtPrice(myCoin.price)}</span>
          </div>
          <div className="mt-2"><Meter label="Hype" value={myCoin.hype ?? 0} color="var(--amber)" /></div>
          <p className="mt-1 text-xs" style={{ color: "var(--dim)" }}>Liquidity pool {fmt(myCoin.pool ?? 0)} — that's the real money exits pay from. Paper value is a story; the pool is the truth.</p>
          <div className="mt-1 text-xs" style={{ color: "var(--dim)" }}>
            <p className="font-semibold" style={{ color: "var(--text)" }}>Who holds {myCoin.sym}:</p>
            <p>You: {fmtQty(me.portfolio[myCoin.sym]?.qty ?? 0)}</p>
            {snap.players.filter((p) => p.id !== snap.me.id).map((p) => <p key={p.id}>{p.name}: {p.holdsMyCoin > 0 ? `${fmtQty(p.holdsMyCoin)} — a rug burns their stance, permanently` : "not holding"}</p>)}
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            <ActBtn kind="coinShill">Shill it in the group chat</ActBtn>
            <ActBtn kind="coinSell" args={{ all: true }} color="var(--surface2)">Sell my stake (partial exit)</ActBtn>
            <ActBtn kind="rugPull" color="#3f1d1d" confirmText="Tap again to RUG PULL — holders wiped, SEC thread opens">Rug pull it</ActBtn>
          </div>
        </Card>
      ) : null}
      </>)}
    </div>
  );
}
