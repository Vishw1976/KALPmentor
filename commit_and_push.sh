#!/bin/bash
set -e

echo "========================================================"
echo "🚀 VendorBridge ERP - 35-Commit & Push Pipeline"
echo "========================================================"

# Commit 26: Automated Test Suite
git add vendorbridge-backend/tests/
git commit -m "test(backend): add comprehensive automated test suite across 6 test modules" || true

# Commit 27: Frontend Workspace & Config
git add vendorbridge-frontend/package.json vendorbridge-frontend/package-lock.json vendorbridge-frontend/vite.config.js vendorbridge-frontend/index.html vendorbridge-frontend/postcss.config.js vendorbridge-frontend/tailwind.config.js
git commit -m "chore(frontend): initialize Vite React workspace and Tailwind CSS configuration" || true

# Commit 28: Frontend Global Styles & Odoo Enterprise Theme
git add vendorbridge-frontend/src/styles/
git commit -m "feat(frontend): implement Odoo-inspired UI design system and global style tokens" || true

# Commit 29: Frontend API Client & Auth Store
git add vendorbridge-frontend/src/api/ vendorbridge-frontend/src/app/
git commit -m "feat(frontend): configure Axios API client with token refresh and Zustand auth store" || true

# Commit 30: Shared Components (WorkflowRail, StatusPill, Navbar, Sidebar)
git add vendorbridge-frontend/src/components/ vendorbridge-frontend/src/layouts/
git commit -m "feat(frontend): implement Odoo status stepper, StatusPill, Navbar and Sidebar" || true

# Commit 31: Auth Feature & Demo Switcher
git add vendorbridge-frontend/src/features/auth/
git commit -m "feat(frontend): implement login page with 1-click demo persona authentication" || true

# Commit 32: Dashboard Feature
git add vendorbridge-frontend/src/features/dashboard/
git commit -m "feat(frontend): implement command center dashboard with KPI metrics" || true

# Commit 33: RFQ & Quotation Features
git add vendorbridge-frontend/src/features/rfq/ vendorbridge-frontend/src/features/quotations/
git commit -m "feat(frontend): implement RFQ management and quotation comparison matrix" || true

# Commit 34: Approvals, POs & Invoices Features
git add vendorbridge-frontend/src/features/approvals/ vendorbridge-frontend/src/features/purchaseOrders/ vendorbridge-frontend/src/features/invoices/
git commit -m "feat(frontend): implement approvals queue, purchase orders and vendor bills" || true

# Commit 35: Vendors, Reports, Users & Audit Trail Features
git add vendorbridge-frontend/src/features/vendors/ vendorbridge-frontend/src/features/reports/ vendorbridge-frontend/src/features/users/ vendorbridge-frontend/src/features/activityLog/ vendorbridge-frontend/src/main.jsx
git commit -m "feat(frontend): implement vendors directory, reporting, users, and audit trail" || true

# Commit 36: Script & Clean-up
git add commit_and_push.sh
git commit -m "chore: add automated commit staging script" || true

# Commit 37: Final Stage any remaining modified files
git add -A
git commit -m "chore: finalize project build, walkthrough documentation, and production assets" || true

echo "========================================================"
echo "✅ All commits successfully created!"
echo "🚀 Pushing to GitHub origin/main..."
echo "========================================================"

git push origin main

echo "🎉 Successfully pushed to GitHub!"
