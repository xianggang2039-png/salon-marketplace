"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Power, Car, MapPin, Play, CheckCircle2, Clock, Home, Store, Banknote, Navigation, Hand, Timer, AlertTriangle, Package, BellRing } from "lucide-react";
import { useLang } from "@/components/LangProvider";
import DashShell from "@/components/DashShell";
import Chat from "@/components/Chat";
import Radio from "@/components/Radio";
import { Avatar, Empty, ImageUpload, Modal, MultiImageUpload, Stat, StatusBadge, WaButton } from "@/components/ui";
import { enablePush } from "@/components/NotificationCenter";
import { toast } from "@/components/dialog";
import { aed, fmtDate, post, r2, todayDubai } from "@/lib/utils";
import StockScanner from "@/components/StockScanner";
import { MovementLog, RequisitionForm, RequisitionList, type Movement, type Requisition } from "@/components/StockRecords";
import type { PublicUser } from "@/lib/auth";
import PhoneInput from "@/components/PhoneInput";

type Item = { id: number; name: string; nameZh: string; price: number; duration: number; status: string; startedAt: Date | null; completedAt: Date | null };
type Job = { id: number; code: string; type: string; status: string; date: string; time: string; address: string; area: string; notes: string; total: number; cardPaid: number; paid: boolean; paymentMethod: string; cashCollected: number; staffCommission: number; subtotal: number; homeFee: number; discount: number; completedAt: Date | null; items: Item[]; customer: { id: number; name: string; phone: string; avatar: string; notes: string; tier: string } | null };
type Inv = { id: number; name: string; sku: string; unit: string; stock: number; warehouseId: number; minStock: number; cost: number; warehouse: string };

function ItemTimer({ it }: { it: Item }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const i = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(i); }, []);
  if (!it.startedAt) return null;
  const left = it.duration * 60 - Math.floor((now - new Date(it.startedAt).getTime()) / 1000);
  const over = left < 0;
  const a = Math.abs(left);
  return <span className={`font-mono text-sm px-2 py-0.5 rounded ${over ? "bg-rose text-white" : "bg-emerald-50 text-emerald-700"}`}>{over ? "+" : ""}{String(Math.floor(a / 60)).padStart(2, "0")}:{String(a % 60).padStart(2, "0")}</span>;
}

