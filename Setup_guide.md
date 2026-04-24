# 📘 Beginner's Guide to Setting Up the Simple Blog

Welcome to the Simple Blog project! This guide is designed specifically for students and developers who are new to **Next.js 15 (App Router)** and **Supabase**.

---

## 🚀 1. Prerequisites
Before you begin, make sure you have the following installed:
- **Node.js (v18 or higher):** The JavaScript runtime. [Download here](https://nodejs.org/).
- **VS Code:** Our recommended code editor.
- **Supabase Account:** Sign up for free at [supabase.com](https://supabase.com/).

---

## 🛠️ 2. Step 1: Supabase Database Setup
Supabase provides your database (PostgreSQL) and authentication out of the box.

1.  **Create a Project:** Log in to Supabase -> `New Project` -> Name it "Simple Blog" and set a database password.
2.  **Run the SQL Schema:**
    - In your Supabase Dashboard, go to the **SQL Editor** (the `>_` icon).
    - Click `New Query`.
    - Copy the contents of the `supabase_setup.sql` file (found in this project's root).
    - Paste it into the SQL Editor and click **Run**.
    - *Why?* This creates your tables (`profiles`, `posts`, `comments`), setup security rules (RLS), and enables slug generation.
3.  **Enable Realtime:**
    - Go to **Database** -> **Publications**.
    - Ensure `supabase_realtime` is enabled for the `comments` table.

---

## 🔑 3. Step 2: Authentication Setup (GitHub)
1.  Go to [GitHub Developer Settings](https://github.com/settings/developers) -> `New OAuth App`.
    - **Homepage URL:** `http://localhost:3000`
    - **Authorization callback URL:** Find this in your Supabase Dashboard under `Authentication` -> `Providers` -> `GitHub`. It looks like: `https://your-project-id.supabase.co/auth/v1/callback`.
2.  Copy your **Client ID** and **Client Secret**.
3.  Back in Supabase Dashboard -> **Authentication** -> **Providers** -> **GitHub**:
    - Paste the ID and Secret, then click **Save**.

---

## 📝 4. Step 3: Environment Variables
Next.js needs to know how to connect to your specific Supabase project.

1.  Inside the `blog-app` folder, create a file named `.env.local`.
2.  Go to Supabase Dashboard -> **Project Settings** -> **API**.
3.  Copy and paste your credentials into the file:
    ```env
    NEXT_PUBLIC_SUPABASE_URL=your-project-url
    NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
    ```
    *⚠️ Warning: Never share this file or push it to public GitHub repositories.*

---

## 💻 5. Step 4: Running Locally
Open your terminal in VS Code and run:

```bash
# Navigate into the project folder
cd blog-app

# Install dependencies (only required once)
npm install

# Start the development server
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser. You're live!

---

## 📂 6. Project Architecture for Beginners
Here is where the magic happens:
- **`src/app/page.tsx`**: The Home page where all published posts appear.
- **`src/app/dashboard/`**: Protected area for users to write and edit their posts.
- **`src/app/auth/actions.ts`**: Server-side logic for Login/Signup/Logout.
- **`src/utils/supabase/`**: The "bridge" files that connect your app to Supabase.
- **`src/components/CommentSection.tsx`**: A special "Client Component" that handles real-time messaging.

---

## 💡 7. Learning Tips
1.  **Read the Errors:** If you see a red screen, don't panic! Next.js error messages are very helpful—read them carefully.
2.  **Try "Edit" Mode:** Try changing some text in `page.tsx` and watch it update instantly in your browser (Fast Refresh).
3.  **Check the Database:** After you create a post in the app, go to the Supabase **Table Editor** to see your data actually sitting in the PostgreSQL database.

Happy coding! You're on your way to becoming a Fullstack Developer.
