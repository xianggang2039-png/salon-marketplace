"use client";
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { BellRing, Check, ChevronRight, Headphones, Megaphone, Mic, MicOff, Phone, PhoneCall, PhoneOff, Radio as RadioIcon, Send, Users, Volume2, VolumeX, UserPlus, Trash2, Plus, ShieldCheck } from "lucide-react";
import { useLang } from "./LangProvider";
import { Avatar, Empty, Modal } from "./ui";
import { toast } from "./dialog";
import { api, fmtDate, post } from "@/lib/utils";
import { enablePush } from "./NotificationCenter";
import InstallRadio from "./InstallRadio";

type Person = { id: number; name: string; avatar: string; role: string; title: string; onDuty: boolean; partnerId: number | null };
type Group = { id: number; partnerId: number; name: string; description: string; memberCount: number };
type Member = { id: number; name: string; avatar: string; role: string; title: string; onDuty: boolean; partnerId: number | null; addedAt: string };
type Msg = { id: number; senderId: number; groupId: number; recipientId: number | null; kind: string; audio: string; body: string; duration: number; createdAt: string; mine: boolean; senderName: string; senderAvatar: string };
type Call = { id: string; callerId: number; calleeId: number; status: string; offer: string; answer: string; callerIce: RTCIceCandidateInit[]; calleeIce: RTCIceCandidateInit[]; createdAt: string };
type Live = { id: number; groupId: number; startedBy: number; title: string; startedAt: string };
type CallHandle = { start: (peerId: number) => Promise<void> };
type Candidate = { id: number; name: string; avatar: string; role: string; partnerId: number | null };
const ICE = { iceServers: [{ urls: ["stun:stun.l.google.com:19302"] }] };

/** One second of silence, looped: keeps the page's audio session alive so a locked phone still plays dispatch voice. */
let silenceUrl = "";
function silentWav() {
  if (silenceUrl) return silenceUrl;
  const sr = 8000, n = sr;
  const buf = new ArrayBuffer(44 + n * 2);
  const v = new DataView(buf);
  const tag = (o: number, s: string) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  tag(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); tag(8, "WAVEfmt "); v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true);
  v.setUint16(32, 2, true); v.setUint16(34, 16, true); tag(36, "data"); v.setUint32(40, n * 2, true);
  silenceUrl = URL.createObjectURL(new Blob([buf], { type: "audio/wav" }));
  return silenceUrl;
}

/* ---------- microphone push-to-talk ---------- */
function TalkButton({ onAudio, disabled }: { onAudio: (audio: string, seconds: number) => Promise<void>; disabled?: boolean }) {
  const { t } = useLang();
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const chunks = useRef<Blob[]>([]);
  const started = useRef(0);
  const stopRequested = useRef(false);
  const maxTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stop = useCallback(() => { stopRequested.current = true; if (recorder.current && recorder.current.state !== "inactive") recorder.current.stop(); else if (stream.current) { stream.current.getTracks().forEach((x) => x.stop()); stream.current = null; setRecording(false); } }, []);
  useEffect(() => { if (!recording) return; const i = setInterval(() => setSeconds(Math.min(30, Math.floor((Date.now() - started.current) / 1000))), 250); return () => clearInterval(i); }, [recording]);
  useEffect(() => () => { if (recorder.current && recorder.current.state !== "inactive") recorder.current.stop(); stream.current?.getTracks().forEach((x) => x.stop()); if (maxTimer.current) clearTimeout(maxTimer.current); }, []);
  const start = async () => {
    if (disabled || recording) return;
    stopRequested.current = false;
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") { toast(t("Microphone recording is not supported here. Use a quick text dispatch instead.", "此处不支持录音，请改用文字调度。"), "err"); return; }
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      if (stopRequested.current) { stream.current.getTracks().forEach((x) => x.stop()); stream.current = null; return; }
      const options = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((x) => MediaRecorder.isTypeSupported(x));
      const rec = new MediaRecorder(stream.current, options ? { mimeType: options } : undefined);
      recorder.current = rec; chunks.current = []; started.current = Date.now(); setSeconds(0); setRecording(true);
      rec.ondataavailable = (e) => { if (e.data.size) chunks.current.push(e.data); };
      rec.onstop = () => {
        const duration = Math.min(30, Math.max(1, Math.round((Date.now() - started.current) / 1000)));
        const blob = new Blob(chunks.current, { type: rec.mimeType || "audio/webm" });
        stream.current?.getTracks().forEach((x) => x.stop()); stream.current = null; recorder.current = null; setRecording(false);
        if (maxTimer.current) clearTimeout(maxTimer.current);
        if (!blob.size) return;
        const reader = new FileReader();
        reader.onload = () => { void onAudio(String(reader.result), duration); };
        reader.readAsDataURL(blob);
      };
      rec.start(250);
      maxTimer.current = setTimeout(stop, 30000);
    } catch {
      stream.current?.getTracks().forEach((x) => x.stop()); stream.current = null; setRecording(false);
      toast(t("Microphone permission is needed. Allow it in the browser, or use text dispatch.", "需要麦克风权限。请允许浏览器使用麦克风，或改用文字调度。"), "err");
    }
  };
  return (
    <div className="flex items-center gap-3">
      <button type="button" disabled={disabled} aria-label="Hold to talk"
        onPointerDown={(e) => { e.preventDefault(); void start(); }} onPointerUp={(e) => { e.preventDefault(); stop(); }} onPointerCancel={stop} onPointerLeave={() => { if (recording) stop(); }}
        onKeyDown={(e) => { if (e.code === "Space" && !e.repeat) { e.preventDefault(); void start(); } }} onKeyUp={(e) => { if (e.code === "Space") { e.preventDefault(); stop(); } }}
        className={`relative h-16 w-16 rounded-full grid place-items-center text-white transition select-none touch-none ${recording ? "bg-rose scale-110" : "bg-gradient-to-br from-gold to-gold-dark shadow-lg"}`}>
        {recording && <span className="absolute inset-0 rounded-full pulse-ring bg-rose/30" />}<Mic size={25} className="relative" />
      </button>
      <div className="text-sm"><div className="font-medium">{recording ? `${t("Recording", "录音中")} 0:${String(seconds).padStart(2, "0")}` : t("Hold to talk", "按住说话")}</div><div className="text-xs text-stone-500">{recording ? t("Release to send", "松开发送") : t("Max 30 seconds · release to dispatch", "最长 30 秒 · 松开发送")}</div></div>
    </div>
  );
}

