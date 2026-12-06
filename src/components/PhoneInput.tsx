"use client";
import { useEffect, useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";

/** Dial-code + local number, stored as one international string for WhatsApp links. */
export const DIAL_CODES = [
  ["AE", "+971", "UAE"], ["CN", "+86", "China"], ["US", "+1", "USA / Canada"], ["GB", "+44", "UK"], ["IN", "+91", "India"],
  ["PK", "+92", "Pakistan"], ["PH", "+63", "Philippines"], ["RU", "+7", "Russia"], ["SA", "+966", "Saudi Arabia"], ["QA", "+974", "Qatar"],
  ["KW", "+965", "Kuwait"], ["BH", "+973", "Bahrain"], ["OM", "+968", "Oman"], ["EG", "+20", "Egypt"], ["JO", "+962", "Jordan"],
  ["LB", "+961", "Lebanon"], ["FR", "+33", "France"], ["DE", "+49", "Germany"], ["ES", "+34", "Spain"], ["IT", "+39", "Italy"],
  ["TR", "+90", "Türkiye"], ["IR", "+98", "Iran"], ["JP", "+81", "Japan"], ["KR", "+82", "Korea"], ["AU", "+61", "Australia"],
  ["SG", "+65", "Singapore"], ["MY", "+60", "Malaysia"], ["ID", "+62", "Indonesia"], ["TH", "+66", "Thailand"], ["VN", "+84", "Vietnam"],
  ["LK", "+94", "Sri Lanka"], ["NP", "+977", "Nepal"], ["BD", "+880", "Bangladesh"], ["NG", "+234", "Nigeria"], ["ZA", "+27", "South Africa"],
] as const;

export function splitPhone(value: string) {
  const raw = String(value || "").trim();
  const hit = [...DIAL_CODES].sort((a, b) => b[1].length - a[1].length).find((x) => raw.replace(/[\s()-]/g, "").startsWith(x[1]));
  if (hit) return { code: hit[1], number: raw.slice(raw.indexOf(hit[1]) + hit[1].length).replace(/[^\d]/g, "") };
  return { code: "+971", number: raw.replace(/[^\d]/g, "") };
}
export const joinPhone = (code: string, number: string) => `${code}${number.replace(/[^\d]/g, "") ? ` ${number.replace(/[^\d]/g, "")}` : ""}`;

export default function PhoneInput({ value, onChange, required = false, placeholder = "50 123 4567", className = "" }: {
  value: string; onChange: (v: string) => void; required?: boolean; placeholder?: string; className?: string;
}) {
  const initial = useMemo(() => splitPhone(value), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [code, setCode] = useState(initial.code);
  const [number, setNumber] = useState(initial.number);
  useEffect(() => {
    const p = splitPhone(value);
    if (joinPhone(p.code, p.number) !== joinPhone(code, number)) { setCode(p.code); setNumber(p.number); }
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps
  const update = (c: string, n: string) => { setCode(c); setNumber(n); onChange(joinPhone(c, n)); };
  return (
    <div className={`flex gap-2 ${className}`} dir="ltr">
      <div className="relative shrink-0">
        <select aria-label="Country code" className="input w-[112px] appearance-none pr-7" value={code} onChange={(e) => update(e.target.value, number)}>
          {DIAL_CODES.map(([iso, dial, country]) => <option key={iso} value={dial}>{dial} {iso}</option>)}
        </select>
        <ChevronDown size={13} className="absolute right-2.5 top-3.5 pointer-events-none text-stone-400" />
      </div>
      <input type="tel" inputMode="tel" autoComplete="tel-national" aria-label="Phone number" className="input" required={required} value={number} onChange={(e) => update(code, e.target.value.replace(/[^\d\s()-]/g, ""))} placeholder={placeholder} />
    </div>
  );
}
