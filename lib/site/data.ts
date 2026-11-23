// All website content in one place. Edit text here (English); Hindi lives in lib/site/hi.ts.

export const SITE = {
  name: "Rajpoot CSC & Digital Seva Kendra",
  shortName: "Rajpoot CSC",
  phone: "+91 9584805472",
  phoneDigits: "919584805472",
  email: "pradeepsinghrajpoot4@gmail.com",
  addressLines: ["Village Vijaypur, Kulphar Mahoba, Uttar Pradesh – 210426"],
  footerAddress: "Vijaypur, Kulphar Mahoba, Uttar Pradesh – 210426",
  mapsQuery: "Village Vijaypur Kulphar Mahoba Uttar Pradesh 210426",
  // Open every day. Minutes from midnight, India time.
  openMinute: 9 * 60,
  closeMinute: 18 * 60,
  digitalSevaUrl: "https://digitalseva.csc.gov.in/",
  poweredBy: { label: "Lexical Software", url: "https://lexicalsoftware.in" },
};

export const waLink = (text = "Hello, I need help with a service.") =>
  `https://wa.me/${SITE.phoneDigits}?text=${encodeURIComponent(text)}`;

export const TOOLS = [
  { icon: "image", title: "Merge Two Image", href: "/mergeTwoImage", badge: "Popular", desc: "Join front and back of a card into one clean scan at real Aadhaar size, under 100 KB. Saves as JPG and PDF." },
  { icon: "scan", title: "Scan to PDF", href: "/multiScan", desc: "Add pages, drag to reorder, enhance like a scanner, then export a PDF, A4 images or one long image." },
  { icon: "book", title: "Passbook", href: "/passbook", desc: "Create a professional banking passbook for SBI, Bank of Baroda, Canara, PNB, India Post and more." },
  { icon: "landmark", title: "Govt. Portal", href: "/govtPortal", desc: "Quick links to 23 official portals for certificates, land records, bills and scholarships." },
];

export const SERVICES = [
  { icon: "shield", title: "Aadhaar Services", desc: "New enrollment, biometric updates, PVC card printing, and address changes.", badge: "Most popular" },
  { icon: "bank", title: "Banking (AEPS)", desc: "Cash withdrawal, money transfer, balance enquiry, and zero balance account opening.", badge: "Instant" },
  { icon: "doc", title: "Government IDs", desc: "PAN Card (New/Correction), Voter ID, Passport Seva, and Ration Card." },
  { icon: "phone", title: "Utility Payments", desc: "Electricity bills, water bills, mobile recharges, DTH, and FASTag." },
  { icon: "plane", title: "Travel Booking", desc: "IRCTC authorized train ticket booking, bus tickets, and flight reservations." },
  { icon: "heart", title: "Insurance & Health", desc: "Vehicle insurance (Bike/Car), Life Insurance, and Ayushman Bharat Card." },
  { icon: "cap", title: "Education & Skilling", desc: "PMGDisha, computer course certifications, and university admission forms." },
];

export const STATS = [
  ["15K+", "Happy customers"],
  ["300+", "Government services"],
  ["8+", "Years of experience"],
  ["99%", "Success rate"],
];

export const DOCS: { name: string; items: string[] }[] = [
  { name: "Aadhaar Update", items: ["Your current Aadhaar card or number", "Proof of identity, such as PAN card, passport or voter ID", "Proof of address, such as electricity bill, bank passbook or ration card", "Mobile number linked to Aadhaar, for the OTP", "You in person, for fingerprint or iris update"] },
  { name: "New PAN Card", items: ["Aadhaar card, for identity and address", "One passport-size photo", "Mobile number and email ID", "Proof of date of birth, such as Aadhaar, birth certificate or 10th marksheet", "Online fee payment (UPI or card)"] },
  { name: "PAN Correction", items: ["Existing PAN card or PAN number", "Aadhaar card", "Document that proves the correct detail, such as marksheet or birth certificate", "Mobile number for the OTP"] },
  { name: "Ration Card", items: ["Aadhaar card of every family member", "Address proof of the family", "Passport-size photo of the head of the family", "Income certificate, if your state asks for it", "Mobile number"] },
  { name: "Voter ID", items: ["Proof of age, such as Aadhaar, 10th marksheet or birth certificate", "Proof of address", "One recent passport-size photo", "Mobile number"] },
  { name: "Ayushman Card", items: ["Aadhaar card", "Ration card or family ID", "Mobile number linked to Aadhaar", "You in person, for fingerprint e-KYC"] },
  { name: "Passport", items: ["Aadhaar card", "Proof of date of birth", "Proof of address", "Old passport, for renewal", "Education or other proof, if required"] },
  { name: "Income / Caste Certificate", items: ["Aadhaar card", "Ration card or family ID", "Proof of address", "Passport-size photo", "Self-declaration or affidavit, if required"] },
];

export const STEPS = [
  ["Visit our centre", "Walk in or contact us online."],
  ["Choose your service", "Select the government or banking service you need."],
  ["Submit documents", "Provide the required documents for verification."],
  ["Get your service", "Receive your completed service quickly and securely."],
];

export const WHY = [
  { icon: "shield", title: "Government authorized", desc: "Genuine services from an authorized CSC center." },
  { icon: "bolt", title: "Fast processing", desc: "Most applications are processed with minimal waiting." },
  { icon: "users", title: "Experienced staff", desc: "Trained professionals guide you through every step." },
  { icon: "lock", title: "Secure transactions", desc: "Your documents and personal data stay private." },
  { icon: "star", title: "Trusted quality", desc: "Thousands of satisfied customers rely on us." },
];

