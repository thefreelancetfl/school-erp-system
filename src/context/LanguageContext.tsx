import React, { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'en' | 'hi';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

// Translations Dictionary
const translations: Record<Language, Record<string, string>> = {
  en: {
    // Common & Nav
    'app_title': 'Saraswati Vidya Mandir Sr. Sec. School',
    'portal_title': 'School ERP & Management Portal',
    'home': 'Home',
    'about': 'About',
    'admissions': 'Admissions',
    'gallery': 'Gallery',
    'contact': 'Contact',
    'portal_login': 'Portal Login',
    'apply_now': 'Apply 2026-27',
    'logout': 'Logout',
    'toggle_site': 'Toggle Site / ERP',
    'reset_demo': 'Reset Demo',
    'logged_in': 'Logged in',
    'download_app': 'Download Android App (APK)',

    // Roles
    'admin': 'Admin',
    'accountant': 'Accountant',
    'teacher': 'Teacher',
    'student': 'Student',

    // Student Dashboard Tabs
    'tab_fees': 'Fees & Receipts',
    'tab_report': 'Report Card (A4)',
    'tab_report_card': 'Report Card (A4)',
    'tab_attendance': 'Attendance',
    'tab_idcard': 'Student ID Card',
    'tab_id_card': 'Student ID Card',
    'tab_remarks': 'Teacher Remarks',
    'tab_notices': 'Notices & Circulars',
    'fee_status_paid': 'Fee Status: All Dues Cleared',
    'fee_status_due': 'Fee Pending',

    // Teacher Dashboard Tabs
    'tab_teacher_gps': 'My GPS Attendance',
    'tab_teacher_students': 'Class Attendance',
    'tab_teacher_marks': 'Marks & Remarks',
    'tab_teacher_fees': 'Counter Collection',
    'tab_teacher_remarks': 'Student Remarks',

    // Admin / Accountant Tabs
    'tab_overview': 'Overview',
    'tab_upi_fees': 'UPI Fee Approvals',
    'tab_counter_fees': 'Counter Cash Collection',
    'tab_fee_structures': 'Fee Heads & Schedule',
    'tab_payroll': 'Payroll',
    'tab_idcards': 'ID Cards',
    'tab_settings': 'Settings',

    // Fee Portal
    'fee_portal_title': 'School Tuition & Dues Portal',
    'fee_due_date': 'Due Date: 10th of every month',
    'fee_select_month': 'Select Fee Month / Head to Pay:',
    'fee_breakdown': 'Fee Breakdown',
    'tuition_fee': 'Tuition Fee',
    'lab_fee': 'Computer & Science Lab Fee',
    'sports_fee': 'Sports & Activity Fee',
    'late_fine': 'Late Fine (After 10th)',
    'total_payable': 'Total Payable Amount',
    'scan_qr_pay': 'Scan School QR Code to Pay via Any UPI App',
    'pay_via_upi_btn': 'Pay Now via UPI (GPay / PhonePe / Paytm)',
    'submit_proof_title': 'Submit Payment Proof (After UPI Payment)',
    'utr_label': '12-Digit UPI Reference / UTR Number',
    'utr_placeholder': 'e.g. 432198765432',
    'screenshot_label': 'Upload Payment Screenshot Image',
    'choose_file': 'Choose Screenshot File',
    'submit_verification_btn': 'Submit for Verification',
    'past_fee_history': 'Past Payment History & Receipts',
    'all_dues_cleared': 'All Dues Cleared',
    'fee_pending': 'Fee Pending',
    'vacation_rule_title': 'Summer Vacation Fee Policy',
    'vacation_rule_desc': 'April, May, June vacation fees are adjusted in September, December, and February.',

    // Instructions
    'instructions_title': 'Payment Instructions: 3 Essential Steps',
    'step1_title': '1. Scan & Pay Exact Amount',
    'step1_desc': 'Scan the official school QR code or click Pay via UPI on your mobile app.',
    'step2_title': '2. Note 12-Digit UTR',
    'step2_desc': 'Copy the 12-digit UPI reference / UTR number from your bank app.',
    'step3_title': '3. Upload Screenshot',
    'step3_desc': 'Upload payment screenshot. Accountant will verify with bank records within 15 mins.',
  },
  hi: {
    // Common & Nav
    'app_title': 'सरस्वती विद्या मंदिर सी. से. स्कूल',
    'portal_title': 'स्कूल ईआरपी एवं प्रबंधन पोर्टल',
    'home': 'होम',
    'about': 'परिचय',
    'admissions': 'प्रवेश',
    'gallery': 'गैलरी',
    'contact': 'संपर्क',
    'portal_login': 'पोर्टल लॉगिन',
    'apply_now': 'प्रवेश 2026-27',
    'logout': 'लॉगआउट',
    'toggle_site': 'साइट / ईआरपी बदलें',
    'reset_demo': 'डेमो रीसेट',
    'logged_in': 'लॉगिन खाता',
    'download_app': 'एंड्रॉइड ऐप डाउनलोड करें (APK)',

    // Roles
    'admin': 'व्यवस्थापक (Admin)',
    'accountant': 'लेखाकार (Accountant)',
    'teacher': 'शिक्षक (Teacher)',
    'student': 'छात्र (Student)',

    // Student Dashboard Tabs
    'tab_fees': 'फीस एवं रसीदें',
    'tab_report': 'प्रगति पत्र (Report Card)',
    'tab_report_card': 'प्रगति पत्र (A4 रिपोर्ट कार्ड)',
    'tab_attendance': 'उपस्थिति',
    'tab_idcard': 'पहचान पत्र (ID Card)',
    'tab_id_card': 'पहचान पत्र (ID Card)',
    'tab_remarks': 'शिक्षक रिमार्क्स',
    'tab_notices': 'सूचना एवं सर्कुलर',
    'fee_status_paid': 'फीस स्थिति: समस्त देय चुकता',
    'fee_status_due': 'बकाया फीस',

    // Teacher Dashboard Tabs
    'tab_teacher_gps': 'मेरी GPS उपस्थिति',
    'tab_teacher_students': 'कक्षा उपस्थिति',
    'tab_teacher_marks': 'अंक एवं ग्रेड',
    'tab_teacher_fees': 'काउंटर फीस',
    'tab_teacher_remarks': 'छात्र रिमार्क्स',

    // Admin / Accountant Tabs
    'tab_overview': 'सिंहावलोकन (Overview)',
    'tab_upi_fees': 'UPI फीस सत्यापन',
    'tab_counter_fees': 'काउंटर फीस रसीदें',
    'tab_fee_structures': 'फीस संरचना व मदें',
    'tab_payroll': 'वेतन (Payroll)',
    'tab_idcards': 'पहचान पत्र (ID Cards)',
    'tab_settings': 'सेटिंग्स',

    // Fee Portal
    'fee_portal_title': 'स्कूल शिक्षण शुल्क एवं बकाया पोर्टल',
    'fee_due_date': 'नियत तारीख: प्रत्येक माह की 10 तारीख',
    'fee_select_month': 'फीस का माह / मद चुनें:',
    'fee_breakdown': 'शुल्क विवरण (Fee Breakdown)',
    'tuition_fee': 'मासिक शिक्षण शुल्क',
    'lab_fee': 'कंप्यूटर व विज्ञान प्रयोगशाला शुल्क',
    'sports_fee': 'खेलकूद एवं सह-शैक्षणिक शुल्क',
    'late_fine': 'विलंब शुल्क (10 तारीख के बाद)',
    'total_payable': 'कुल देय राशि',
    'scan_qr_pay': 'किसी भी UPI ऐप से स्कैन करके भुगतान करें',
    'pay_via_upi_btn': 'UPI द्वारा भुगतान करें (GPay / PhonePe / Paytm)',
    'submit_proof_title': 'भुगतान का प्रमाण (UTR व स्क्रीनशॉट) सबमिट करें',
    'utr_label': '12-अंकों का UPI UTR / रेफरेंस नंबर',
    'utr_placeholder': 'उदा. 432198765432',
    'screenshot_label': 'भुगतान रसीद का स्क्रीनशॉट जोड़ें',
    'choose_file': 'स्क्रीनशॉट फोटो चुनें',
    'submit_verification_btn': 'सत्यापन हेतु सबमिट करें',
    'past_fee_history': 'पूर्व भुगतान इतिहास एवं डिजिटल रसीदें',
    'all_dues_cleared': 'सभी देय शुल्क चुकता हैं',
    'fee_pending': 'शुल्क बकाया है',
    'vacation_rule_title': 'ग्रीष्मावकाश शुल्क समायोजन नियम',
    'vacation_rule_desc': 'अप्रैल, मई एवं जून (अवकाश) का शुल्क सितंबर, दिसंबर और फरवरी की किस्तों में संयोजित है।',

    // Instructions
    'instructions_title': 'शुल्क भुगतान निर्देश: 3 आवश्यक कदम',
    'step1_title': '1. QR कोड स्कैन कर सटीक भुगतान करें',
    'step1_desc': 'दिए गए QR कोड को स्कैन करें या मोबाइल पर UPI बटन से भुगतान करें।',
    'step2_title': '2. 12-अंकों का UTR नंबर नोट करें',
    'step2_desc': 'भुगतान होते ही बैंक ऐप से 12 अंकों का UPI रेफरेंस / UTR नंबर कॉपी करें।',
    'step3_title': '3. स्क्रीनशॉट अपलोड करें',
    'step3_desc': 'रसीद अपलोड करें। लेखाकार 15 मिनट में बैंक स्टेटमेंट से मिलान कर रसीद जारी करेंगे।',
  }
};

const LanguageContext = createContext<LanguageContextType>({
  language: 'en',
  setLanguage: () => {},
  t: (key: string) => key
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('svm_school_lang');
    return (saved === 'hi' || saved === 'en') ? saved : 'en';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('svm_school_lang', lang);
  };

  const t = (key: string): string => {
    return translations[language][key] || translations['en'][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