/* ---------- WebRTC private voice calls ---------- */
const VoiceCalls = forwardRef<CallHandle, { me: { id: number; name: string }; contacts: Person[]; calls: Call[]; refresh: () => void }>(function VoiceCalls({ me, contacts, calls, refresh }, ref) {
  const { t } = useLang();
  const [active, setActive] = useState<{ id: string; peerId: number; role: "caller" | "callee"; status: string } | null>(null);
  const [incoming, setIncoming] = useState<Call | null>(null);
  const [busy, setBusy] = useState(false);
  const [muted, setMuted] = useState(false);
  const pc = useRef<RTCPeerConnection | null>(null);
  const local = useRef<MediaStream | null>(null);
  const remote = useRef<HTMLAudioElement>(null);
  const callId = useRef("");
  const pendingLocal = useRef<RTCIceCandidateInit[]>([]);
  const pendingRemote = useRef<RTCIceCandidateInit[]>([]);
  const answerApplied = useRef(false);
  const seenIce = useRef(0);
  const activeRef = useRef<{ id: string; peerId: number; role: "caller" | "callee"; status: string } | null>(null);
  activeRef.current = active;
  const close = useCallback(() => {
    pc.current?.close(); pc.current = null;
    local.current?.getTracks().forEach((x) => x.stop()); local.current = null;
    if (remote.current) remote.current.srcObject = null;
    callId.current = ""; pendingLocal.current = []; pendingRemote.current = []; answerApplied.current = false; seenIce.current = 0;
    setActive(null); setMuted(false);
  }, []);
  const sendCandidate = useCallback(async (candidate: RTCIceCandidateInit) => { if (!callId.current) { pendingLocal.current.push(candidate); return; } await post("/api/radio", { action: "call.ice", callId: callId.current, candidate }); }, []);
  const setup = async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof RTCPeerConnection === "undefined") throw new Error(t("Voice calls need a browser with microphone and WebRTC support", "语音通话需要支持麦克风与 WebRTC 的浏览器"));
    local.current = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    const peer = new RTCPeerConnection(ICE);
    local.current.getTracks().forEach((track) => peer.addTrack(track, local.current!));
    peer.ontrack = (event) => { if (remote.current) { remote.current.srcObject = event.streams[0]; void remote.current.play().catch(() => {}); } };
    peer.onicecandidate = (event) => { if (event.candidate) void sendCandidate(event.candidate.toJSON()); };
    peer.onconnectionstatechange = () => { if (["failed", "disconnected"].includes(peer.connectionState)) toast(t("Call connection interrupted. Check the network or try again.", "通话连接中断，请检查网络后重试。")); };
    pc.current = peer;
    return peer;
  };
  const flushLocal = async () => { const all = pendingLocal.current; pendingLocal.current = []; for (const c of all) await sendCandidate(c); };
  const addRemote = async (candidates: RTCIceCandidateInit[]) => { const peer = pc.current; if (!peer) return; if (!peer.remoteDescription) { pendingRemote.current.push(...candidates); return; } for (const c of candidates) { try { await peer.addIceCandidate(c); } catch { /* duplicate candidate */ } } };
  const flushRemote = async () => { const all = pendingRemote.current; pendingRemote.current = []; await addRemote(all); };
  const start = async (peerId: number) => {
    if (activeRef.current || busy) return;
    setBusy(true);
    try {
      const peer = await setup();
      const offer = await peer.createOffer(); await peer.setLocalDescription(offer);
      const r = await post<{ call?: Call }>("/api/radio", { action: "call.start", calleeId: peerId, offer: peer.localDescription?.sdp || "" });
      if (!r.ok || !r.call) throw new Error(r.error || "Could not start call");
      callId.current = r.call.id; answerApplied.current = false; seenIce.current = 0;
      setActive({ id: r.call.id, peerId, role: "caller", status: "ringing" });
      await flushLocal(); refresh();
    } catch (e) { toast(e instanceof Error ? e.message : "Could not start call", "err"); close(); }
    setBusy(false);
  };
  useImperativeHandle(ref, () => ({ start }));
  const accept = async () => {
    if (!incoming || busy) return;
    setBusy(true);
    const call = incoming;
    try {
      const peer = await setup(); callId.current = call.id; answerApplied.current = true; seenIce.current = 0;
      setActive({ id: call.id, peerId: call.callerId, role: "callee", status: "active" });
      await peer.setRemoteDescription({ type: "offer", sdp: call.offer });
      const answer = await peer.createAnswer(); await peer.setLocalDescription(answer);
      const r = await post("/api/radio", { action: "call.answer", callId: call.id, answer: peer.localDescription?.sdp || "" });
      if (!r.ok) throw new Error(r.error || "Could not answer");
      await flushLocal(); await addRemote(call.callerIce); await flushRemote(); setIncoming(null); refresh();
    } catch (e) { toast(e instanceof Error ? e.message : "Could not answer", "err"); close(); }
    setBusy(false);
  };
  const end = async (decline = false) => { const id = callId.current || incoming?.id; if (id) await post("/api/radio", { action: "call.end", callId: id }); setIncoming(null); close(); refresh(); };
  useEffect(() => {
    const a = activeRef.current;
    if (!a) { const ring = calls.find((c) => c.calleeId === me.id && c.status === "ringing"); if (ring && ring.id !== incoming?.id) setIncoming(ring); return; }
    const call = calls.find((c) => c.id === a.id);
    if (!call) return;
    if (["ended", "declined"].includes(call.status)) { close(); setIncoming(null); return; }
    if (call.status === "active" && a.role === "caller") setActive((x) => x ? { ...x, status: "active" } : x);
    if (a.role === "caller" && call.answer && !answerApplied.current && pc.current) {
      answerApplied.current = true;
      void pc.current.setRemoteDescription({ type: "answer", sdp: call.answer }).then(flushRemote).catch(() => toast(t("Could not connect the call", "无法接通电话"), "err"));
    }
    const candidates = a.role === "caller" ? call.calleeIce : call.callerIce;
    if (candidates.length > seenIce.current) { const fresh = candidates.slice(seenIce.current); seenIce.current = candidates.length; void addRemote(fresh); }
  }, [calls, me.id, close, incoming?.id, t]);
  const peerName = (id: number) => contacts.find((c) => c.id === id)?.name || "Team member";
  return (
    <>
      <audio ref={remote} autoPlay className="hidden" />
      {incoming && !active && (
        <Modal title={t("Incoming voice call", "来电")} onClose={() => void end(true)}>
          <div className="text-center"><Avatar src={contacts.find((c) => c.id === incoming.callerId)?.avatar} name={peerName(incoming.callerId)} size={64} /><div className="font-display text-3xl mt-3">{peerName(incoming.callerId)}</div><p className="text-sm text-stone-500 mt-1">{t("Private dispatch call", "私聊语音通话")}</p></div>
          <div className="grid grid-cols-2 gap-3 mt-6"><button onClick={() => void end(true)} className="btn btn-outline"><PhoneOff size={15} />{t("Decline", "拒绝")}</button><button disabled={busy} onClick={() => void accept()} className="btn btn-gold"><PhoneCall size={15} />{busy ? "…" : t("Answer", "接听")}</button></div>
        </Modal>
      )}
      {active && (
        <div className="fixed bottom-24 lg:bottom-6 left-1/2 -translate-x-1/2 z-[65] w-[calc(100%-2rem)] max-w-md rounded-3xl bg-ink text-white p-4 shadow-2xl slide-in">
          <div className="flex items-center gap-3"><span className="h-11 w-11 rounded-full bg-gold/20 text-gold-light grid place-items-center pulse-ring"><PhoneCall size={19} /></span><div className="flex-1"><div className="font-medium">{peerName(active.peerId)}</div><div className="text-xs text-gold-light">{active.status === "ringing" ? t("Calling…", "呼叫中…") : t("Voice call connected", "语音通话已连接")}</div></div><button onClick={() => { const next = !muted; setMuted(next); local.current?.getAudioTracks().forEach((x) => { x.enabled = !next; }); }} className="h-10 w-10 rounded-full bg-white/10 grid place-items-center" aria-label="Mute">{muted ? <MicOff size={17} /> : <Mic size={17} />}</button><button onClick={() => void end()} className="h-10 w-10 rounded-full bg-rose grid place-items-center" aria-label="End call"><PhoneOff size={17} /></button></div>
        </div>
      )}
    </>
  );
});

