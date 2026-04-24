# Implementation Plan - Admin Dashboard (CMS)

## Phase 1: Database Migration (SQL)
- [x] Add `role` column to `profiles` table (via `admin_migration.sql`)
- [x] Create `categories` table
- [x] Update `posts` table with `category_id`
- [x] Update `comments` table with `is_visible`
- [x] Update RLS Policies for Admin access
- [x] Update Database Function for slug generation

## Phase 2: Layout & Navigation
- [x] Create Admin layout with Sidebar navigation
- [x] Implement Admin-only route protection
- [x] Install necessary libraries (`lucide-react`, `recharts`)

## Phase 3: Dashboard & Analytics
- [x] Build `/admin` page summary cards
- [ ] Implement Recharts for data visualization
- [ ] Recent activity list

## Phase 4: Category Management
- [x] Build `/admin/categories` listing and create form
- [x] Implement Category Actions (Create, Delete)

## Phase 5: Global Content Management
- [ ] Build `/admin/posts`: List all posts with Author and Status filters
- [ ] Build `/admin/comments`: List all comments with toggle for `is_visible`
- [ ] Build `/admin/users`: List all users with Role management

## Phase 6: Refinement & Validation
- [ ] Polish UI with loading states and toast notifications
- [ ] Final security audit of Admin routes and RLS
