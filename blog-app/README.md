# Simple Blog Application

A fullstack blog application built with Next.js (App Router) and Supabase.

## Features
- Email & Password Authentication
- GitHub OAuth Authentication
- Blog Post Management (CRUD)
- Post Status (Draft/Published)
- Real-time Comments
- Responsive Design with Tailwind CSS
- Secure Data Access with Row Level Security (RLS)

## Setup Instructions

### 1. Database Setup
1. Create a new project on [Supabase](https://supabase.com/).
2. Go to the **SQL Editor** in the Supabase Dashboard.
3. Copy the content of `supabase_setup.sql` (found in the root directory) and run it. This will create the necessary tables, triggers, functions, and RLS policies.
4. Run `admin_migration.sql` to add admin role/categorization features.

### 2. Authentication Setup (GitHub OAuth)
1. In Supabase Dashboard, go to **Authentication** -> **Providers** -> **GitHub**.
2. Enable GitHub provider.
3. Follow the instructions to create a GitHub OAuth App and get the `Client ID` and `Client Secret`.
4. Set the callback URL in GitHub to `https://<your-project-id>.supabase.co/auth/v1/callback`.

### 3. Environment Variables
1. Create a `.env.local` file in the project root.
2. Add the following variables (get them from **Project Settings** -> **API**):
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

### 4. Install Dependencies & Run
```bash
npm install
npm run dev
```

### 5. Seed Sample Data (Optional)
```bash
npm run db:seed <SUPABASE_SERVICE_ROLE_KEY>
```

## Technologies Used
- **Frontend:** Next.js 15, TypeScript, Tailwind CSS
- **Backend:** Supabase (Auth, PostgreSQL, Realtime)
- **Deployment:** Recommended on Vercel
