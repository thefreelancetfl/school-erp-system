// ==========================================================
// UPI INTENT DEEP LINKING (ZERO GATEWAY COMMISSION)
// ==========================================================

export function buildUpiIntentLink(
  upiId: string,
  schoolName: string,
  amount: number,
  admissionNo: string,
  feeMonth: string
): string {
  const cleanSchoolName = encodeURIComponent(schoolName.substring(0, 40));
  const transactionNote = encodeURIComponent(`Fee_${admissionNo}_${feeMonth}`);
  return `upi://pay?pa=${upiId}&pn=${cleanSchoolName}&am=${amount.toFixed(2)}&cu=INR&tn=${transactionNote}`;
}