export default function StaffClient(props: { tab: string; user: PublicUser; partnerName: string; shift: { clockIn: string; auto: boolean } | null; mine: Job[]; open: Job[]; done: Job[]; attendance: { id: number; clockIn: string; clockOut: string | null; auto: boolean }[]; inventory: Inv[]; warehouses: { id: number; name: string }[]; requests: Requisition[]; moves: Movement[] }) {
  const { t, lang } = useLang();
  const router = useRouter();
  const { user, shift } = props;
  const [finish, setFinish] = useState<Job | null>(null);
  const [cash, setCash] = useState("");
  const [busy, setBusy] = useState(false);
  const [prof, setProf] = useState({ avatar: user.avatar, bio: user.bio, phone: user.phone, title: user.title, photos: user.photos || "[]", showOnHome: user.showOnHome !== false });
  const [sh, setSh] = useState({ autoShift: user.autoShift, workStart: user.workStart, workEnd: user.workEnd });
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const i = setInterval(() => { setNow(Date.now()); }, 30000); const r = setInterval(() => router.refresh(), 30000); return () => { clearInterval(i); clearInterval(r); }; }, [router]);

  const act = async (body: Record<string, unknown>) => { setBusy(true); const r = await post("/api/staff", body); setBusy(false); if (!r.ok) toast(r.error, "err"); else toast(t("Updated ✓", "已更新 ✓"), "ok"); router.refresh(); return r; };
  const nm = (i: Item) => (lang === "zh" && i.nameZh ? i.nameZh : i.name);
  const today = todayDubai();
  const doneToday = props.done.filter((b) => b.completedAt && new Date(new Date(b.completedAt).getTime() + 4 * 3600000).toISOString().slice(0, 10) === today);
  const month = today.slice(0, 7);
  const doneMonth = props.done.filter((b) => b.completedAt && new Date(new Date(b.completedAt).getTime() + 4 * 3600000).toISOString().slice(0, 7) === month);
  const sum = (a: Job[], f: (b: Job) => number) => r2(a.reduce((s, b) => s + f(b), 0));
  const base = (b: Job) => b.subtotal + b.homeFee - b.discount;
  const hoursOn = shift ? ((now - new Date(shift.clockIn).getTime()) / 3600000).toFixed(1) : "0";

  const byDay = new Map<string, { n: number; svc: number; rev: number; com: number; cash: number }>();
  props.done.forEach((b) => {
    const d = new Date(new Date(b.completedAt!).getTime() + 4 * 3600000).toISOString().slice(0, 10);
    const x = byDay.get(d) || { n: 0, svc: 0, rev: 0, com: 0, cash: 0 };
    x.n++; x.svc += b.items.length; x.rev += base(b); x.com += b.staffCommission; x.cash += b.cashCollected;
    byDay.set(d, x);
  });

  const JobCard = ({ b, openJob }: { b: Job; openJob?: boolean }) => {
    const allDone = b.items.every((i) => i.status === "done");
    const due = r2(b.total - b.cardPaid);
    return (
      <div className={`card overflow-hidden ${b.type === "home" ? "border-l-4 border-l-gold" : ""}`}>
        <div className="p-5">
          <div className="flex flex-wrap justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap"><span className="font-mono text-xs tracking-widest text-stone-400">{b.code}</span><StatusBadge s={b.status} />{b.type === "home" ? <span className="chip bg-ink text-white"><Home size={10} />{t("HOME", "上门")}</span> : <span className="chip bg-cream"><Store size={10} />{t("Salon", "到店")}</span>}</div>
            <div className="text-right"><div className="font-display text-2xl">{b.date === today ? t("Today", "今天") : b.date} · {b.time}</div></div>
          </div>
          {b.customer && (
            <div className="flex items-center gap-3 mt-4">
              <Avatar src={b.customer.avatar} name={b.customer.name} size={40} />
              <div className="flex-1 min-w-0"><div className="font-medium">{b.customer.name} <span className="chip bg-gold/10 text-gold-dark ml-1">{b.customer.tier}</span></div>{b.customer.notes && <div className="text-xs text-stone-500 truncate">📝 {b.customer.notes}</div>}</div>
              {!openJob && <WaButton phone={b.customer.phone} small text={`Hi ${b.customer.name}, this is ${user.name} from Lumière about booking ${b.code}.`} />}
            </div>
          )}
          {b.type === "home" && (
            <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${b.address}, ${b.area}, Dubai`)}`} target="_blank" rel="noreferrer" className="mt-3 flex items-center gap-2 text-sm bg-cream rounded-xl px-3 py-2 hover:bg-sand"><Navigation size={14} className="text-gold" />{b.address}, {b.area}</a>
          )}
          {b.notes && <div className="mt-2 text-xs text-stone-500">💬 {b.notes}</div>}
          <div className="mt-4 space-y-2">
            {b.items.map((it) => (
              <div key={it.id} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 ${it.status === "done" ? "bg-emerald-50" : it.status === "in_progress" ? "bg-rose/10" : "bg-stone-50"}`}>
                {it.status === "done" ? <CheckCircle2 size={18} className="text-emerald-600" /> : <Clock size={18} className="text-stone-400" />}
                <div className="flex-1 min-w-0"><div className="text-sm">{nm(it)}</div><div className="text-[11px] text-stone-400">{it.duration} {t("min limit", "分钟限时")} · {aed(it.price)}</div></div>
                {it.status === "in_progress" && <ItemTimer it={it} />}
                {!openJob && ["arrived", "in_progress", "assigned", "confirmed"].includes(b.status) && (b.type === "store" || ["arrived", "in_progress"].includes(b.status)) && (
                  it.status === "pending" ? <button disabled={busy} onClick={() => act({ action: "startItem", itemId: it.id })} className="btn btn-dark btn-sm"><Play size={11} />{t("Start", "开始")}</button>
                    : it.status === "in_progress" ? <button disabled={busy} onClick={() => act({ action: "doneItem", itemId: it.id })} className="btn btn-gold btn-sm"><CheckCircle2 size={11} />{t("Done", "完成")}</button> : null
                )}
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-4 border-t border-gold/10">
            <div className="text-sm"><span className="font-display text-2xl">{aed(b.total)}</span> <span className="text-xs text-stone-500 ml-1">{b.paid ? t("Paid", "已付") : b.paymentMethod === "cash" ? <span className="text-rose font-medium">{t(`Collect cash ${aed(due)}`, `需收现金 ${aed(due)}`)}</span> : t("Pay at salon", "到店付")}</span></div>
            <div className="flex gap-2 flex-wrap">
              {openJob && <button disabled={busy} onClick={() => act({ action: "accept", id: b.id })} className="btn btn-gold"><Hand size={14} />{t("Accept job", "接单")}</button>}
              {!openJob && b.type === "home" && ["assigned", "confirmed"].includes(b.status) && <button disabled={busy} onClick={() => act({ action: "depart", id: b.id })} className="btn btn-dark"><Car size={14} />{t("Depart", "出发")}</button>}
              {!openJob && b.status === "on_the_way" && <button disabled={busy} onClick={() => act({ action: "arrive", id: b.id })} className="btn btn-dark"><MapPin size={14} />{t("Arrived", "已到达")}</button>}
              {!openJob && (b.status === "arrived" || (b.type === "store" && ["assigned", "confirmed"].includes(b.status))) && <button disabled={busy} onClick={() => act({ action: "start", id: b.id })} className="btn btn-dark"><Play size={14} />{t("Start work", "开始工作")}</button>}
              {!openJob && b.status === "in_progress" && <button disabled={busy} onClick={() => { setFinish(b); setCash(b.paymentMethod === "cash" && !b.paid ? String(due) : ""); }} className={`btn ${allDone ? "btn-gold" : "btn-outline"}`}><CheckCircle2 size={14} />{t("Complete job", "完成订单")}</button>}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const nav = [
    { k: "today", en: "Today & jobs", zh: "今日工作", icon: "Briefcase" as const, badge: props.mine.length + props.open.length },
    { k: "earnings", en: "Earnings", zh: "收入佣金", icon: "Wallet" as const },
    { k: "attendance", en: "Attendance", zh: "考勤", icon: "Clock" as const },
    { k: "stock", en: "Stock & requisitions", zh: "领料与出入库", icon: "Package" as const },
    { k: "radio", en: "Dispatch radio", zh: "调度对讲", icon: "Bell" as const },
    { k: "messages", en: "Messages", zh: "消息", icon: "MessageSquare" as const },
    { k: "profile", en: "Profile & photo", zh: "资料与照片", icon: "User" as const },
  ];
  const accent = (
    <div className={`rounded-2xl p-4 ${shift ? "bg-emerald-600" : "bg-white/10 lg:bg-white/10"} text-white`}>
      <div className="flex items-center justify-between">
        <div><div className="text-[11px] tracking-widest uppercase opacity-80">{shift ? t("On duty", "上班中") : t("Off duty", "已下班")}</div><div className="font-display text-xl">{shift ? `${hoursOn} h` : "—"}</div></div>
        <button disabled={busy} aria-label={shift ? "Clock out" : "Clock in"} onClick={() => act({ action: shift ? "clockOut" : "clockIn" })} className={`h-12 w-12 rounded-full grid place-items-center ${shift ? "bg-white text-emerald-700" : "bg-gold text-white pulse-ring"}`}><Power size={20} /></button>
      </div>
      <div className="text-[11px] opacity-70 mt-1">{shift ? `${t("Since", "开始于")} ${fmtDate(shift.clockIn)}${shift.auto ? " · auto" : ""}` : user.autoShift ? t(`Fixed shift ${user.workStart}–${user.workEnd}`, `固定班次 ${user.workStart}–${user.workEnd}`) : t("Tap to clock in", "点击上班打卡")}</div>
    </div>
  );

  return (
    <DashShell base="/staff" bottom={["today", "stock", "radio", "messages"]} nav={nav} tab={props.tab} title={{ today: t("Today & jobs", "今日工作"), earnings: t("Earnings & commission", "收入与佣金"), attendance: t("Attendance", "考勤记录"), stock: t("Stock & requisitions", "领料与出入库"), radio: t("Dispatch radio", "调度对讲"), messages: t("Messages", "消息"), profile: t("Profile & photo", "资料与照片") }[props.tab] || ""} user={{ name: user.name, avatar: user.avatar, sub: props.partnerName || user.title }} accent={accent}>
      {props.tab === "today" && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Stat dark label={t("Today services", "今日服务")} value={sum(doneToday, (b) => b.items.length)} sub={`${doneToday.length} ${t("bookings", "单")}`} />
            <Stat label={t("Today revenue", "今日营业额")} value={aed(sum(doneToday, base))} />
            <Stat label={t("Today commission", "今日佣金")} value={aed(sum(doneToday, (b) => b.staffCommission))} sub={`${user.commissionRate ?? 30}%`} />
            <Stat label={t("Cash in hand", "手持现金")} value={aed(sum(doneToday, (b) => b.cashCollected))} sub={t("Remit to manager", "需上交")} />
          </div>
          <button onClick={async () => { const r = await enablePush().catch(() => "error"); if (r === "granted") { post("/api/push", { action: "test" }); toast(t("Lock-screen alerts enabled ✓", "息屏提醒已开启 ✓"), "ok"); } else toast(t("Notifications are not available here. Open the site in its own browser tab and allow notifications (iPhone: Add to Home Screen first).", "此处无法开启通知。请在独立浏览器标签页打开网站并允许通知（iPhone 需先添加到主屏幕）。")); }} className="w-full card p-4 flex items-center gap-3 text-left hover:bg-cream"><BellRing className="text-gold" /><div><div className="text-sm font-medium">{t("Enable lock-screen job alerts", "开启息屏派单提醒")}</div><div className="text-xs text-stone-500">{t("Get pushed new home-service jobs even when your phone is locked.", "手机锁屏时也能收到上门新订单推送。")}</div></div></button>
          <div>
            <div className="eyebrow mb-4">{t("My jobs", "我的订单")} ({props.mine.length})</div>
            <div className="grid xl:grid-cols-2 gap-5">{props.mine.map((b) => <JobCard key={b.id} b={b} />)}</div>
            {!props.mine.length && <div className="card"><Empty text={t("No active jobs. Grab one below!", "暂无进行中的订单，可在下方抢单")} /></div>}
          </div>
          <div>
            <div className="eyebrow mb-4 flex items-center gap-2">{t("Open jobs — first come, first served", "待接订单 —— 先到先得")} ({props.open.length})</div>
            {!shift && props.open.length > 0 && <div className="text-xs text-amber-700 bg-amber-50 rounded-xl px-4 py-2 mb-3 flex items-center gap-2"><AlertTriangle size={14} />{t("Clock in to receive push alerts for new jobs.", "上班打卡后可收到新订单推送。")}</div>}
            <div className="grid xl:grid-cols-2 gap-5">{props.open.map((b) => <JobCard key={b.id} b={b} openJob />)}</div>
            {!props.open.length && <div className="card"><Empty text={t("No open jobs right now", "暂无待接订单")} /></div>}
          </div>
        </div>
      )}

      {props.tab === "earnings" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Stat dark label={t("This month services", "本月服务数")} value={sum(doneMonth, (b) => b.items.length)} sub={`${doneMonth.length} ${t("bookings", "单")}`} />
            <Stat label={t("Month revenue", "本月营业额")} value={aed(sum(doneMonth, base))} />
            <Stat label={t("Month commission", "本月佣金")} value={aed(sum(doneMonth, (b) => b.staffCommission))} />
            <Stat label={t("Cash collected", "收取现金")} value={aed(sum(doneMonth, (b) => b.cashCollected))} />
          </div>
          <div className="card overflow-x-auto">
            <table className="tbl"><thead><tr><th>{t("Date", "日期")}</th><th>{t("Bookings", "订单")}</th><th>{t("Services", "服务项")}</th><th>{t("Revenue", "营业额")}</th><th>{t("Commission", "佣金")}</th><th>{t("Cash", "现金")}</th></tr></thead>
              <tbody>{Array.from(byDay.entries()).map(([d, x]) => <tr key={d}><td>{d}</td><td>{x.n}</td><td>{x.svc}</td><td>{aed(x.rev)}</td><td className="text-gold-dark font-medium">{aed(x.com)}</td><td>{aed(x.cash)}</td></tr>)}</tbody></table>
          </div>
          <div className="card overflow-x-auto">
            <div className="p-4 font-display text-xl">{t("Completed jobs", "已完成订单")}</div>
            <table className="tbl"><thead><tr><th>{t("Code", "编号")}</th><th>{t("Completed", "完成时间")}</th><th>{t("Services", "项目")}</th><th>{t("Type", "类型")}</th><th>{t("Amount", "金额")}</th><th>{t("Commission", "佣金")}</th><th>{t("Cash", "现金")}</th></tr></thead>
              <tbody>{props.done.map((b) => <tr key={b.id}><td className="font-mono text-xs">{b.code}</td><td>{fmtDate(b.completedAt)}</td><td className="max-w-xs truncate">{b.items.map(nm).join(", ")}</td><td>{b.type === "home" ? t("At home", "上门") : t("Salon", "到店")}</td><td>{aed(base(b))}</td><td className="text-gold-dark">{aed(b.staffCommission)}</td><td>{b.cashCollected ? aed(b.cashCollected) : "—"}</td></tr>)}</tbody></table>
          </div>
        </div>
      )}

      {props.tab === "attendance" && (
        <div className="grid lg:grid-cols-[360px_1fr] gap-6">
          <div className="card p-6 space-y-4 self-start">
            <h3 className="font-display text-2xl flex items-center gap-2"><Timer size={18} className="text-gold" />{t("Shift mode", "班次模式")}</h3>
            <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={sh.autoShift} onChange={(e) => setSh({ ...sh, autoShift: e.target.checked })} />{t("Fixed hours — clock in/out automatically", "固定时间 —— 自动上下班")}</label>
            <div className="grid grid-cols-2 gap-3"><div><span className="label">{t("Start", "上班")}</span><input type="time" className="input" value={sh.workStart} onChange={(e) => setSh({ ...sh, workStart: e.target.value })} /></div><div><span className="label">{t("End", "下班")}</span><input type="time" className="input" value={sh.workEnd} onChange={(e) => setSh({ ...sh, workEnd: e.target.value })} /></div></div>
            <button onClick={() => act({ action: "shift", ...sh })} className="btn btn-gold w-full">{t("Save schedule", "保存班次")}</button>
            <p className="text-xs text-stone-400">{t("Or use the power button to clock in / out manually.", "也可使用电源按钮手动打卡。")}</p>
          </div>
          <div className="card overflow-x-auto">
            <table className="tbl"><thead><tr><th>{t("Clock in", "上班")}</th><th>{t("Clock out", "下班")}</th><th>{t("Hours", "时长")}</th><th>{t("Mode", "方式")}</th></tr></thead>
              <tbody>{props.attendance.map((a) => <tr key={a.id}><td>{fmtDate(a.clockIn)}</td><td>{a.clockOut ? fmtDate(a.clockOut) : <span className="chip bg-emerald-50 text-emerald-700">{t("On duty", "在岗")}</span>}</td><td>{(((a.clockOut ? new Date(a.clockOut).getTime() : now) - new Date(a.clockIn).getTime()) / 3600000).toFixed(1)} h</td><td>{a.auto ? t("Auto", "自动") : t("Manual", "手动")}</td></tr>)}</tbody></table>
          </div>
        </div>
      )}

      {props.tab === "stock" && (() => {
        const outQty = props.moves.filter((m) => m.type === "out").reduce((a, m) => a + m.qty, 0);
        const inQty = props.moves.filter((m) => m.type === "in").reduce((a, m) => a + m.qty, 0);
        const pending = props.requests.filter((r) => r.status === "pending").length;
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <Stat dark label={t("My stock-out qty", "我的出库数量")} value={outQty} sub={t("All recorded movements", "全部流水")} />
              <Stat label={t("My stock-in qty", "我的入库数量")} value={inQty} />
              <Stat label={t("Pending requisitions", "待审批领料")} value={pending} />
              <Stat label={t("Products available", "可用物品")} value={props.inventory.length} />
            </div>
            <div className="grid xl:grid-cols-[minmax(0,1fr)_360px] gap-6 items-start">
              <StockScanner items={props.inventory} warehouses={props.warehouses} defaultType="out" />
              <RequisitionForm items={props.inventory} onDone={() => router.refresh()} />
            </div>
            <RequisitionList requests={props.requests} onDone={() => router.refresh()} />
            <MovementLog moves={props.moves} title={t("My material use & stock movements", "我的领料与出入库记录")} showUser />
          </div>
        );
      })()}

      {props.tab === "radio" && <Radio currentUser={{ id: user.id, name: user.name, role: user.role, partnerId: user.partnerId ?? null }} />}
      {props.tab === "messages" && <Chat />}

      {props.tab === "profile" && (
        <div className="card p-6 space-y-4 max-w-2xl">
          <h3 className="font-display text-2xl">{t("Your public profile", "公开资料")}</h3>
          <p className="text-xs text-stone-500">{t("Your photo appears on the website and in customer bookings.", "您的照片会展示在网站与客户预约中。")}</p>
          <ImageUpload value={prof.avatar} onChange={(v) => setProf({ ...prof, avatar: v })} round />
          <div className="rounded-2xl bg-cream/70 p-4 space-y-3">
            <div><div className="text-sm font-medium">{t("My photo gallery", "我的照片相册")}</div><div className="text-[11px] text-stone-500">{t("Extra photos for the homepage and salon page", "首页与门店页展示的额外照片")}</div></div>
            <MultiImageUpload value={prof.photos} onChange={(v) => setProf({ ...prof, photos: v })} />
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={prof.showOnHome !== false} onChange={(e) => setProf({ ...prof, showOnHome: e.target.checked })} />{t("Show my photos on the homepage", "在首页展示我的照片")}</label>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div><span className="label">{t("Title", "职位")}</span><input className="input" value={prof.title} onChange={(e) => setProf({ ...prof, title: e.target.value })} /></div>
            <div><span className="label">WhatsApp</span><PhoneInput value={prof.phone} onChange={(v) => setProf({ ...prof, phone: v })} /></div>
          </div>
          <div><span className="label">{t("Bio", "简介")}</span><textarea className="input" rows={3} value={prof.bio} onChange={(e) => setProf({ ...prof, bio: e.target.value })} /></div>
          <button onClick={() => act({ action: "profile", ...prof })} className="btn btn-gold">{t("Save profile", "保存资料")}</button>
        </div>
      )}

      {finish && (
        <Modal title={t("Complete job", "完成订单")} onClose={() => setFinish(null)}>
          <div className="space-y-4">
            <div className="text-sm text-stone-600">{finish.code} · {finish.customer?.name}</div>
            {!finish.items.every((i) => i.status === "done") && <div className="text-xs bg-amber-50 text-amber-700 rounded-xl px-3 py-2">{t("Some items are not marked done — they will be completed automatically.", "部分项目未标记完成，将自动完成。")}</div>}
            {finish.paymentMethod === "cash" && !finish.paid ? (
              <div>
                <span className="label flex items-center gap-1"><Banknote size={13} />{t("Cash collected (AED)", "收取现金 (AED)")}</span>
                <input type="number" className="input text-2xl font-display" value={cash} onChange={(e) => setCash(e.target.value)} />
                <div className="text-xs text-stone-500 mt-1">{t("Amount due", "应收")}: {aed(r2(finish.total - finish.cardPaid))}</div>
              </div>
            ) : <div className="text-sm text-emerald-700 bg-emerald-50 rounded-xl px-3 py-2">{t("Already paid — no cash to collect.", "已支付，无需收现金。")}</div>}
            <button disabled={busy} onClick={async () => { const r = await act({ action: "finish", id: finish.id, cash }); if (r.ok) setFinish(null); }} className="btn btn-gold w-full"><CheckCircle2 size={15} />{t("Confirm completion", "确认完成")}</button>
          </div>
        </Modal>
      )}
    </DashShell>
  );
}
