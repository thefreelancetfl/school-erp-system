// ==========================================================
// REAL-TIME AUTO-SALARY ENGINE (MONUMOBILE STRUCTURE)
// ==========================================================

import { TeacherAttendance, TeacherProfile } from '../types';

export interface SalaryCalculationResult {
  monthName: string;
  year: number;
  totalDaysInMonth: number;
  totalWorkingDays: number;
  perDayRate: number;
  baseSalary: number;
  daysPresent: number;
  halfDays: number;
  lateMarks: number;
  paidLeavesAllowed: number;
  paidLeavesUsed: number;
  unpaidLeavesLOP: number;
  effectivePayableDaysTillToday: number;
  earnedSalaryTillToday: number;
  projectedMonthEndSalary: number;
  lopDeduction: number;
  latePenaltyDeduction: number;
  netPayableSalary: number;
}

export function calculateTeacherSalary(
  profile: TeacherProfile,
  attendanceRecords: TeacherAttendance[],
  targetDate: Date = new Date()
): SalaryCalculationResult {
  const istParts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(targetDate);

  const year = Number(istParts.find(p => p.type === 'year')?.value || targetDate.getFullYear());
  const month = Number(istParts.find(p => p.type === 'month')?.value || targetDate.getMonth() + 1) - 1;
  const totalDaysInMonth = new Date(year, month + 1, 0).getDate();
  const currentDay = Number(istParts.find(p => p.type === 'day')?.value || targetDate.getDate());

  const monthName = targetDate.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', month: 'long' });
  const baseSalary = profile.base_salary;
  const perDayRate = baseSalary / totalDaysInMonth;

  // Count actual Sundays in the full month for exact working days
  let actualSundaysInMonth = 0;
  for (let d = 1; d <= totalDaysInMonth; d++) {
    if (new Date(year, month, d).getDay() === 0) actualSundaysInMonth++;
  }

  // Filter attendance records strictly for THIS teacher and this month
  const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}`;
  const monthRecords = attendanceRecords.filter(
    a => a.teacher_id === profile.user_id && a.date.startsWith(monthPrefix)
  );

  let daysPresent = 0;
  let halfDays = 0;
  let lateMarks = 0;
  let paidLeavesUsed = 0;
  let unpaidLeaves = 0;

  monthRecords.forEach(rec => {
    if (rec.approval_status === 'rejected') {
      return; // Rejected punch counts as 0 duty hours/days
    }
    if (rec.status === 'PRESENT') {
      daysPresent += 1;
    } else if (rec.status === 'HALF_DAY') {
      halfDays += 1;
    } else if (rec.status === 'LATE') {
      lateMarks += 1;
      daysPresent += 1;
    } else if (rec.status === 'LEAVE') {
      if (rec.leave_type === 'PAID') {
        paidLeavesUsed += 1;
      } else {
        unpaidLeaves += 1;
      }
    }
  });

  // Calculate Sundays/holidays in month so far (approx 1 Sunday per week)
  let sundaysCount = 0;
  for (let d = 1; d <= currentDay; d++) {
    const dayOfWeek = new Date(year, month, d).getDay();
    if (dayOfWeek === 0) sundaysCount++;
  }

  // Days worked value = Full Present + (Half Days * 0.5) + Sundays + Paid Leaves
  const paidLeavesApplicable = Math.min(paidLeavesUsed, profile.paid_leaves_per_month);
  const excessLeavesLOP = Math.max(0, paidLeavesUsed - profile.paid_leaves_per_month) + unpaidLeaves;

  // 3 late marks = 1 half day deduction standard Indian school rule
  const lateDeductionDays = Math.floor(lateMarks / 3) * 0.5;

  const effectivePayableDaysTillToday = Math.min(
    currentDay,
    Math.max(0, daysPresent + (halfDays * 0.5) + sundaysCount + paidLeavesApplicable - lateDeductionDays)
  );

  const earnedSalaryTillToday = Math.round(effectivePayableDaysTillToday * perDayRate);

  // Projected Month End: Assuming remaining days of month are fully attended minus known LOP
  const remainingDays = totalDaysInMonth - currentDay;
  const projectedPayableDays = effectivePayableDaysTillToday + remainingDays;
  const projectedMonthEndSalary = Math.round(
    Math.min(baseSalary, projectedPayableDays * perDayRate)
  );

  const lopDeduction = Math.round(excessLeavesLOP * perDayRate);
  const latePenaltyDeduction = Math.round(lateDeductionDays * perDayRate);
  const netPayableSalary = Math.max(0, baseSalary - lopDeduction - latePenaltyDeduction);

  return {
    monthName,
    year,
    totalDaysInMonth,
    totalWorkingDays: totalDaysInMonth - actualSundaysInMonth,
    perDayRate: Math.round(perDayRate),
    baseSalary,
    daysPresent,
    halfDays,
    lateMarks,
    paidLeavesAllowed: profile.paid_leaves_per_month,
    paidLeavesUsed,
    unpaidLeavesLOP: excessLeavesLOP,
    effectivePayableDaysTillToday: Number(effectivePayableDaysTillToday.toFixed(1)),
    earnedSalaryTillToday,
    projectedMonthEndSalary,
    lopDeduction,
    latePenaltyDeduction,
    netPayableSalary
  };
}
