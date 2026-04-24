# Tổng hợp các Prompt và Mã nguồn từ Bài thực hành 4

Tài liệu này tổng hợp các yêu cầu, câu lệnh và mã nguồn được sử dụng để xây dựng dự án Simple Blog với Next.js và Supabase.

## 1. Khởi tạo dự án Next.js

**Prompt thực hiện:**
> Tạo một dự án Next.js mới với tên `simple-blog`, sử dụng TypeScript, ESLint, Tailwind CSS, App Router và Turbopack. Sau đó cài đặt các gói thư viện của Supabase.

**Câu lệnh thực hiện:**
```bash
npx create-next-app@latest simple-blog
# Trả lời các câu hỏi:
# TypeScript -> Yes
# ESLint -> Yes
# Tailwind CSS -> Yes
# `src/` directory -> Yes
# App Router -> Yes
# Turbopack -> Yes
# Customize import alias -> No

cd simple-blog

# Cài đặt Supabase packages
npm install @supabase/supabase-js @supabase/ssr
```

## 2. Cấu hình biến môi trường

**Nội dung file `.env.local`:**
```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

## 3. Cấu hình Supabase Utilities

**Prompt thực hiện:**
> Tạo các tiện ích kết nối Supabase cho Client, Server và Middleware trong thư mục `src/lib/supabase`.

### 3.1. Client cho Browser (Client Components)
File `src/lib/supabase/client.ts`:
```typescript
import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
```

### 3.2. Client cho Server (Server Components, Actions, Route Handlers)
File `src/lib/supabase/server.ts`:
```typescript
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Có thể bỏ qua nếu middleware đã xử lý session
          }
        },
      },
    }
  )
}
```

## 4. Thiết lập Database Schema (SQL)

**Prompt thực hiện:**
> Viết mã SQL để tạo cấu trúc bảng cho ứng dụng Blog gồm: bảng `profiles` (mở rộng từ auth.users), bảng `posts` (với tính năng tự động tạo slug và quản lý trạng thái nháp/xuất bản), bảng `comments`.

### 4.1. Tạo bảng `profiles` và Trigger tự động
```sql
-- Tạo bảng profiles
create table public.profiles (
  id uuid not null references auth.users on delete cascade,
  display_name text,
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  primary key (id)
);

-- Trigger tự động tạo profile khi user đăng ký
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    new.raw_user_meta_data ->> 'display_name',
    new.raw_user_meta_data ->> 'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
```

### 4.2. Tạo bảng `posts` và hàm xử lý Slug
```sql
-- Tạo enum cho trạng thái bài viết
create type post_status as enum ('draft', 'published');

-- Tạo bảng posts
create table public.posts (
  id uuid default gen_random_uuid() not null primary key,
  author_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  slug text unique not null,
  content text,
  excerpt text,
  status post_status default 'draft' not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  published_at timestamp with time zone
);

-- Hàm và Trigger tạo slug tự động
create or replace function public.generate_slug(title text)
returns text
language plpgsql
as $$
declare
  base_slug text;
  final_slug text;
  counter integer := 0;
begin
  base_slug := lower(regexp_replace(title, '[^a-zA-Z0-9]+', '-', 'g'));
  base_slug := trim(both '-' from base_slug);
  final_slug := base_slug;
  while exists (select 1 from public.posts where slug = final_slug) loop
    counter := counter + 1;
    final_slug := base_slug || '-' || counter;
  end loop;
  return final_slug;
end;
$$;

create or replace function public.set_post_slug()
returns trigger
language plpgsql
as $$
begin
  if new.slug is null or new.slug = '' then
    new.slug := public.generate_slug(new.title);
  end if;
  return new;
end;
$$;

create trigger posts_set_slug
  before insert on public.posts
  for each row execute procedure public.set_post_slug();
```

## 5. Row Level Security (RLS)

**Prompt thực hiện:**
> Thiết lập các chính sách bảo mật RLS cho bảng `posts` sao cho: Mọi người đều xem được bài viết đã xuất bản, nhưng chỉ tác giả mới có quyền xem bản nháp và thực hiện CRUD bài viết của mình.

```sql
alter table public.posts enable row level security;

-- Mọi người xem bài publish
create policy "Published posts are viewable by everyone"
on public.posts for select
using (status = 'published');

-- Tác giả xem tất cả bài của mình
create policy "Authors can view all their own posts"
on public.posts for select
using (auth.uid() = author_id);

-- Tác giả tạo bài mới
create policy "Authenticated users can create posts"
on public.posts for insert
with check (auth.uid() = author_id);

-- Tác giả cập nhật bài của mình
create policy "Authors can update their own posts"
on public.posts for update
using (auth.uid() = author_id);

-- Tác giả xóa bài của mình
create policy "Authors can delete their own posts"
on public.posts for delete
using (auth.uid() = author_id);
```

## 6. Tính năng Xác thực (Authentication)

**Prompt thực hiện:**
> Xây dựng form đăng ký và đăng nhập sử dụng Supabase Auth, hỗ trợ cả Email/Password và GitHub OAuth.

### 6.1. Xử lý Callback OAuth
File `src/app/auth/callback/route.ts`:
```typescript
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')
  const origin = requestUrl.origin

  if (code) {
    const supabase = await createClient()
    await supabase.auth.exchangeCodeForSession(code)
  }

  return NextResponse.redirect(`${origin}/dashboard`)
}
```

### 6.2. Server Action Đăng xuất
File `src/app/actions/auth.ts`:
```typescript
'use server'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export async function logout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}
```

## 7. Quản lý nội dung (CRUD)

**Prompt thực hiện:**
> Xây dựng các trang quản lý bài viết: Trang danh sách bài viết (Dashboard), Trang tạo mới, Trang chỉnh sửa. Sử dụng Server Actions để xử lý logic lưu dữ liệu.

### 7.1. Logic lưu bài viết (Insert/Update)
Sử dụng phương thức `.upsert()` hoặc tách riêng `.insert()` và `.update()` dựa trên trạng thái `isEditing`.

```typescript
const { data, error } = await supabase
  .from('posts')
  .insert({
    title,
    content,
    excerpt,
    author_id: user.id,
    published_at: status === 'published' ? new Date().toISOString() : null
  })
```

## 8. Bình luận Real-time (Bonus)

**Prompt thực hiện:**
> Triển khai tính năng bình luận thời gian thực cho mỗi bài viết. Khi có bình luận mới, danh sách bình luận phải tự động cập nhật mà không cần tải lại trang.

File `src/components/posts/realtime-comments.tsx`:
```typescript
'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export function RealtimeComments({ postId, initialComments }) {
  const [comments, setComments] = useState(initialComments)
  const supabase = createClient()

  useEffect(() => {
    const channel = supabase
      .channel(`comments:${postId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'comments',
        filter: `post_id=eq.${postId}`,
      }, async (payload) => {
        // Fetch thêm thông tin profile và cập nhật state
        const { data: newComment } = await supabase
          .from('comments')
          .select('*, profiles(display_name, avatar_url)')
          .eq('id', payload.new.id)
          .single()
        
        if (newComment) setComments((prev) => [newComment, ...prev])
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [postId])

  return (
    // Render danh sách comments
  )
}
```