/* ---------- admin-only group management ---------- */
function GroupAdmin({ partners, onChanged, groups, onPulled }: { partners: { id: number; name: string }[]; onChanged: () => void; groups: Group[]; onPulled: (groupId: number) => void }) {
  const { t } = useLang();
  const [edit, setEdit] = useState<Partial<Group> & { memberSearch?: string } | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [busy, setBusy] = useState(false);
  const [pull, setPull] = useState<{ title: string; people: Person[]; picked: number[]; loading: boolean } | null>(null);
  const openPull = async () => {
    setPull({ title: "", people: [], picked: [], loading: true });
    const r = await post<{ people: Person[] }>("/api/radio", { action: "admin.people" });
    setPull((p) => p ? { ...p, people: r.ok ? (r.people || []) : [], loading: false } : p);
    if (!r.ok) toast(r.error || "Could not load staff", "err");
  };
  const startPull = async () => {
    if (!pull) return;
    if (!pull.picked.length) return toast(t("Pick at least one person to pull in", "至少选择一个人拉进对讲"), "err");
    setBusy(true);
    const r = await post<{ group?: Group; pulled?: number }>("/api/radio", { action: "session.start", userIds: pull.picked, title: pull.title || undefined });
    setBusy(false);
    if (!r.ok || !r.group) return toast(r.error || "Could not start the dispatch", "err");
    toast(t(`Live — ${r.pulled} people pulled in`, `已开始对讲，拉入 ${r.pulled} 人`), "ok");
    const gid = r.group.id; setPull(null); onChanged(); onPulled(gid);
  };
  const loadMembers = async (groupId: number) => { const r = await post<{ members: Member[] }>("/api/radio", { action: "group.members", groupId }); if (r.ok) setMembers(r.members || []); };
  const openGroup = async (g: Group) => { setEdit({ ...g }); await loadMembers(g.id); const r = await post<{ candidates: Candidate[] }>("/api/radio", { action: "admin.candidates", groupId: g.id }); if (r.ok) setCandidates(r.candidates || []); };
  const save = async () => { if (!edit) return; setBusy(true); const r = await post("/api/radio", { action: "group.save", id: edit.id || undefined, name: edit.name, description: edit.description, partnerId: edit.partnerId }); setBusy(false); if (!r.ok) return toast(r.error, "err"); toast(t("Group saved ✓", "小组已保存 ✓"), "ok"); setEdit(null); onChanged(); };
  const addMember = async (userId: number) => { if (!edit?.id) return; setBusy(true); const r = await post<{ added: number }>("/api/radio", { action: "member.add", groupId: edit.id, userIds: [userId] }); setBusy(false); if (!r.ok) return toast(r.error, "err"); toast(t("Member added · they can now use the radio", "已添加成员，可使用对讲"), "ok"); await loadMembers(edit.id!); const c = await post<{ candidates: Candidate[] }>("/api/radio", { action: "admin.candidates", groupId: edit.id }); if (c.ok) setCandidates(c.candidates || []); onChanged(); };
  const removeMember = async (userId: number) => { if (!edit?.id) return; setBusy(true); const r = await post("/api/radio", { action: "member.remove", groupId: edit.id, userId }); setBusy(false); if (!r.ok) return toast(r.error, "err"); toast(t("Member removed", "已移除成员"), "ok"); await loadMembers(edit.id!); onChanged(); };
  return (
    <div className="card p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-display text-2xl flex items-center gap-2"><ShieldCheck size={19} className="text-gold" />{t("Dispatch groups", "对讲小组")}</h2><p className="text-xs text-stone-500 mt-1">{t("Only the platform admin creates groups and grants radio access", "仅总后台可创建小组并授权使用对讲")}</p></div><div className="flex gap-2"><button onClick={() => void openPull()} className="btn btn-dark btn-sm"><Megaphone size={13} />{t("Pull group live", "拉组对讲")}</button><button onClick={() => { setEdit({ name: "", description: "", partnerId: partners[0]?.id || 0 }); setMembers([]); setCandidates([]); }} className="btn btn-gold btn-sm"><Plus size={13} />{t("New group", "新建小组")}</button></div></div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">
        {groups.map((g) => (
          <div key={g.id} className="rounded-2xl border hairline p-4">
            <div className="flex items-start justify-between gap-2"><div className="min-w-0"><div className="font-medium truncate">{g.name}</div><div className="text-[11px] text-stone-500">{partners.find((p) => p.id === g.partnerId)?.name || "—"} · {g.memberCount} {t("members", "成员")}</div></div><div className="flex gap-1"><button onClick={() => void openGroup(g)} className="chip bg-cream"><UserPlus size={11} />{t("Members", "成员")}</button><button onClick={async () => { const r = await post("/api/radio", { action: "group.delete", id: g.id }); if (!r.ok) return toast(r.error, "err"); toast(t("Group deleted", "已删除小组"), "ok"); onChanged(); }} className="chip bg-rose/10 text-rose"><Trash2 size={11} /></button></div></div>
            {g.description && <p className="text-xs text-stone-500 mt-2 line-clamp-2">{g.description}</p>}
          </div>
        ))}
        {!groups.length && <div className="sm:col-span-2 lg:col-span-3 text-sm text-stone-400 py-4">{t("No dispatch groups yet — create one and add staff to enable their radio.", "还没有对讲小组 —— 新建一个并添加员工即可使用对讲。")}</div>}
      </div>
      {edit && (
        <Modal wide title={edit.id ? t("Group & members", "小组与成员") : t("New dispatch group", "新建对讲小组")} onClose={() => setEdit(null)}>
          <div className="space-y-5">
            <div className="grid sm:grid-cols-2 gap-4">
              <div><span className="label">{t("Group name", "小组名称")}</span><input className="input" value={edit.name || ""} onChange={(e) => setEdit({ ...edit, name: e.target.value })} placeholder={t("e.g. Downtown dispatch", "例如：市区调度组")} /></div>
              <div><span className="label">{t("Belongs to salon", "所属门店")}</span><select className="input" value={edit.partnerId || ""} onChange={(e) => setEdit({ ...edit, partnerId: Number(e.target.value) })}><option value="">{t("Platform-wide", "平台通用")}</option>{partners.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
            </div>
            <div><span className="label">{t("Description", "描述")}</span><input className="input" value={edit.description || ""} onChange={(e) => setEdit({ ...edit, description: e.target.value })} /></div>
            <button disabled={busy} onClick={save} className="btn btn-gold w-full">{t("Save group", "保存小组")}</button>
            {edit.id && (
              <>
                <div className="border-t hairline pt-4"><div className="flex items-center justify-between mb-2"><span className="label mb-0">{t("Members", "成员")}</span><span className="text-xs text-stone-500">{members.length}</span></div><div className="space-y-2 max-h-48 overflow-auto">
                  {members.map((m) => <div key={m.id} className="flex items-center gap-2 rounded-xl bg-cream px-3 py-2"><Avatar src={m.avatar} name={m.name} size={30} /><div className="flex-1 min-w-0"><div className="text-sm truncate notranslate" translate="no">{m.name}</div><div className="text-[10px] text-stone-500">{m.onDuty ? "● " : ""}{m.title || m.role}</div></div><button onClick={() => void removeMember(m.id)} className="chip bg-white text-rose"><Trash2 size={11} /></button></div>)}
                  {!members.length && <div className="text-xs text-stone-400 py-2">{t("No members yet — add staff below to enable their radio.", "还没有成员 —— 在下方添加员工即可开通对讲。")}</div>}
                </div></div>
                <div className="border-t hairline pt-4"><span className="label">{t("Add staff to this group", "添加员工到小组")}</span><div className="space-y-1.5 max-h-52 overflow-auto">
                  {candidates.map((c) => <button key={c.id} disabled={busy} onClick={() => void addMember(c.id)} className="w-full flex items-center gap-2 rounded-xl border hairline px-3 py-2 text-left hover:bg-cream"><Avatar src={c.avatar} name={c.name} size={30} /><div className="flex-1 min-w-0"><div className="text-sm truncate notranslate" translate="no">{c.name}</div><div className="text-[10px] text-stone-500">{partners.find((p) => p.id === c.partnerId)?.name || (c.role === "admin" ? "Platform admin" : "—")} · {c.role}</div></div><UserPlus size={14} className="text-gold shrink-0" /></button>)}
                  {!candidates.length && <div className="text-xs text-stone-400 py-2">{t("Everyone eligible is already in this group.", "符合条件的人都已在此小组中。")}</div>}
                </div></div>
              </>
            )}
          </div>
        </Modal>
      )}
      {pull && (
        <Modal wide title={t("Pull a group into live dispatch", "拉组对讲")} onClose={() => setPull(null)}>
          <div className="space-y-4">
            <div><span className="label">{t("Channel name (optional)", "频道名称（可选）")}</span><input className="input" value={pull.title} onChange={(e) => setPull({ ...pull, title: e.target.value })} placeholder={t("e.g. Downtown rush hour", "例如：市区高峰调度")} /></div>
            <div className="flex items-center justify-between"><span className="label mb-0">{t("Who to pull in", "拉谁进来")}</span><div className="flex gap-1"><button onClick={() => setPull({ ...pull, picked: pull.people.map((p) => p.id) })} className="chip bg-cream">{t("Select all", "全选")}</button><button onClick={() => setPull({ ...pull, picked: [] })} className="chip bg-cream">{t("Clear", "清空")}</button></div></div>
            <div className="space-y-1.5 max-h-64 overflow-auto">
              {pull.loading && <div className="text-xs text-stone-400 py-3">{t("Loading staff…", "正在加载员工…")}</div>}
              {pull.people.map((p) => {
                const on = pull.picked.includes(p.id);
                return (
                  <button key={p.id} onClick={() => setPull({ ...pull, picked: on ? pull.picked.filter((x) => x !== p.id) : [...pull.picked, p.id] })}
                    className={`w-full flex items-center gap-2 rounded-xl border px-3 py-2 text-left ${on ? "border-gold bg-cream" : "hairline hover:bg-cream"}`}>
                    <Avatar src={p.avatar} name={p.name} size={30} />
                    <div className="flex-1 min-w-0"><div className="text-sm truncate notranslate" translate="no">{p.name}</div><div className="text-[10px] text-stone-500">{partners.find((x) => x.id === p.partnerId)?.name || (p.role === "admin" ? "Platform admin" : "—")} · {p.onDuty ? t("on duty", "在岗") : p.title || p.role}</div></div>
                    <span className={`h-5 w-5 rounded-full grid place-items-center ${on ? "bg-gold text-white" : "border hairline text-transparent"}`}><Check size={12} /></span>
                  </button>
                );
              })}
              {!pull.loading && !pull.people.length && <div className="text-xs text-stone-400 py-3">{t("No staff found yet.", "还没有可拉入的员工。")}</div>}
            </div>
            <div className="text-[11px] text-stone-500">{t("Everyone you pick is added to the channel and rung at once — no app install, just the browser.", "选中的人会立刻被加入频道并同时响铃 —— 不用装应用，浏览器就能听。")}</div>
            <button disabled={busy} onClick={() => void startPull()} className="btn btn-dark w-full"><Megaphone size={15} />{busy ? "…" : t(`Start live dispatch · ${pull.picked.length}`, `开始对讲 · 已选 ${pull.picked.length} 人`)}</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ---------- radio console ---------- */
export default function Radio({ partnerOptions }: { partnerOptions?: { id: number; name: string }[]; currentUser?: { id: number; name: string; role: string; partnerId: number | null } | null }) {
  const { t } = useLang();
  const [me, setMe] = useState<{ id: number; name: string; role: string; partnerId: number | null; hasRadio: boolean } | null>(null);
  const [groups, setGroups] = useState<Group[]>([]);
  const [contacts, setContacts] = useState<Person[]>([]);
  const [calls, setCalls] = useState<Call[]>([]);
  const [channel, setChannel] = useState("");
  const [messages, setMessages] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [partnerList, setPartnerList] = useState<{ id: number; name: string }[]>(partnerOptions || []);
  const [session, setSession] = useState<Live | null>(null);
  const [listening, setListening] = useState(false);
  const after = useRef(0);
  const loadingRef = useRef(false);
  const listeningRef = useRef(false);
  listeningRef.current = listening;
  const played = useRef<Set<number>>(new Set());
  const callRef = useRef<CallHandle>(null);
  const keepAlive = useRef<HTMLAudioElement>(null);
  const player = useRef<HTMLAudioElement>(null);
  const queue = useRef<{ id: number; src: string }[]>([]);
  const playing = useRef(false);

  /* one player for every incoming voice note, so the audio session started by 常听 keeps running behind a locked screen */
  const pump = useCallback(() => {
    const el = player.current;
    if (!el || playing.current) return;
    const next = queue.current.shift();
    if (!next) return;
    playing.current = true;
    el.src = next.src;
    const done = () => { playing.current = false; pump(); };
    el.onended = done; el.onerror = done;
    void el.play().catch(() => { playing.current = false; queue.current.unshift(next); });
  }, []);

  const startListening = useCallback(async (silent = false) => {
    const el = keepAlive.current;
    if (el) { el.loop = true; el.src = silentWav(); void el.play().catch(() => {}); }
    setListening(true);
    try {
      if ("mediaSession" in navigator) {
        navigator.mediaSession.metadata = new MediaMetadata({ title: "Lumière dispatch", artist: "Live channel", album: "Radio" });
        navigator.mediaSession.playbackState = "playing";
      }
    } catch { /* older browsers */ }
    try { await (navigator as Navigator & { wakeLock?: { request: (t: string) => Promise<unknown> } }).wakeLock?.request("screen"); } catch { /* not supported */ }
    if (!silent) toast(t("Listening mode on — dispatch voice keeps playing with the screen off", "常听模式已开启 —— 息屏后对讲语音仍会继续播放"), "ok");
  }, [t]);

  const stopListening = useCallback(() => {
    keepAlive.current?.pause();
    player.current?.pause();
    queue.current = []; playing.current = false;
    setListening(false);
    try { if ("mediaSession" in navigator) navigator.mediaSession.playbackState = "paused"; } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    if (localStorage.getItem("radio_listen") === "1") void startListening(true);
    /* browsers only allow audio after a gesture: resume the session on the first tap */
    const resume = () => { if (listeningRef.current) { const el = keepAlive.current; if (el && el.paused) void el.play().catch(() => {}); } };
    document.addEventListener("pointerdown", resume, { passive: true });
    return () => document.removeEventListener("pointerdown", resume);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onVis = () => {
      if (!listeningRef.current) return;
      if (document.visibilityState === "visible") {
        const el = keepAlive.current;
        if (el && el.paused) void el.play().catch(() => {});
        pump();
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [pump]);

  const load = useCallback(async (incremental = false) => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    try {
      const r = await (await api(`/api/radio?channel=${encodeURIComponent(channel)}&after=${incremental ? after.current : 0}`)).json();
      if (!r.ok) { setLoading(false); loadingRef.current = false; return; }
      setMe(r.me); setGroups(r.groups || []); setContacts(r.contacts || []); setCalls(r.calls || []); setSession(r.session || null); if (r.admins) setPartnerList((old) => old.length ? old : (r.admins || []).map((a: { id: number; name: string }) => ({ id: a.id, name: a.name })));
      const first = (r.groups || [])[0];
      if (!channel && first) { setChannel(`group:${first.id}`); loadingRef.current = false; return; }
      const incoming: Msg[] = r.messages || [];
      if (incoming.length) {
        after.current = Math.max(after.current, ...incoming.map((m) => m.id));
        setMessages((old) => incremental ? [...old, ...incoming.filter((m) => !old.some((x) => x.id === m.id))].slice(-80) : incoming);
        if (incremental) {
          for (const m of incoming) {
            if (m.mine || m.kind !== "audio" || played.current.has(m.id)) continue;
            played.current.add(m.id);
            /* listen mode: queue it even when the phone is locked; otherwise only when the tab is on screen */
            if (listeningRef.current || document.visibilityState === "visible") { queue.current.push({ id: m.id, src: m.audio }); pump(); }
            else toast(t("New dispatch voice — open the radio to listen", "收到调度语音，打开对讲收听"));
          }
        }
      }
      setLoading(false);
    } catch { setLoading(false); }
    loadingRef.current = false;
  }, [channel, pump, t]);

  useEffect(() => { after.current = 0; setMessages([]); setLoading(true); void load(); }, [channel, load]);
  /* a live dispatch is polled twice a second so voice lands like a walkie-talkie; idle channels stay light */
  useEffect(() => { const i = setInterval(() => void load(true), session ? 1800 : 4000); return () => clearInterval(i); }, [load, session]);

  /* when the admin pulls my group in, jump straight into it */
  useEffect(() => {
    if (!session) return;
    const ch = `group:${session.groupId}`;
    if (channel !== ch && groups.some((g) => g.id === session.groupId)) { setChannel(ch); toast(t("The platform admin pulled you into a live dispatch", "总台把你拉进了实时对讲"), "ok"); }
  }, [session, channel, groups, t]);

  const send = async (kind: "text" | "audio", audio = "", body = "", duration = 0) => {
    if (!channel || sending) return;
    setSending(true);
    const groupId = channel.startsWith("group:") ? Number(channel.slice(6)) : undefined;
    const recipientId = channel.startsWith("direct:") ? Number(channel.slice(7)) : undefined;
    const r = await post<{ message?: Msg }>("/api/radio", { action: "send", kind, audio, body, duration, groupId, recipientId });
    setSending(false);
    if (!r.ok) return toast(r.error || "Could not send", "err");
    if (r.message) { setMessages((old) => [...old, { ...r.message!, mine: true, senderName: me?.name || "Me", senderAvatar: "" }]); after.current = Math.max(after.current, r.message.id); }
    setText("");
  };
  const enableSound = async () => {
    if (listening) { localStorage.setItem("radio_listen", "0"); stopListening(); return; }
    localStorage.setItem("radio_listen", "1");
    await startListening();
  };
  const joinSession = async (groupId: number) => {
    setChannel(`group:${groupId}`);
    if (!listening) { localStorage.setItem("radio_listen", "1"); await startListening(); }
    void load(true);
  };
  const endSession = async (groupId: number) => {
    const r = await post("/api/radio", { action: "session.end", groupId });
    if (!r.ok) return toast(r.error || "Could not end the dispatch", "err");
    setSession(null); toast(t("Live dispatch ended", "对讲已结束"), "ok");
  };
  const currentName = channel.startsWith("direct:") ? contacts.find((c) => c.id === Number(channel.slice(7)))?.name || t("Private", "私聊") : groups.find((g) => `group:${g.id}` === channel)?.name || t("Dispatch group", "对讲小组");
  const allowed = (me?.hasRadio ?? false) || me?.role === "admin";

  return (
    <div className="space-y-4">
      <audio ref={keepAlive} loop playsInline preload="auto" className="hidden" />
      <audio ref={player} playsInline preload="auto" className="hidden" />
      <div className="card p-4 sm:p-5 flex flex-wrap items-center gap-3 justify-between">
        <div className="flex items-center gap-3"><span className="h-11 w-11 rounded-2xl bg-ink text-gold-light grid place-items-center"><RadioIcon size={22} /></span><div><h2 className="font-display text-2xl">{t("Dispatch radio", "调度对讲")}</h2><p className="text-xs text-stone-500">{t("Internal staff tool — not shown on the public website", "内部员工工具 —— 不在公开网站显示")}</p></div></div>
        <div className="flex flex-wrap gap-2 items-center"><InstallRadio /><button onClick={() => void enableSound()} className={`btn btn-sm ${listening ? "btn-dark" : "btn-outline"}`}>{listening ? <Volume2 size={14} /> : <VolumeX size={14} />}{listening ? t("Listening", "常听中") : t("Enable sound", "开启声音")}</button><button onClick={async () => { const r = await enablePush().catch(() => "error"); toast(r === "granted" ? t("Lock-screen alerts enabled", "息屏提醒已开启") : t("Open the site in its own browser tab and allow notifications", "请在独立浏览器标签页打开并允许通知"), r === "granted" ? "ok" : "err"); }} className="btn btn-outline btn-sm"><BellRing size={14} />{t("Alerts", "提醒")}</button></div>
      </div>
      {session && groups.some((g) => g.id === session.groupId) && (
        <div className="card p-4 flex flex-wrap items-center gap-3 border-gold/40">
          <span className="h-11 w-11 rounded-2xl bg-gold text-white grid place-items-center pulse-ring"><Megaphone size={20} /></span>
          <div className="flex-1 min-w-0"><div className="font-display text-xl truncate">{session.title}</div><div className="text-xs text-stone-500">{t("The platform admin is live — join to hear and talk", "总台正在实时对讲 —— 点击加入即可收听和发言")}</div></div>
          <button onClick={() => void joinSession(session.groupId)} className="btn btn-gold btn-sm">{listening ? t("In the channel", "已在频道") : t("Join", "加入")}</button>
          {(me?.role === "admin" || session.startedBy === me?.id) && <button onClick={() => void endSession(session.groupId)} className="btn btn-outline btn-sm"><PhoneOff size={13} />{t("End", "结束")}</button>}
        </div>
      )}
      {me && !allowed && (
        <div className="card p-6 text-center">
          <Headphones className="mx-auto text-gold" size={30} />
          <h3 className="font-display text-3xl mt-3">{t("Dispatch access not enabled yet", "对讲权限尚未开通")}</h3>
          <p className="text-sm text-stone-500 mt-2 max-w-md mx-auto">{t("Only the platform admin can add staff to a dispatch group. Ask your manager to request access, or message the concierge from your member centre.", "只有总后台可以把员工加入对讲小组。请联系店长申请开通，或在会员中心联系平台。")}</p>
        </div>
      )}
      {allowed && (
        <>
          {me?.role === "admin" && <GroupAdmin groups={groups} partners={partnerList} onChanged={() => { void load(true); }} onPulled={(gid) => void joinSession(gid)} />}
          <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-800">{t("No install needed: open this page in any browser and tap “Enable sound”. While listening mode is on the page keeps an audio session, so dispatch voice still plays with the screen off. Push alerts wake the phone when the tab is closed.", "无需安装：任意浏览器打开本页，点「开启声音」即可。常听模式会保持音频会话，息屏后调度语音仍会播放；标签关闭时靠锁屏推送叫醒。")}</div>
          <div className="grid lg:grid-cols-[250px_1fr] gap-4">
            <aside className="card p-3 space-y-4 self-start max-h-[70vh] overflow-auto">
              <div><div className="eyebrow px-2 mb-2 flex items-center gap-1"><Users size={12} />{t("Groups", "小组")}</div>{groups.map((g) => <button key={g.id} onClick={() => setChannel(`group:${g.id}`)} className={`w-full text-left rounded-xl px-3 py-2.5 text-sm flex items-center gap-2 ${channel === `group:${g.id}` ? "bg-ink text-white" : "hover:bg-cream"}`}><RadioIcon size={14} className="text-gold" /><span className="flex-1 truncate">{g.name}</span><span className="text-[10px] opacity-60">{g.memberCount}</span><ChevronRight size={13} className="opacity-50" /></button>)}</div>
              <div><div className="eyebrow px-2 mb-2">{t("Private / call", "私聊 / 通话")}</div><div className="space-y-1">{contacts.map((c) => <div key={c.id} className={`rounded-xl p-2 flex items-center gap-2 ${channel === `direct:${c.id}` ? "bg-cream" : ""}`}><button onClick={() => setChannel(`direct:${c.id}`)} className="flex items-center gap-2 flex-1 min-w-0 text-left"><Avatar src={c.avatar} name={c.name} size={32} /><span className="min-w-0"><span className="block text-xs font-medium truncate notranslate" translate="no">{c.name}</span><span className="block text-[10px] text-stone-500 truncate">{c.onDuty ? "● " : ""}{c.title || c.role}</span></span></button><button onClick={() => void callRef.current?.start(c.id)} aria-label={`Call ${c.name}`} className="h-8 w-8 rounded-full bg-gold/10 text-gold-dark grid place-items-center hover:bg-gold hover:text-white"><Phone size={13} /></button></div>)}{!contacts.length && <div className="text-xs text-stone-400 p-2">{t("You are the only member of this group.", "此小组暂时只有你一人。")}</div>}</div></div>
            </aside>
            <section className="card overflow-hidden flex flex-col min-h-[520px]">
              <div className="p-4 border-b hairline flex items-center gap-2"><Headphones size={18} className="text-gold" /><div className="flex-1"><div className="font-display text-2xl">{currentName}</div><div className="text-[11px] text-stone-500">{channel.startsWith("direct:") ? t("Only the two of you can see this channel", "只有你们两人能看到此频道") : t("Everyone in this group hears the message", "小组内所有人都会收到")}</div></div>{channel.startsWith("direct:") && <button onClick={() => void callRef.current?.start(Number(channel.slice(7)))} className="btn btn-dark btn-sm"><Phone size={13} />{t("Voice call", "语音通话")}</button>}</div>
              <div className="flex-1 overflow-auto p-4 space-y-3 bg-[#fbf8f3] max-h-[44vh]">
                {loading && <div className="text-center text-sm text-stone-400 py-8">{t("Opening the channel…", "正在打开频道…")}</div>}
                {!loading && !messages.length && <Empty text={t("No voice notes yet — hold the microphone to dispatch", "还没有语音，按住麦克风开始调度")} />}
                {messages.map((m) => <div key={m.id} className={`flex gap-2 ${m.mine ? "flex-row-reverse" : ""}`}><Avatar src={m.senderAvatar} name={m.senderName} size={30} /><div className={`max-w-[82%] rounded-2xl p-3 ${m.mine ? "bg-ink text-white rounded-br-sm" : "bg-white border border-gold/15 rounded-bl-sm"}`}><div className={`text-[10px] mb-1 ${m.mine ? "text-white/60" : "text-stone-400"}`}><span className="notranslate" translate="no">{m.senderName}</span> · {fmtDate(m.createdAt)}{m.recipientId && !m.mine ? ` · ${t("private", "私聊")}` : ""}</div>{m.kind === "audio" ? <audio controls preload="none" src={m.audio} className="w-64 max-w-full h-9" /> : <div className="text-sm whitespace-pre-wrap">{m.body}</div>}{m.kind === "audio" && <div className="text-[10px] opacity-60 mt-1">{m.duration}s</div>}</div></div>)}
              </div>
              <div className="p-4 border-t hairline space-y-3"><TalkButton disabled={!channel || sending} onAudio={(audio, duration) => send("audio", audio, "", duration)} /><div className="flex gap-2"><input className="input" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && void send("text", "", text)} placeholder={t("Quick text dispatch…", "快速文字调度…")} /><button disabled={!text.trim() || sending} onClick={() => void send("text", "", text)} className="btn btn-gold !px-4" aria-label="Send dispatch"><Send size={16} /></button></div><div className="text-[10px] text-stone-400 flex items-center gap-1"><Check size={11} />{t("Voice notes are stored for replay; live call audio is peer-to-peer and not recorded.", "语音留言可回放；实时通话为点对点传输，不录音。")}</div></div>
            </section>
          </div>
          <VoiceCalls ref={callRef} me={me || { id: 0, name: "" }} contacts={contacts} calls={calls} refresh={() => void load(true)} />
        </>
      )}
    </div>
  );
}
