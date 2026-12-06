/**
 * Price list (AED, excl. 5% VAT) — aligned to the Natural Star Beauty Saloon Bur Dubai price card
 * supplied by the owner (hair cuts 20–50, wash 20, blowdry 40, hair colour 100, keratin from 150,
 * hair botox / protein / nanoplastia 200, rebonding 150, manicure 50, pedicure 40, gel polish 30,
 * facial 50/100, hydra facial 100, makeup 50, hair spa 50, full leg wax 40, half leg 30, bikini 50,
 * full body with bikini 199, microblading 100, lash extensions 50/100, nail extensions 80/100,
 * body massage 100, eyebrow ~5).
 * Every price stays editable in Admin → Services & prices.
 */
export const BUDGET_PRICES: Record<string, number> = {
  // hair — flyer cuts 20–50, wash 20, blowdry 40
  "Wash & Blow Dry — Short": 40, "Wash & Blow Dry — Long": 50, "Women's Haircut & Blow Dry": 40, "Fringe / Bangs Trim": 15,
  "Hollywood Waves & Curls": 40, "Evening Updo & Hairstyling": 60, "Girls' Haircut (Under 12)": 20, "Tape-in Hair Extensions (Full Set)": 300,
  "Basic Hair Cut": 40, "Bob Cut": 40, "Layer Cut": 50,
  // colour — flyer hair colour 100
  "Root Touch-Up": 60, "Full Hair Colour — Medium": 100, "Balayage": 200, "Full Head Highlights": 150, "Ombré / Sombré": 150,
  "Toner & Gloss": 40, "Colour Correction (from)": 150, "Bleach & Lightening": 100,
  // keratin & botox — flyer keratin from 150, botox/protein/nano 200, rebonding 150
  "Keratin Treatment — Short Hair": 150, "Keratin Treatment — Medium Hair": 180, "Keratin Treatment — Long Hair": 220,
  "Hair Botox — Short Hair": 200, "Hair Botox — Long Hair": 250, "Brazilian Blowout": 180, "Nanoplastia Smoothing": 200,
  "Cysteine Smoothing (Formaldehyde-free)": 180, "Olaplex Bond Repair": 50, "K18 Molecular Repair": 50, "Kérastase Fusio-Dose Ritual": 50,
  "Moroccanoil Hair Spa": 50, "Scalp Detox Treatment": 40, "Protein Treatment": 200, "Rebonding": 150,
  // nails — flyer manicure 50, pedicure 40, gel polish 30, nail extension 80/100
  "Classic Manicure": 40, "Gel Manicure": 60, "Russian Manicure": 80, "BIAB Builder Gel": 80, "Acrylic Extensions — Full Set": 80,
  "Gel Extensions / Polygel": 100, "Nail Art (Full Set)": 20, "Gel Removal": 10, "French Tips Add-on": 15, "Classic Pedicure": 40,
  "Gel Pedicure": 70, "Spa Pedicure with Scrub & Mask": 60, "Medical Pedicure": 80, "Gel Mani-Pedi Combo": 99,
  // lashes & brows — flyer lash extension 50/100, lash lifting 50, micro blading 100
  "Classic Lash Extensions": 50, "Hybrid Lash Extensions": 75, "Volume Lash Extensions": 100, "Mega Volume Lashes": 120,
  "Lash Infill (2–3 weeks)": 40, "Lash Lift & Tint": 50, "Brow Lamination & Tint": 50, "Henna Brows": 30, "Brow Shaping & Tint": 20, "Microblading": 100,
  // threading & waxing — flyer full leg 40, half leg 30, bikini 50, full body w/ bikini 199, eyebrow ~5
  "Eyebrow Threading": 5, "Upper Lip Threading": 5, "Full Face Threading": 30, "Full Legs Waxing": 40, "Half Legs Waxing": 30,
  "Full Arms Waxing": 40, "Underarms Waxing": 15, "Brazilian / Hollywood Wax": 50, "Full Body Waxing": 199, "Sugaring — Full Legs": 50,
  // facials — flyer facial 50/100, hydra facial 100
  "Deep Cleansing Facial": 50, "HydraFacial Signature": 100, "HydraFacial Platinum": 150, "24K Gold Facial": 100, "Oxygen Infusion Facial": 100,
  "Anti-Ageing Collagen Facial": 100, "Chemical Peel": 80, "Microneedling": 150, "Dermaplaning": 60, "LED Light Therapy (Add-on)": 30,
  // aesthetics & laser — medical menu, kept above salon services but cut to budget positioning
  "Botox Anti-Wrinkle — 1 Area": 350, "Botox Anti-Wrinkle — 3 Areas": 750, "Lip Filler (1 ml)": 699, "Profhilo Skin Booster": 899,
  "Laser Hair Removal — Full Body": 199, "Laser Hair Removal — Underarms": 30, "Laser Hair Removal — Full Legs": 99,
  // massage & Moroccan bath — flyer body massage 100
  "Swedish Massage (60 min)": 100, "Deep Tissue Massage (60 min)": 120, "Hot Stone Massage (75 min)": 150, "Aromatherapy Massage (60 min)": 100,
  "Lymphatic Drainage Massage": 120, "Prenatal Massage": 120, "Head, Neck & Shoulder Massage": 30, "Foot Reflexology": 40,
  "Classic Moroccan Bath": 80, "Royal Moroccan Bath": 120, "Body Scrub & Wrap": 60,
  // makeup — flyer makeup 50
  "Soft Glam / Day Makeup": 50, "Full Glam / Evening Makeup": 100, "Makeup + Hairstyling": 100, "Bridal Makeup & Hair": 350,
  "Bridesmaid / Guest Glam": 100, "Strip Lashes Add-on": 15,
  // henna
  "Henna — One Hand (Simple)": 20, "Henna — Both Hands Full": 50, "Henna — Feet": 30, "Bridal Henna": 150,
  // packages — scaled to the new menu
  "Bridal Glow Package": 499, "Pamper Day Package": 199, "Mother & Daughter Mani-Pedi": 149, "Pre-Event Express (Blow Dry + Gel Mani)": 79,
};
