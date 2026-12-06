"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, Check, ChevronDown, Download, FileImage, Keyboard, PackagePlus, QrCode, ScanLine, Search, StopCircle, X, Zap } from "lucide-react";
import jsQR from "jsqr";
import { useLang } from "./LangProvider";
import { toast } from "./dialog";
import { post } from "@/lib/utils";

export type ScanItem = { id: number; name: string; sku: string; warehouseId: number; stock: number; unit: string; minStock?: number; cost?: number };
export type ScanWarehouse = { id: number; name: string };
type Mode = "manual" | "scan" | "photo";
type MoveType = "in" | "out";
type Detector = { detect: (source: CanvasImageSource) => Promise<{ rawValue: string }[]> };

const asError = (e: unknown) => (e instanceof Error ? e.message : String(e));

/** Read a file into a canvas and a compressed evidence image (works with iPhone / Android camera capture). */
async function readImage(file: File, max = 1400): Promise<{ canvas: HTMLCanvasElement; dataUrl: string }> {
  const data = await new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(new Error("Could not read the photo"));
    r.readAsDataURL(file);
  });
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const i = new Image();
    i.onload = () => resolve(i);
    i.onerror = () => reject(new Error("Unsupported image"));
    i.src = data;
  });
  const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
  canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
  return { canvas, dataUrl: canvas.toDataURL("image/jpeg", 0.78) };
}

function codeFromCanvas(canvas: HTMLCanvasElement, detector?: Detector | null): Promise<string> {
  return (async () => {
    if (detector) {
      try {
        const found = await detector.detect(canvas);
        if (found[0]?.rawValue) return found[0].rawValue;
      } catch {
        /* fall through to the pure-JS QR reader */
      }
    }
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return "";
    const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const qr = jsQR(image.data, image.width, image.height, { inversionAttempts: "attemptBoth" })?.data || "";
    if (qr) return qr;
    // ZXing covers Code 128 / EAN / UPC on browsers without BarcodeDetector (notably iOS Safari).
    try {
      const { BrowserMultiFormatReader } = await import("@zxing/library");
      const reader = new BrowserMultiFormatReader();
      const result = await reader.decodeFromImageUrl(canvas.toDataURL("image/png"));
      return result?.getText() || "";
    } catch {
      return "";
    }
  })();
}

