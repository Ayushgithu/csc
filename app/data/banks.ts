import { Bank } from "@/lib/types";

// Icons live in /public/banks/<id>.svg.
// To use an official logo: put the image in /public/banks (for example sbi.png) and change that
// bank's `logo` to "/banks/sbi.png". If the file is missing the .svg icon is shown instead.
// `kiosk: true` puts the bank in the "Kiosk banks" filter (banks used on a CSC / AEPS kiosk).

export const bankCategories = ["Public sector", "Private", "Payments & small finance", "Rural bank", "Merged banks (old passbooks)"] as const;

export const banks: Bank[] = [
  { id: "sbi", name: "State Bank of India", logo: "/banks/sbi.svg", color: "#005BAA", textColor: "#ffffff", ifscPrefix: "SBIN", category: "Public sector", kiosk: true },
  { id: "bob", name: "Bank of Baroda", logo: "/banks/bob.svg", color: "#FF6A00", textColor: "#ffffff", ifscPrefix: "BARB", category: "Public sector", kiosk: true },
  { id: "canara", name: "Canara Bank", logo: "/banks/canara.svg", color: "#003A8C", textColor: "#ffffff", ifscPrefix: "CNRB", category: "Public sector", kiosk: true },
  { id: "pnb", name: "Punjab National Bank", logo: "/banks/pnb.svg", color: "#8B6B00", textColor: "#ffffff", ifscPrefix: "PUNB", category: "Public sector", kiosk: true },
  { id: "union", name: "Union Bank of India", logo: "/banks/union.svg", color: "#005BAC", textColor: "#ffffff", ifscPrefix: "UBIN", category: "Public sector", kiosk: true },
  { id: "boi", name: "Bank of India", logo: "/banks/boi.svg", color: "#F26522", textColor: "#ffffff", ifscPrefix: "BKID", category: "Public sector", kiosk: true },
  { id: "indian", name: "Indian Bank", logo: "/banks/indian.svg", color: "#00549A", textColor: "#ffffff", ifscPrefix: "IDIB", category: "Public sector", kiosk: true },
  { id: "iob", name: "Indian Overseas Bank", logo: "/banks/iob.svg", color: "#003A70", textColor: "#ffffff", ifscPrefix: "IOBA", category: "Public sector", kiosk: true },
  { id: "hdfc", name: "HDFC Bank", logo: "/banks/hdfc.svg", color: "#004C8F", textColor: "#ffffff", ifscPrefix: "HDFC", category: "Private" },
  { id: "icici", name: "ICICI Bank", logo: "/banks/icici.svg", color: "#F37E20", textColor: "#ffffff", ifscPrefix: "ICIC", category: "Private" },
  { id: "axis", name: "Axis Bank", logo: "/banks/axis.svg", color: "#97144D", textColor: "#ffffff", ifscPrefix: "UTIB", category: "Private" },
  { id: "kotak", name: "Kotak Mahindra Bank", logo: "/banks/kotak.svg", color: "#ED1C24", textColor: "#ffffff", ifscPrefix: "KKBK", category: "Private" },
  { id: "airtel", name: "Airtel Payments Bank", logo: "/banks/airtel.svg", color: "#E60012", textColor: "#ffffff", ifscPrefix: "AIRP", category: "Payments & small finance", kiosk: true },
  { id: "paytm", name: "Paytm Payments Bank", logo: "/banks/paytm.svg", color: "#00B9F1", textColor: "#ffffff", ifscPrefix: "PYTM", category: "Payments & small finance", kiosk: true },
  { id: "ippb", name: "India Post Payments Bank", logo: "/banks/ippb.svg", color: "#D2232A", textColor: "#ffffff", ifscPrefix: "IPOS", category: "Payments & small finance", kiosk: true },
  { id: "fino", name: "Fino Payments Bank", logo: "/banks/fino.svg", color: "#662D91", textColor: "#ffffff", ifscPrefix: "FINO", category: "Payments & small finance", kiosk: true },
  { id: "jio", name: "Jio Payments Bank", logo: "/banks/jio.svg", color: "#0A2885", textColor: "#ffffff", ifscPrefix: "JIOP", category: "Payments & small finance", kiosk: true },
  { id: "allahabad", name: "Allahabad Bank (now Indian Bank)", logo: "/banks/allahabad.svg", color: "#00518F", textColor: "#ffffff", ifscPrefix: "ALLA", category: "Merged banks (old passbooks)" },
];
