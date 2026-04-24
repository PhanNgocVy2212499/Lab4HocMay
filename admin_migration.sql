-- 1. Cập nhật bảng Profiles (Thêm Role)
-- Đầu tiên, kiểm tra xem trường role đã tồn tại chưa, nếu chưa thì thêm vào
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='profiles' AND COLUMN_NAME='role') THEN
        ALTER TABLE public.profiles ADD COLUMN role TEXT DEFAULT 'user';
    END IF;
END $$;

-- Đảm bảo dữ liệu cũ luôn có role hợp lệ
ALTER TABLE public.profiles ALTER COLUMN role SET DEFAULT 'user';
UPDATE public.profiles SET role = 'user' WHERE role IS NULL;
ALTER TABLE public.profiles ALTER COLUMN role SET NOT NULL;

-- 2. Tạo bảng Categories (Danh mục)
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Cập nhật bảng Posts (Thêm Category)
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='posts' AND COLUMN_NAME='category_id') THEN
        ALTER TABLE public.posts ADD COLUMN category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL;
    END IF;
END $$;

-- 4. Cập nhật bảng Comments (Thêm is_visible)
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='comments' AND COLUMN_NAME='is_visible') THEN
        ALTER TABLE public.comments ADD COLUMN is_visible BOOLEAN DEFAULT TRUE;
    END IF;
END $$;

-- 5. Cập nhật Logic Slug cho Categories
CREATE OR REPLACE FUNCTION public.set_category_slug()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.slug IS NULL OR NEW.slug = '' THEN
        NEW.slug := public.slugify(NEW.name);
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER on_category_insert_set_slug
    BEFORE INSERT ON public.categories
    FOR EACH ROW EXECUTE FUNCTION public.set_category_slug();

-- 6. Cập nhật RLS Policies (Quyền Admin)

-- Cho phép Admin cập nhật Role của mọi người
DROP POLICY IF EXISTS "Admins can update all profiles" ON public.profiles;
CREATE POLICY "Admins can update all profiles" 
ON public.profiles FOR UPDATE 
USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Categories: Mọi người xem, chỉ Admin sửa
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Categories are viewable by everyone" ON public.categories;
CREATE POLICY "Categories are viewable by everyone" 
ON public.categories FOR SELECT USING (true);

DROP POLICY IF EXISTS "Only admins can modify categories" ON public.categories;
CREATE POLICY "Only admins can modify categories" 
ON public.categories FOR ALL 
USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- 7. Tạo bảng Saved Posts (Lưu bài viết)
CREATE TABLE IF NOT EXISTS public.saved_posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    post_id UUID REFERENCES public.posts(id) ON DELETE CASCADE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, post_id)
);

-- 8. Thắt chặt RLS cho bảng Posts (CHỈ ADMIN mới được viết/sửa/xóa)
-- Xóa các policy cũ cho User nếu có
DROP POLICY IF EXISTS "Authenticated users can insert posts" ON public.posts;
DROP POLICY IF EXISTS "Authors can update their own posts" ON public.posts;
DROP POLICY IF EXISTS "Authors can delete their own posts" ON public.posts;
DROP POLICY IF EXISTS "Authors can view all their own posts" ON public.posts;

-- Policy duy nhất để sửa đổi Bài viết (Chỉ Admin)
DROP POLICY IF EXISTS "Only admins can modify posts" ON public.posts;
CREATE POLICY "Only admins can modify posts" 
ON public.posts FOR ALL 
USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Mọi người vẫn xem được bài published
DROP POLICY IF EXISTS "Published posts are viewable by everyone" ON public.posts;
CREATE POLICY "Published posts are viewable by everyone" 
ON public.posts FOR SELECT USING (status = 'published');

-- 9. RLS cho bảng Saved Posts
ALTER TABLE public.saved_posts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own saved posts" ON public.saved_posts;
CREATE POLICY "Users can view their own saved posts" 
ON public.saved_posts FOR SELECT 
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Authenticated users can save posts" ON public.saved_posts;
CREATE POLICY "Authenticated users can save posts" 
ON public.saved_posts FOR INSERT 
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can remove their own saved posts" ON public.saved_posts;
CREATE POLICY "Users can remove their own saved posts" 
ON public.saved_posts FOR DELETE 
USING (auth.uid() = user_id);

-- Comments: Admin có quyền ALL và User chỉ xem bình luận visible
DROP POLICY IF EXISTS "Comments on published posts are viewable by everyone" ON public.comments;

CREATE POLICY "Everyone can view visible comments on published posts" 
ON public.comments FOR SELECT 
USING (
    (is_visible = TRUE OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'))
    AND EXISTS (
        SELECT 1 FROM public.posts 
        WHERE posts.id = comments.post_id AND posts.status = 'published'
    )
);

DROP POLICY IF EXISTS "Admins can manage all comments" ON public.comments;
CREATE POLICY "Admins can manage all comments" 
ON public.comments FOR ALL 
USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);