export const GOAL = [
  { icon: "target", title: "Our mission", desc: "To provide every citizen with quick, transparent, and affordable access to digital government services under one roof." },
  { icon: "eye", title: "Our vision", desc: "To become the most trusted CSC Digital Service Center by delivering modern, reliable, and citizen-friendly digital solutions." },
  { icon: "rocket", title: "Our goal", desc: "Empowering rural and urban communities with secure online services while promoting Digital India initiatives." },
];

export const FAQS = [
  ["What services are available at your CSC Center?", "We provide Aadhaar services, PAN card applications, passport assistance, banking services, government schemes, utility bill payments, insurance services, and many more."],
  ["What documents are required for Aadhaar updates?", "Generally, you need your Aadhaar card along with valid identity and address proof depending on the type of update requested."],
  ["Do I need an appointment?", "Appointments are recommended for faster service, but walk-in customers are also welcome during working hours."],
  ["Which payment methods do you accept?", "We accept Cash, UPI, Debit Cards, Credit Cards, and Net Banking."],
  ["How long does document processing take?", "Processing time depends on the service. Some services are completed instantly, while others may take a few business days."],
  ["Are my personal documents secure?", "Yes. We follow strict privacy standards and handle all customer information securely."],
];

export type Portal = { icon: string; name: string; desc: string; cat: string; url: string; featured?: boolean };

export const PORTALS: Portal[] = [
  { icon: "file", name: "e-District UP", desc: "Caste, Income & Domicile Certificates", cat: "Identity", url: "https://edistrict.up.gov.in", featured: true },
  { icon: "map", name: "Bhulekh UP", desc: "Land Records (Khatauni)", cat: "Utility", url: "https://upbhulekh.gov.in" },
  { icon: "alert", name: "Jansunwai (IGRS)", desc: "Register Grievance & Complaint", cat: "Utility", url: "https://jansunwai.up.nic.in" },
  { icon: "zap", name: "UPPCL Electricity", desc: "Electricity Bill Payment & New Connection", cat: "Utility", url: "https://www.upenergy.in" },
  { icon: "card", name: "Ration Card UP", desc: "Ration Card List & Status", cat: "Identity", url: "https://fcs.up.gov.in" },
  { icon: "users", name: "Manav Sampada", desc: "Government Employee Service Book", cat: "Employment", url: "http://ehrms.upsdc.gov.in" },
  { icon: "tractor", name: "UP Agriculture", desc: "Farmer Registration & PM Kisan", cat: "Agriculture", url: "http://upagriculture.com" },
  { icon: "map", name: "Bhu Naksha", desc: "View Land Maps Online", cat: "Utility", url: "http://upbhunaksha.gov.in" },
  { icon: "vote", name: "Voter Service", desc: "Voter ID Apply & Download", cat: "Identity", url: "https://voters.eci.gov.in" },
  { icon: "brief", name: "Labour Card", desc: "Labour Registration & Government Schemes", cat: "Employment", url: "https://uplabour.gov.in" },
  { icon: "cap", name: "UP Scholarship", desc: "Student Scholarship Status", cat: "Education", url: "https://scholarship.up.gov.in" },
  { icon: "car", name: "Parivahan UP", desc: "Driving License & Vehicle Registration", cat: "Transport", url: "https://parivahan.gov.in" },
  { icon: "landmark", name: "UP State Portal", desc: "State Government News, Departments & Services", cat: "Government", url: "https://up.gov.in" },
  { icon: "grid", name: "UP Online Services", desc: "All UP e-Services in One List", cat: "Government", url: "https://upite.gov.in/Pages/OnlineServices.aspx" },
  { icon: "plane", name: "UP NRI Portal", desc: "Services for NRIs from Uttar Pradesh, Including NRI Card", cat: "Government", url: "https://nri.up.gov.in" },
  { icon: "shield", name: "UP Police", desc: "e-FIR, Character, Tenant & Employee Verification", cat: "Police", url: "https://uppolice.gov.in" },
  { icon: "alert", name: "UP Police Citizen Portal", desc: "Complaints, FIR Status & Police Service Requests", cat: "Police", url: "https://cctnsup.gov.in/citizen/login.aspx" },
  { icon: "home", name: "UP RERA", desc: "Check Registered Real Estate Projects & File Complaints", cat: "Property", url: "https://up-rera.in" },
  { icon: "file", name: "IGRSUP", desc: "Property Registration, Stamp Duty & Encumbrance Certificate", cat: "Property", url: "https://igrsup.gov.in" },
  { icon: "brief", name: "Sewayojan", desc: "Job Seeker Registration & Government and Private Jobs", cat: "Employment", url: "https://sewayojan.up.nic.in" },
  { icon: "users", name: "Rojgaar Sangam", desc: "UP Employment Portal with Job Fairs & Vacancies", cat: "Employment", url: "https://rojgaarsangam.up.gov.in" },
  { icon: "heart", name: "Social Security Pension", desc: "Old Age, Widow & Disability Pension", cat: "Welfare", url: "http://sspy-up.gov.in" },
  { icon: "doc", name: "Revenue Court (Vaad)", desc: "Revenue Court Case Tracking", cat: "Utility", url: "http://vaad.up.nic.in" },
];
