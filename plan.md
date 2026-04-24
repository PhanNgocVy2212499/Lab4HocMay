# Implementation Plan - Simple Blog

## Phase 1: Environment Setup & Database (Backend)
- [x] Initialize Next.js project in `blog-app` (App Router, TypeScript, Tailwind CSS)
- [x] Install Supabase dependencies (`@supabase/ssr`, `@supabase/supabase-js`)
- [x] Configure Supabase environment variables in `blog-app/.env.local`
- [x] Create Database Schema (SQL script): `supabase_setup.sql`
- [x] Setup Supabase utilities (client, server, middleware)

## Phase 2: Authentication & Profile
- [x] Build `/register` and `/login` pages (Email/Password)
- [x] Create Logout route and Navbar integration
- [x] Implement Auth Actions (Login, Signup, Logout)
- [x] Basic Profile display in Dashboard
- [x] Protect Dashboard route via session check

## Phase 3: Post Management (Dashboard)
- [x] Dashboard home: List user's posts
- [x] Create Post page (`/dashboard/new`)
- [x] Edit Post page (`/dashboard/edit/[id]`)
- [x] Implement Post Actions (Create, Update, Delete)
- [x] Automatically handle `published_at` and `updated_at`

## Phase 4: Public Views
- [x] Home page (`/`): List all `published` posts
- [x] Post Detail page (`/posts/[slug]`): Fetch post by slug
- [x] Responsive layout for public pages
- [x] Basic Post detail styling

## Phase 5: Real-time Comments & Polish
- [x] Implement Real-time subscription for comments
- [x] Implement Add Comment Server Action
- [x] UI/UX Enhancements: Responsive design, Tailwind styling
- [x] Final code cleanup and Lint check
