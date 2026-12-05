/**
 * Budget price list (AED, excl. 5% VAT) — benchmarked against neighbourhood ladies salons in Deira, Karama,
 * Al Nahda and International City (e.g. eyebrow threading 10, manicure 40, pedicure 50, gel manicure 70,
 * keratin from 250, hair botox from 300, HydraFacial 200, lash extensions 100–120, full body wax 200).
 * Every price stays editable in Admin → Services & prices.
 */
export const BUDGET_PRICES: Record<string, number> = {
  // hair
  "Wash & Blow Dry — Short": 35, "Wash & Blow Dry — Long": 50, "Women's Haircut & Blow Dry": 60, "Fringe / Bangs Trim": 15,
  "Hollywood Waves & Curls": 60, "Evening Updo & Hairstyling": 100, "Girls' Haircut (Under 12)": 25, "Tape-in Hair Extensions (Full Set)": 550,
  // colour
  "Root Touch-Up": 80, "Full Hair Colour — Medium": 150, "Balayage": 380, "Full Head Highlights": 300, "Ombré / Sombré": 320,
  "Toner & Gloss": 70, "Colour Correction (from)": 450, "Bleach & Lightening": 200,
  // keratin & botox
  "Keratin Treatment — Short Hair": 250, "Keratin Treatment — Medium Hair": 350, "Keratin Treatment — Long Hair": 450,
  "Hair Botox — Short Hair": 300, "Hair Botox — Long Hair": 400, "Brazilian Blowout": 400, "Nanoplastia Smoothing": 480,
  "Cysteine Smoothing (Formaldehyde-free)": 420, "Olaplex Bond Repair": 100, "K18 Molecular Repair": 110, "Kérastase Fusio-Dose Ritual": 90,
  "Moroccanoil Hair Spa": 70, "Scalp Detox Treatment": 80,
  // nails
  "Classic Manicure": 40, "Gel Manicure": 70, "Russian Manicure": 110, "BIAB Builder Gel": 120, "Acrylic Extensions — Full Set": 150,
  "Gel Extensions / Polygel": 160, "Nail Art (Full Set)": 30, "Gel Removal": 20, "French Tips Add-on": 15, "Classic Pedicure": 50,
  "Gel Pedicure": 90, "Spa Pedicure with Scrub & Mask": 95, "Medical Pedicure": 120, "Gel Mani-Pedi Combo": 150,
  // lashes & brows
  "Classic Lash Extensions": 120, "Hybrid Lash Extensions": 160, "Volume Lash Extensions": 200, "Mega Volume Lashes": 260,
  "Lash Infill (2–3 weeks)": 80, "Lash Lift & Tint": 100, "Brow Lamination & Tint": 100, "Henna Brows": 50, "Brow Shaping & Tint": 35, "Microblading": 650,
  // threading & waxing
  "Eyebrow Threading": 10, "Upper Lip Threading": 5, "Full Face Threading": 35, "Full Legs Waxing": 55, "Half Legs Waxing": 30,
  "Full Arms Waxing": 40, "Underarms Waxing": 20, "Brazilian / Hollywood Wax": 60, "Full Body Waxing": 200, "Sugaring — Full Legs": 70,
  // facials
  "Deep Cleansing Facial": 90, "HydraFacial Signature": 200, "HydraFacial Platinum": 300, "24K Gold Facial": 180, "Oxygen Infusion Facial": 190,
  "Anti-Ageing Collagen Facial": 180, "Chemical Peel": 180, "Microneedling": 320, "Dermaplaning": 130, "LED Light Therapy (Add-on)": 50,
  // aesthetics & laser
  "Botox Anti-Wrinkle — 1 Area": 450, "Botox Anti-Wrinkle — 3 Areas": 990, "Lip Filler (1 ml)": 900, "Profhilo Skin Booster": 1200,
  "Laser Hair Removal — Full Body": 350, "Laser Hair Removal — Underarms": 50, "Laser Hair Removal — Full Legs": 180,
  // massage & Moroccan bath
  "Swedish Massage (60 min)": 120, "Deep Tissue Massage (60 min)": 150, "Hot Stone Massage (75 min)": 180, "Aromatherapy Massage (60 min)": 130,
  "Lymphatic Drainage Massage": 160, "Prenatal Massage": 150, "Head, Neck & Shoulder Massage": 50, "Foot Reflexology": 70,
  "Classic Moroccan Bath": 100, "Royal Moroccan Bath": 180, "Body Scrub & Wrap": 110,
  // makeup
  "Soft Glam / Day Makeup": 150, "Full Glam / Evening Makeup": 250, "Makeup + Hairstyling": 320, "Bridal Makeup & Hair": 1200,
  "Bridesmaid / Guest Glam": 260, "Strip Lashes Add-on": 20,
  // henna
  "Henna — One Hand (Simple)": 25, "Henna — Both Hands Full": 80, "Henna — Feet": 50, "Bridal Henna": 400,
  // packages
  "Bridal Glow Package": 1800, "Pamper Day Package": 399, "Mother & Daughter Mani-Pedi": 170, "Pre-Event Express (Blow Dry + Gel Mani)": 95,
};
