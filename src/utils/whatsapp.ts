// ==========================================================
// WHATSAPP DEEP LINKING UTILITIES (ZERO API COST)
// https://wa.me/91{PARENT_PHONE}?text={ENCODED_MESSAGE}
// ==========================================================

export function formatWhatsAppPhone(phone: string): string {
  // Strip non-digits
  const clean = phone.replace(/\D/g, '');
  if (clean.startsWith('91') && clean.length === 12) {
    return clean;
  }
  if (clean.length === 10) {
    return `91${clean}`;
  }
  return clean;
}

export function openWhatsApp(phone: string, message: string): void {
  const formattedPhone = formatWhatsAppPhone(phone);
  const encodedText = encodeURIComponent(message);
  const url = `https://wa.me/${formattedPhone}?text=${encodedText}`;
  window.open(url, '_blank');
}

// 1. Absent Student Notification
export function sendAbsentAlert(studentName: string, date: string, phone: string, schoolName: string): void {
  const msg = `*ATTENDANCE ALERT / अनुपस्थिति सूचना*\n\n` +
    `Dear Parent,\n` +
    `Your ward *${studentName}* is marked *ABSENT* today (${date}) at *${schoolName}*.\n\n` +
    `प्रिय अभिभावक, आपका बच्चा *${studentName}* आज विद्यालय में अनुपस्थित है। अधिक जानकारी हेतु विद्यालय कार्यालय से संपर्क करें।\n\n` +
    `Warm regards,\n${schoolName}`;
  openWhatsApp(phone, msg);
}

// 2. Fee Defaulter / Due Reminder
export function sendFeeReminder(
  studentName: string,
  amount: number,
  dueDate: string,
  phone: string,
  schoolName: string,
  upiId: string
): void {
  const msg = `*FEE DUE REMINDER / शुल्क सूचना*\n\n` +
    `Dear Parent of *${studentName}*,\n` +
    `School fee of *Rs. ${amount.toLocaleString('en-IN')}* is pending (Due Date: ${dueDate}).\n\n` +
    `Direct UPI Payment: *${upiId}*\n\n` +
    `कृपया समय पर शुल्क जमा करें।\n\n` +
    `Warm regards,\n${schoolName}`;
  openWhatsApp(phone, msg);
}

// 3. Fee Receipt Sharing
export function sendReceiptWhatsApp(
  studentName: string,
  receiptNo: string,
  amount: number,
  phone: string,
  schoolName: string
): void {
  const msg = `*OFFICIAL FEE RECEIPT / शुल्क रसीद*\n\n` +
    `Dear Parent,\n` +
    `Fee payment for *${studentName}* has been verified and received with thanks.\n\n` +
    `• Receipt No: *${receiptNo}*\n` +
    `• Amount Paid: *Rs. ${amount.toLocaleString('en-IN')}*\n` +
    `• Status: *PAID & VERIFIED*\n\n` +
    `Download receipt from Student ERP Portal.\n\n` +
    `Warm regards,\n${schoolName}`;
  openWhatsApp(phone, msg);
}

// 4. Public Admission Inquiry WhatsApp
export function sendAdmissionInquiryWhatsApp(
  targetPhone: string,
  data: {
    studentName: string;
    parentName: string;
    phone: string;
    applyingClass: string;
    previousSchool: string;
    message: string;
  }
): void {
  const msg = `*NEW ADMISSION INQUIRY 2026-27*\n\n` +
    `• *Student Name:* ${data.studentName}\n` +
    `• *Applying For Class:* ${data.applyingClass}\n` +
    `• *Parent Name:* ${data.parentName}\n` +
    `• *Contact Phone:* ${data.phone}\n` +
    `• *Previous School:* ${data.previousSchool || 'N/A'}\n` +
    `• *Query:* ${data.message || 'Interested in admission.'}\n\n` +
    `_Sent via School Public Website Admission Portal_`;
  openWhatsApp(targetPhone, msg);
}

// 5. Public Contact Inquiry WhatsApp
export function sendContactInquiryWhatsApp(
  targetPhone: string,
  data: {
    fullName: string;
    email: string;
    phone: string;
    subject: string;
    message: string;
  }
): void {
  const msg = `*NEW WEBSITE CONTACT INQUIRY*\n\n` +
    `• *From:* ${data.fullName}\n` +
    `• *Phone:* ${data.phone}\n` +
    `• *Email:* ${data.email || 'N/A'}\n` +
    `• *Subject:* ${data.subject}\n` +
    `• *Message:* ${data.message}\n\n` +
    `_Sent via School Public Website Contact Form_`;
  openWhatsApp(targetPhone, msg);
}
