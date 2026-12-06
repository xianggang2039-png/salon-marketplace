"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Send, Plus, Search, ArrowLeft, Crown } from "lucide-react";
import { useLang } from "./LangProvider";
import { Avatar, WaButton } from "./ui";
import { api, post, fmtDate } from "@/lib/utils";

type Conv = { otherId: number; name: string; avatar: string; role: string; phone: string; last: string; at: string; unread: number };
type Contact = { id: number; name: string; avatar: string; role: string; phone: string; sub?: string };
type Msg = { id: number; body: string; mine: boolean; createdAt: string };

export default function Chat({ initialWith }: { initialWith?: number }) {
  const { t } = useLang();
  const [convs, setConvs] = useState<Conv[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [active, setActive] = useState<{ id: number; name: string; avatar: string; role: string; phone: string } | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [picker, setPicker] = useState(false);
  const [q, setQ] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  const loadList = useCallback(async () => {
    const r = await (await api("/api/messages")).json();
    if (r.ok) { setConvs(r.conversations); setContacts(r.contacts); }
    return r;
  }, []);
  const loadThread = useCallback(async (id: number) => {
    const r = await (await api(`/api/messages?with=${id}`)).json();
    if (r.ok) setMsgs(r.messages);
  }, []);

  useEffect(() => {
    loadList().then((r) => {
      if (initialWith && r?.ok) {
        const c = (r.contacts as Contact[]).find((x) => x.id === initialWith) || (r.conversations as Conv[]).map((x) => ({ id: x.otherId, ...x })).find((x) => x.id === initialWith);
        if (c) setActive({ id: c.id, name: c.name, avatar: c.avatar, role: c.role, phone: c.phone });
      }
    });
    const i = setInterval(loadList, 10000);
    return () => clearInterval(i);
  }, [loadList, initialWith]);
  useEffect(() => {
    if (!active) return;
    loadThread(active.id);
    const i = setInterval(() => loadThread(active.id), 5000);
    return () => clearInterval(i);
  }, [active, loadThread]);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs]);

  const send = async () => {
    if (!text.trim() || !active) return;
    const body = text;
    setText("");
    await post("/api/messages", { to: active.id, body });
    loadThread(active.id);
    loadList();
  };
  const roleLabel = (r: string) => ({ platform: t("Platform", "平台"), staff: t("Staff", "员工"), partner: t("Partner", "合作方"), customer: t("Client", "客户"), admin: "Admin" }[r] || r);

  return (
    <div className="card overflow-hidden grid md:grid-cols-[320px_1fr] h-[70vh] min-h-[520px]">
      <div className={`border-r border-gold/10 flex flex-col ${active ? "hidden md:flex" : "flex"}`}>
        <div className="p-4 flex items-center justify-between border-b border-gold/10">
          <span className="font-display text-xl">{t("Conversations", "会话")}</span>
          <button onClick={() => setPicker(!picker)} className="h-8 w-8 rounded-full bg-ink text-white grid place-items-center"><Plus size={16} /></button>
        </div>
        {picker && (
          <div className="p-3 border-b border-gold/10 bg-ivory">
            <div className="relative"><Search size={14} className="absolute left-3 top-3 text-stone-400" /><input autoFocus className="input pl-8 text-sm" placeholder={t("Search people…", "搜索联系人…")} value={q} onChange={(e) => setQ(e.target.value)} /></div>
            <div className="max-h-56 overflow-auto mt-2">
              {contacts.filter((c) => c.name.toLowerCase().includes(q.toLowerCase())).map((c) => (
                <button key={`${c.role}-${c.id}`} onClick={() => { setActive(c); setPicker(false); }} className="w-full flex items-center gap-2 px-2 py-2 rounded-lg hover:bg-white text-left">
                  {c.role === "platform" ? <span className="h-8 w-8 rounded-full bg-ink grid place-items-center"><Crown size={14} className="text-gold" /></span> : <Avatar src={c.avatar} name={c.name} size={32} />}
                  <div className="min-w-0"><div className="text-sm truncate">{c.name}</div><div className="text-[11px] uppercase tracking-wider text-gold">{roleLabel(c.role)}{c.sub ? ` · ${c.sub}` : ""}</div></div>
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="flex-1 overflow-auto">
          {convs.length === 0 && <div className="p-6 text-sm text-stone-400 text-center">{t("No conversations yet. Tap + to start.", "暂无会话，点 + 开始聊天")}</div>}
          {convs.map((c) => (
            <button key={c.otherId} onClick={() => setActive({ id: c.otherId, name: c.name, avatar: c.avatar, role: c.role, phone: c.phone })} className={`w-full flex items-center gap-3 px-4 py-3 text-left border-b border-stone-50 hover:bg-ivory ${active?.id === c.otherId ? "bg-cream" : ""}`}>
              {c.role === "platform" ? <span className="h-10 w-10 rounded-full bg-ink grid place-items-center shrink-0"><Crown size={16} className="text-gold" /></span> : <Avatar src={c.avatar} name={c.name} size={40} />}
              <div className="flex-1 min-w-0">
                <div className="flex justify-between gap-2"><span className="text-sm font-medium truncate">{c.name}</span><span className="text-[11px] text-stone-400 shrink-0">{fmtDate(c.at)}</span></div>
                <div className="flex justify-between gap-2"><span className="text-xs text-stone-500 truncate">{c.last}</span>{c.unread > 0 && <span className="text-[11px] rounded-full bg-gold text-white px-1.5">{c.unread}</span>}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
      <div className={`flex flex-col ${active ? "flex" : "hidden md:flex"}`}>
        {active ? (
          <>
            <div className="px-5 py-3 border-b border-gold/10 flex items-center gap-3">
              <button className="md:hidden" onClick={() => setActive(null)}><ArrowLeft size={18} /></button>
              {active.role === "platform" ? <span className="h-10 w-10 rounded-full bg-ink grid place-items-center"><Crown size={16} className="text-gold" /></span> : <Avatar src={active.avatar} name={active.name} size={40} />}
              <div className="flex-1"><div className="font-medium">{active.name}</div><div className="text-[11px] uppercase tracking-wider text-gold">{roleLabel(active.role)}</div></div>
              <WaButton phone={active.phone} small />
            </div>
            <div className="flex-1 overflow-auto p-5 space-y-3 bg-[#fbf8f3]">
              {msgs.map((m) => (
                <div key={m.id} className={`flex ${m.mine ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${m.mine ? "bg-ink text-white rounded-br-sm" : "bg-white border border-gold/15 rounded-bl-sm"}`}>
                    <div className="whitespace-pre-wrap">{m.body}</div>
                    <div className={`text-[11px] mt-1 ${m.mine ? "text-white/50" : "text-stone-400"}`}>{fmtDate(m.createdAt)}</div>
                  </div>
                </div>
              ))}
              <div ref={endRef} />
            </div>
            <div className="p-3 border-t border-gold/10 flex gap-2">
              <input className="input" placeholder={t("Write a message…", "输入消息…")} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} />
              <button onClick={send} className="btn btn-gold px-4"><Send size={16} /></button>
            </div>
          </>
        ) : (
          <div className="flex-1 grid place-items-center text-stone-400 text-sm">{t("Select a conversation", "选择一个会话")}</div>
        )}
      </div>
    </div>
  );
}