function parseOcr(text: string) {
  const lines = text.split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
  const labelled = text.match(/(?:sku|code|barcode|item\s*code|货号|编码)\s*[:#\-]?\s*([A-Z0-9][A-Z0-9_\-/]{2,})/i);
  const token = labelled?.[1] || text.match(/\b[A-Z]{1,8}[-_][A-Z0-9][A-Z0-9_\-/]{2,}\b/i)?.[0] || text.match(/\b\d{8,14}\b/)?.[0] || "";
  const name = lines.find((l) => !/^(?:sku|code|barcode|item|qty|quantity|货号|编码)/i.test(l) && !/^[A-Z0-9_\-/]{4,}$/i.test(l) && l.length > 2) || lines[0] || "";
  return { code: token.toUpperCase(), name: name.slice(0, 120), raw: text.slice(0, 1200) };
}

export default function StockScanner({ items, warehouses, defaultType = "out", compact = false, onComplete }: {
  items: ScanItem[]; warehouses: ScanWarehouse[]; defaultType?: MoveType; compact?: boolean; onComplete?: () => void;
}) {
  const { t } = useLang();
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("manual");
  const [type, setType] = useState<MoveType>(defaultType);
  const [warehouseId, setWarehouseId] = useState(warehouses[0]?.id || 0);
  const [itemId, setItemId] = useState(0);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [qty, setQty] = useState("1");
  const [note, setNote] = useState("");
  const [bookingCode, setBookingCode] = useState("");
  const [found, setFound] = useState<ScanItem | null>(null);
  const [createNew, setCreateNew] = useState(false);
  const [photo, setPhoto] = useState("");
  const [rawOcr, setRawOcr] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [ocrBusy, setOcrBusy] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);
  const [label, setLabel] = useState<{ code: string; dataUrl: string } | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const detectorRef = useRef<Detector | null>(null);
  const cameraFile = useRef<HTMLInputElement>(null);
  const photoFile = useRef<HTMLInputElement>(null);

  const available = items.filter((i) => !warehouseId || i.warehouseId === warehouseId);
  const selected = found || items.find((i) => i.id === itemId) || null;

  const stopCamera = () => {
    if (scanTimer.current) clearInterval(scanTimer.current);
    scanTimer.current = null;
    streamRef.current?.getTracks().forEach((x) => x.stop());
    streamRef.current = null;
    setCameraOn(false);
  };
  useEffect(() => () => stopCamera(), []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (mode !== "scan") stopCamera(); }, [mode]); // eslint-disable-line react-hooks/exhaustive-deps

  const lookup = async (value = code) => {
    const v = value.trim();
    if (!v) { setFound(null); return; }
    setStatus(t("Looking up code…", "正在查找编码…"));
    const r = await post<{ item?: ScanItem | null; matches?: ScanItem[] }>("/api/inventory", { action: "lookup", code: v });
    if (!r.ok) { setStatus(r.error || "Lookup failed"); return; }
    if (r.item) {
      setFound(r.item); setItemId(r.item.id); setCode(r.item.sku); setName(r.item.name); setWarehouseId(r.item.warehouseId); setCreateNew(false);
      setStatus(t(`Matched ${r.item.name} · ${r.item.stock} ${r.item.unit} in stock`, `已匹配 ${r.item.name} · 库存 ${r.item.stock} ${r.item.unit}`));
    } else {
      setFound(null); setItemId(0);
      setStatus(r.matches?.length ? t("Several items match — choose one from the list", "有多个匹配，请从列表选择") : t("No existing code — confirm the name and a new code will be generated", "未找到编码 —— 确认名称后将自动生成新编码"));
    }
  };

  const acceptCode = async (value: string, method: Mode) => {
    const clean = value.trim();
    if (!clean) return false;
    setCode(clean);
    setMode(method);
    await lookup(clean);
    return true;
  };

  const startCamera = async () => {
    setStatus("");
    if (!navigator.mediaDevices?.getUserMedia) { setStatus(t("Live camera is unavailable here — use “Upload scan photo” instead.", "此处无法使用实时摄像头 —— 请改用“上传扫码照片”。")); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
      streamRef.current = stream;
      setCameraOn(true);
      // wait one frame for the video element to mount
      requestAnimationFrame(async () => {
        if (videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play().catch(() => {}); }
        const W = window as unknown as { BarcodeDetector?: new (o?: { formats?: string[] }) => Detector };
        if (W.BarcodeDetector) { try { detectorRef.current = new W.BarcodeDetector({ formats: ["qr_code", "code_128", "code_39", "ean_13", "ean_8", "upc_a", "upc_e", "data_matrix"] }); } catch { detectorRef.current = null; } }
        const canvas = document.createElement("canvas");
        scanTimer.current = setInterval(async () => {
          const video = videoRef.current;
          if (!video || video.readyState < 2 || !video.videoWidth) return;
          canvas.width = video.videoWidth; canvas.height = video.videoHeight;
          canvas.getContext("2d")!.drawImage(video, 0, 0);
          const value = await codeFromCanvas(canvas, detectorRef.current);
          if (value) { stopCamera(); await acceptCode(value, "scan"); toast(t("Code scanned", "扫码成功"), "ok"); }
        }, 450);
      });
    } catch (e) {
      stopCamera();
      setStatus(t("Camera permission was not granted. You can still upload a scan photo or enter the code manually.", "未获得摄像头权限。仍可上传扫码照片或手动输入编码。") + ` (${asError(e).slice(0, 80)})`);
    }
  };

  const onScanPhoto = async (file?: File) => {
    if (!file) return;
    setBusy(true); setStatus(t("Reading QR / barcode…", "正在读取二维码 / 条码…"));
    try {
      const { canvas, dataUrl } = await readImage(file);
      setPhoto(dataUrl);
      const value = await codeFromCanvas(canvas, detectorRef.current);
      if (value) { await acceptCode(value, "scan"); setStatus(t("Code read — please confirm quantity and direction", "已读取编码 —— 请确认数量与出入库方向")); }
      else setStatus(t("No code found in this photo. Try a closer, sharper photo or use Photo OCR.", "照片中未找到编码。请拍近一点、清晰一点，或改用拍照 OCR。"));
    } catch (e) { setStatus(asError(e)); }
    setBusy(false);
  };

  const onOcrPhoto = async (file?: File) => {
    if (!file) return;
    setOcrBusy(true); setStatus(t("Reading the label photo…", "正在识别标签照片…")); setRawOcr("");
    try {
      const { canvas, dataUrl } = await readImage(file, 1600);
      setPhoto(dataUrl);
      const qr = await codeFromCanvas(canvas, detectorRef.current);
      if (qr) { await acceptCode(qr, "photo"); setStatus(t("Barcode found in the photo", "照片中已识别条码")); return; }
      const { createWorker } = await import("tesseract.js");
      const worker = await createWorker("eng+chi_sim", 1, { workerPath: "/ocr/worker.min.js", corePath: "/ocr/tesseract-core-lstm.wasm.js", langPath: "/ocr", workerBlobURL: false, cacheMethod: "none" });
      try {
        const result = await worker.recognize(dataUrl);
        const parsed = parseOcr(result.data.text || "");
        setRawOcr(parsed.raw); setName(parsed.name); setCode(parsed.code);
        setCreateNew(!parsed.code);
        if (parsed.code) await lookup(parsed.code);
        else if (parsed.name) await lookup(parsed.name);
        setStatus(parsed.code ? t("Text recognised — check the code before saving", "文字已识别 —— 保存前请核对编码") : t("No code found. Enter or confirm the product name; a code will be generated on save.", "未识别到编码。请确认产品名称，保存时自动生成编码。"));
      } finally { await worker.terminate(); }
    } catch (e) {
      setStatus(t("OCR could not read this photo. You can still enter the name/code manually and save with the photo as evidence.", "OCR 无法识别此照片。仍可手动输入名称/编码，照片会作为凭证保存。") + ` (${asError(e).slice(0, 80)})`);
    } finally { setOcrBusy(false); }
  };

  const submit = async () => {
    if (busy) return;
    if (!selected && !createNew) { setStatus(t("Choose an item, or enable ‘create new code’ for an unlabelled product", "请选择物品，或为无编码产品开启“自动生成编码”")); return; }
    if (!selected && !name.trim()) { setStatus(t("Enter a product name for the new code", "请填写新编码产品的名称")); return; }
    if (!(Number(qty) > 0)) { setStatus(t("Quantity must be greater than zero", "数量必须大于 0")); return; }
    if (!warehouseId && !selected) { setStatus(t("Choose a warehouse", "请选择仓库")); return; }
    setBusy(true); setStatus("");
    const r = await post<{ item?: ScanItem; createdSku?: string }>("/api/inventory", {
      action: "move", itemId: selected?.id, code: code.trim(), name: name.trim(), warehouseId: selected?.warehouseId || warehouseId,
      type, qty: Number(qty), note, bookingCode, method: mode === "manual" ? "manual" : mode === "scan" ? "scan" : "photo", photo, create: !selected && createNew,
    });
    setBusy(false);
    if (!r.ok) { setStatus(r.error || "Could not save"); toast(r.error || "Could not save", "err"); return; }
    const newCode = r.createdSku || r.item?.sku || code;
    toast(r.createdSku ? t(`Saved. New code generated: ${newCode}`, `已保存，自动生成编码：${newCode}`) : t(`${type === "in" ? "Stock in" : "Stock out"} saved ✓`, `${type === "in" ? "入库" : "出库"}已保存 ✓`), "ok");
    if (r.createdSku) await makeLabel(newCode);
    setStatus(t(`Saved ${qty} ${selected?.unit || "pcs"} · ${type === "in" ? "in" : "out"}`, `已保存 ${qty} ${selected?.unit || "件"} · ${type === "in" ? "入库" : "出库"}`));
    setQty("1"); setNote(""); setBookingCode(""); setPhoto(""); setRawOcr("");
    setFound(null); setItemId(0); setCode(""); setName(""); setCreateNew(false);
    onComplete?.();
    router.refresh();
  };

  const makeLabel = async (value = selected?.sku || code) => {
    if (!value) return;
    const r = await post<{ code: string; dataUrl: string }>("/api/inventory", { action: "label", code: value });
    if (r.ok && r.dataUrl) setLabel({ code: r.code, dataUrl: r.dataUrl });
    else toast(r.error || "Could not create label", "err");
  };

  return (
    <div className="card overflow-hidden" data-stock-scanner>
      <div className="p-4 sm:p-5 border-b hairline flex flex-wrap items-center justify-between gap-3">
        <div><h3 className="font-display text-2xl flex items-center gap-2"><ScanLine size={20} className="text-gold" />{t("Stock in / out", "出入库操作台")}</h3><p className="text-xs text-stone-500 mt-1">{t("Confirm every scan before stock changes", "每次识别后请确认，再写入库存")}</p></div>
        <div className="flex rounded-full bg-cream p-1 text-xs">
          {(["out", "in"] as MoveType[]).map((x) => <button key={x} onClick={() => setType(x)} className={`px-4 py-1.5 rounded-full ${type === x ? "bg-ink text-white" : ""}`}>{x === "out" ? t("Stock out", "出库") : t("Stock in", "入库")}</button>)}
        </div>
      </div>
      <div className="p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-3 gap-1 rounded-2xl bg-cream p-1">
          {([["manual", Keyboard, t("Manual", "手工录入")], ["scan", QrCode, t("Scan", "扫码")], ["photo", Camera, t("Photo OCR", "拍照识别")]] as const).map(([k, I, l]) => (
            <button key={k} onClick={() => setMode(k)} className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-xs ${mode === k ? "bg-white shadow text-gold-dark" : "text-stone-500"}`}><I size={15} />{l}</button>
          ))}
        </div>

        {mode === "manual" && (
          <div><span className="label">{t("Item", "物品")}</span><select aria-label="Item" className="input" value={itemId} onChange={(e) => { const id = Number(e.target.value); const it = items.find((x) => x.id === id); setItemId(id); setFound(it || null); setCode(it?.sku || ""); setName(it?.name || ""); setCreateNew(false); }}>
            <option value={0}>{t("Choose an item…", "选择物品…")}</option>{available.map((i) => <option key={i.id} value={i.id}>{i.name} · {i.sku} · {i.stock} {i.unit}</option>)}
          </select></div>
        )}

        {mode === "scan" && (
          <div className="space-y-3">
            <div className="grid sm:grid-cols-2 gap-2">
              {!cameraOn ? <button onClick={startCamera} className="btn btn-dark"><Camera size={15} />{t("Start camera scan", "打开摄像头扫码")}</button> : <button onClick={stopCamera} className="btn btn-dark"><StopCircle size={15} />{t("Stop camera", "关闭摄像头")}</button>}
              <button onClick={() => cameraFile.current?.click()} className="btn btn-outline"><FileImage size={15} />{t("Upload scan photo", "上传扫码照片")}</button>
              <input ref={cameraFile} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => onScanPhoto(e.target.files?.[0])} />
            </div>
            {cameraOn && <video ref={videoRef} playsInline muted className="w-full aspect-video rounded-2xl bg-ink object-cover" />}
            <p className="text-[11px] text-stone-400">{t("QR, Code 128, EAN and UPC are supported. iPhone / Android can also upload a camera photo.", "支持 QR、Code 128、EAN、UPC；手机也可直接拍照上传。")}</p>
          </div>
        )}

        {mode === "photo" && (
          <div className="space-y-3">
            <button disabled={ocrBusy} onClick={() => photoFile.current?.click()} className="btn btn-gold w-full"><Camera size={16} />{ocrBusy ? t("Recognising…", "识别中…") : t("Take / upload a label photo", "拍照 / 上传标签照片")}</button>
            <input ref={photoFile} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => onOcrPhoto(e.target.files?.[0])} />
            <p className="text-[11px] text-stone-400">{t("OCR reads the label on your device. No barcode? Confirm the name and we generate a new SKU automatically.", "OCR 在本机识别标签文字。没有条码？确认名称后自动生成新 SKU。")}</p>
            {ocrBusy && <div className="h-1.5 rounded-full bg-cream overflow-hidden"><div className="h-full w-1/2 bg-gold animate-pulse" /></div>}
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-3">
          <div><span className="label">{t("Code / SKU", "编码 / SKU")}</span><div className="flex gap-2"><input data-stock-code aria-label="Code or SKU" className="input font-mono text-sm" value={code} onChange={(e) => { setCode(e.target.value); setFound(null); setItemId(0); }} placeholder="LM-… / 690123…" /><button onClick={() => lookup()} className="btn btn-outline !px-3" aria-label="Look up code"><Search size={15} /></button></div></div>
          <div><span className="label">{t("Product name", "产品名称")}</span><input aria-label="Product name" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder={t("e.g. Keratin solution 1L", "例如：角蛋白护理液 1L")} /></div>
          <div><span className="label">{t("Warehouse", "仓库")}</span><select aria-label="Warehouse" className="input" value={selected?.warehouseId || warehouseId} disabled={!!selected} onChange={(e) => { setWarehouseId(Number(e.target.value)); setFound(null); setItemId(0); }}>{warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select></div>
          <div><span className="label">{t("Quantity", "数量")} ({selected?.unit || "pcs"})</span><input data-stock-qty aria-label="Quantity" className="input" type="number" min="0.01" step="0.01" value={qty} onChange={(e) => setQty(e.target.value)} /></div>
          <div><span className="label">{t("Booking / purpose", "订单 / 用途")}</span><input aria-label="Booking code" className="input" value={bookingCode} onChange={(e) => setBookingCode(e.target.value)} placeholder={t("Optional booking code", "可选订单号")} /></div>
          <div><span className="label">{t("Note / supplier", "备注 / 供应商")}</span><input aria-label="Note" className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder={t("Batch, supplier, reason…", "批次、供应商、原因…")} /></div>
        </div>

        {selected && <div className="rounded-xl bg-emerald-50 text-emerald-800 px-3 py-2 text-sm flex items-center gap-2"><Check size={15} />{selected.name} · {t("current stock", "当前库存")} {selected.stock} {selected.unit}{selected.minStock !== undefined && selected.stock <= selected.minStock ? ` · ${t("low stock", "低库存")}` : ""}</div>}
        {!selected && <label className="flex items-start gap-2 text-sm rounded-xl bg-gold/5 border border-gold/20 px-3 py-2.5"><input type="checkbox" aria-label="Create new product" className="mt-1 h-4 w-4 accent-[#92703f]" checked={createNew} onChange={(e) => setCreateNew(e.target.checked)} /><span>{t("No existing item — create a new product and generate its code automatically", "没有匹配物品 —— 新建产品并自动生成编码")}</span></label>}
        {photo && <div className="flex items-center gap-3"><img src={photo} alt="Evidence" className="h-20 w-20 rounded-xl object-cover border hairline" /><div className="text-xs text-stone-500 flex-1">{t("Photo evidence will be attached to this movement", "照片将作为本次出入库凭证保存")}</div><button onClick={() => setPhoto("")} aria-label="Remove photo"><X size={16} /></button></div>}
        {rawOcr && <details className="text-xs text-stone-500"><summary className="cursor-pointer flex items-center gap-1"><ChevronDown size={13} />{t("Recognised text", "识别原文")}</summary><pre className="whitespace-pre-wrap bg-cream rounded-xl p-3 mt-2 max-h-32 overflow-auto">{rawOcr}</pre></details>}
        {status && <div className="text-xs text-stone-600 bg-cream rounded-xl px-3 py-2.5">{status}</div>}
        <div className="flex flex-wrap gap-2">
          <button data-stock-submit disabled={busy || ocrBusy} onClick={submit} className="btn btn-gold flex-1 min-w-[180px]"><PackagePlus size={15} />{busy ? "…" : type === "in" ? t("Confirm stock in", "确认入库") : t("Confirm stock out", "确认出库")}</button>
          {(selected || code) && <button onClick={() => makeLabel()} className="btn btn-outline"><QrCode size={15} />{t("Label", "标签")}</button>}
        </div>
        {label && <div className="rounded-2xl border hairline p-4 flex items-center gap-4 bg-white"><img src={label.dataUrl} alt={`QR ${label.code}`} className="h-24 w-24" /><div className="min-w-0"><div className="font-mono text-sm break-all">{label.code}</div><p className="text-xs text-stone-500 mt-1">{t("Print or save this label and scan it next time.", "打印或保存标签，下次直接扫码。")}</p><a href={label.dataUrl} download={`${label.code}.png`} className="btn btn-dark btn-sm mt-3"><Download size={13} />{t("Download QR", "下载二维码")}</a></div></div>}
        {!compact && <div className="text-[11px] text-stone-400 flex items-center gap-1.5"><Zap size={12} className="text-gold" />{t("Every movement records the operator, time, warehouse, quantity, method and optional photo evidence.", "每次操作都会记录操作人、时间、仓库、数量、方式，可附照片凭证。")}</div>}
      </div>
    </div>
  );
}
