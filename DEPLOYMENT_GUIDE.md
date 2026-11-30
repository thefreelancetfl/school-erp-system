# 🚀 CLOUDFLARE PAGES + D1 + R2 DEPLOYMENT GUIDE (₹0 COST FOREVER)
**Indian School Management ERP & Public Portal**

This guide provides the complete, step-by-step instructions to deploy this entire School ERP and Public Portal to **Cloudflare's Free Tier** connected to a private **GitHub Repository** owned by the school.

---

## 1. ZERO-COST ARCHITECTURE SUMMARY

| Cloud Resource | Free Tier Quota | School ERP Usage | Recurring Cost |
| :--- | :--- | :--- | :--- |
| **Cloudflare Pages** | Unlimited Bandwidth & Sites | Fast global CDN hosting for React PWA frontend | **₹0 / Month** |
| **Cloudflare Workers** | 100,000 requests / day | API backend & JWT auth handlers | **₹0 / Month** |
| **Cloudflare D1 (SQLite)** | 5 GB storage, 5M reads / day | 14 structured relational tables for all school records | **₹0 / Month** |
| **Cloudflare R2 Storage** | 10 GB storage, Zero Egress Fees | Compressed payment screenshots, selfies, school logo | **₹0 / Month** |
| **GitHub Private Repo** | Unlimited private repos & CI/CD | Full school data sovereignty & automated deployments | **₹0 / Month** |

---

## 2. PREREQUISITES

1. A free **GitHub Account** (create at [github.com](https://github.com)).
2. A free **Cloudflare Account** (create at [cloudflare.com](https://cloudflare.com)).
3. **Node.js** (v18+ or v20+ or v24+) installed on your computer.

---

## 3. STEP 1: INITIALIZE GITHUB REPOSITORY & PUSH CODE

Open PowerShell or Terminal in this project folder:

```bash
# 1. Initialize Git repository
git init

# 2. Add all files
git add .

# 3. Create initial commit
git commit -m "Initial commit: Complete School ERP with Public Website, UPI Fees, GPS Attendance, and D1 Database"

# 4. Rename default branch to main
git branch -M main

# 5. Link to your private GitHub repository
# (Replace YOUR_SCHOOL_USERNAME and REPO_NAME with your school's GitHub repo)
git remote add origin https://github.com/YOUR_SCHOOL_USERNAME/school-erp-system.git

# 6. Push code to GitHub
git push -u origin main
```

---

## 4. STEP 2: CREATE CLOUDFLARE D1 DATABASE & EXECUTE SCHEMA

Authenticate Wrangler with your Cloudflare account and create the D1 database:

```bash
# 1. Login to Cloudflare
npx wrangler login

# 2. Create Cloudflare D1 Database
npx wrangler d1 create school-erp-d1
```

*Output will provide your `database_name` and unique `database_id` (UUID). Copy this UUID into your `wrangler.toml` file under `database_id`.*

Now execute the database schema and seed data on Cloudflare D1:

```bash
# 3. Apply all 14 tables to Remote D1
npx wrangler d1 execute school-erp-d1 --remote --file=./schema.sql

# 4. Seed initial school profile, admin, teachers & students
npx wrangler d1 execute school-erp-d1 --remote --file=./seed.sql
```

---

## 5. STEP 3: CREATE CLOUDFLARE R2 STORAGE BUCKET

Create the R2 bucket for storing payment screenshots and attendance selfies:

```bash
# 1. Create R2 bucket
npx wrangler r2 bucket create school-erp-storage

# 2. (Optional) Set Lifecycle Rule in Cloudflare Dashboard:
# Go to R2 > school-erp-storage > Settings > Lifecycle Rules
# Add Rule: "Auto-delete temporary selfies older than 365 days"
# Result: Your 10GB free storage will never fill up.
```

---

## 6. STEP 4: CONNECT GITHUB REPOSITORY TO CLOUDFLARE PAGES

1. Log in to the [Cloudflare Dashboard](https://dash.cloudflare.com).
2. Go to **Compute (Workers) > Pages**.
3. Click **Create Application > Pages > Connect to Git**.
4. Select your private GitHub repository: `school-erp-system`.
5. Configure the Build Settings:
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Build Output Directory:** `dist`
   - **Node.js Version:** `20` or higher (add environment variable `NODE_VERSION` = `20.10.0` if prompted).
6. Click **Save and Deploy**.

Cloudflare Pages will build the frontend and provide you with a live URL, e.g.:  
`https://school-erp-system.pages.dev`

---

## 7. STEP 5: BIND D1 DATABASE & R2 STORAGE IN PAGES

In Cloudflare Dashboard:
1. Navigate to your Pages project: **school-erp-system > Settings > Functions**.
2. Scroll to **D1 Database Bindings**:
   - Variable name: `DB`
   - D1 Database: Select `school-erp-d1`
3. Scroll to **R2 Bucket Bindings**:
   - Variable name: `STORAGE_BUCKET`
   - R2 Bucket: Select `school-erp-storage`
4. Under **Environment Variables**, add:
   - `JWT_SECRET`: `your-random-32-character-secret-key`
   - `ENVIRONMENT`: `production`
5. Trigger a **Redeploy** so the bindings take effect.

---

## 8. STEP 6: ATTACH YOUR CUSTOM SCHOOL DOMAIN (FREE SSL)

1. Under your Pages project, click **Custom Domains**.
2. Click **Set up a custom domain**.
3. Enter your school's domain (e.g., `portal.svmsschool.edu.in` or `svmsschool.edu.in`).
4. Cloudflare automatically sets up DNS records and provisions a **Free Auto-Renewing SSL/TLS Certificate**.

---

## 9. STEP 7: LIVE SYSTEM VERIFICATION CHECKLIST

Verify these items on your deployed URL:
- [x] **Public Home Page:** Hero section, CBSE affiliation badge, school facilities, and live Instagram feed cards.
- [x] **Public About Page:** Mission, Vision, Principal's message, and heritage.
- [x] **Public Admissions Page:** Age criteria table, documents checklist, and WhatsApp inquiry form.
- [x] **Public Gallery Page:** Photos & videos from Instagram filterable by Sports, Cultural, Academic, Campus, Awards.
- [x] **Public Contact Us Page:** Address, map coordinates, visiting hours, and interactive WhatsApp inquiry form.
- [x] **Super Admin Login:** Credentials `admin` / `admin123`.
- [x] **GPS Geofence Attendance:** Punch in/out verified using Haversine formula and camera selfie.
- [x] **UPI Fee Collection:** Dynamic QR code + `upi://pay` deep link + UTR submission and receipt generation.
- [x] **Print-Ready A4 CBSE Marksheets & ID Cards:** Printable with `window.print()` or direct browser download.
- [x] **Academic Rollover:** Seamless student promotion to the next academic session.
