# MenuFlow — Multi-Tenant QR Digital Menu SaaS

A production-ready, multi-tenant QR Digital Menu & Table Ordering SaaS built with **React + Vite**, **Tailwind CSS**, **Framer Motion**, **Recharts**, **QRCode**, and **Supabase** (PostgreSQL + Auth + Storage + Row Level Security).

## 1. Local Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Configure environment variables**:
   ```bash
   cp .env.example .env
   ```
   Fill in `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_APP_URL`.
3. **Run development server**:
   ```bash
   npm run dev
   ```

## 2. Supabase Database & Storage Setup

1. Create a free project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in Supabase and run the 3 migration files in order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_rls_policies.sql`
   - `supabase/migrations/003_seed_plans_and_demo.sql`
3. **Create your first Super Admin**:
   - Sign up a user in Supabase Authentication (or via the app).
   - In Supabase SQL Editor, promote that user:
     ```sql
     UPDATE public.profiles
     SET platform_role = 'super_admin'
     WHERE email = 'your-email@example.com';
     ```
4. **Assign a Restaurant Admin**:
   - Log in as Super Admin at `/login` -> `/super-admin/restaurants`.
   - Create a restaurant or click **Manage Admins** on `Caravan Bistro` and assign a registered user's email.

## 3. Vercel Deployment

1. Push this repository to **GitHub**.
2. Import the repository in **Vercel** (`vercel.com`).
3. Set Framework Preset to **Vite**, Build Command `npm run build`, Output Directory `dist`.
4. Add Environment Variables in Vercel:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_APP_URL` (your production Vercel URL, e.g. `https://menuflow.vercel.app`)
5. Deploy! `vercel.json` automatically handles SPA client-side routing.
