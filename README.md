# Mobile-First Employee Attendance, Shift & Overtime Management System

A complete, production-ready **Employee Attendance, Shift, Working Hours, Overtime, and Excel Reporting System** built with **Next.js (App Router), TypeScript, Tailwind CSS, MongoDB/Mongoose, and ExcelJS**.

Designed mobile-first for smartphone browsers (iPhone, Android) and responsive desktop browsers for Admin & HR operations.

---

## 🌟 Key Features

### 1. Mobile-First Employee Experience
- **Simple Flow**: Login → Check In → Work → Check Out.
- **PIN-Based Authentication**: Secure Employee Number + PIN login (hashed with bcryptjs). No biometric or WebAuthn hassle.
- **Authoritative Server Time**: Uses `Asia/Colombo` (+05:30) timestamps generated on the server; client device clock manipulation is prevented.
- **Automatic Shift Detection**:
  - ☀ **Day Shift**: 07:00 AM → 07:00 PM (12 hours)
  - 🌙 **Night Shift**: 07:00 PM → 07:00 AM next day (12 hours, seamlessly handles midnight crossing as a single record)
- **Live Working Timer**: Real-time animated counter showing active elapsed hours & minutes.
- **State Persistence**: Closing or refreshing the mobile browser retains current working attendance session.

### 2. Overtime & Break Calculation Engine
- **Automatic Break Deduction**: 1 Hour (60 minutes, configurable) deducted automatically from total elapsed time.
- **Strict Completed Full-Hour OT Rule**: Only completed full hours count towards OT (`floor` logic).
  - 30 minutes early/late = `0h OT`
  - 1 hour early/late = `1h OT`
  - 1 hour 30 minutes early/late = `1h OT`
  - 2 hours 45 minutes = `2h OT`
- **Early OT & Late OT**: Calculated independently from shift boundaries (`Early OT + Late OT = Total OT`).
- **No Approval Workflow Required**: Overtime is computed automatically.

### 3. Dual Excel Export Formats
1. **Company Original Format**:
   - `Date | Shift (Day/Night) | Employee | In time | Out time | Working Hrs`
   - Summary: Working Hours, Days Worked, Shift counts.
2. **Enhanced Attendance + OT Format**:
   - `Date | Shift | Employee | In Time | Out Time | Elapsed Time | Break | Normal Working Hours | OT Hours | Net Working Hours | Status`
   - Comprehensive summary: Total Working Hours, Total OT, Total Break time, Day/Night breakdown.

### 4. Excel Import Engine
- Bulk upload historical attendance sheets in company Excel format.
- Automatically resolves next-day night shifts (`19:00 → 07:00`).
- Validates rows, checks duplicates, and provides an interactive preview before committing to database.

### 5. Full Admin & HR Management Suite
- Real-time Dashboard with live attendance metrics.
- One-click Manual Attendance Correction with automatic recalculation of working and OT hours.
- Employee Directory (Add, Edit, Disable/Enable, Reset PIN).
- Company Attendance & Shift Settings.
- Immutable Audit Logs.

---

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) on your browser or mobile phone.

### 3. Default Demo Accounts
| Role | Employee Number | Default PIN | Name |
| :--- | :--- | :--- | :--- |
| **Employee** | `828` | `1234` | KD Chathuranga |
| **Admin / HR** | `101` | `admin123` | HR Admin Manager |
| **Employee** | `412` | `1234` | Sarah Jenkins |

---

## 🧪 Automated Test Suite
Verify all 20+ shift boundaries, midnight crossing, early OT, late OT, and break deduction rules:
```bash
npx tsx tests/calculation.test.ts
```

---

## 📱 Mobile Screen Viewports Supported
- iPhone SE / 13 mini: `375 × 667`
- iPhone 14 / 15 / 16: `390 × 844`
- iPhone 14 / 15 Pro Max: `430 × 932`
- Android standard: `360 × 800`, `412 × 915`
- Desktop & Tablets: 1024px+ responsive Admin Console
