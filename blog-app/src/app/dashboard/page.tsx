import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch user profile and saved posts
  const [
    { data: profile },
    { data: savedPosts }
  ] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('saved_posts')
      .select('*, posts(*, profiles(display_name))')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
  ])

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">User Dashboard</h1>
        {profile?.role === 'admin' && (
          <Link
            href="/admin"
            className="bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700 transition"
          >
            Admin Panel
          </Link>
        )}
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-xl font-semibold mb-4">Your Profile</h2>
        <p><strong>Email:</strong> {user.email}</p>
        <p><strong>Display Name:</strong> {profile?.display_name || 'Not set'}</p>
        <p><strong>Role:</strong> <span className="capitalize">{profile?.role || 'user'}</span></p>
      </div>

      <h2 className="text-2xl font-bold mb-4">Saved Posts</h2>
      {savedPosts && savedPosts.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {savedPosts.map((item: any) => (
            <div key={item.id} className="bg-white rounded-lg shadow-md overflow-hidden flex flex-col border border-gray-100 hover:shadow-lg transition">
              <div className="p-6 flex-grow">
                <div className="flex items-center text-sm text-gray-500 mb-2">
                  <span>{item.posts.profiles?.display_name || 'Anonymous'}</span>
                </div>
                <h2 className="text-xl font-bold mb-3 text-gray-900 leading-tight">
                  <Link href={`/posts/${item.posts.slug}`} className="hover:text-blue-600">
                    {item.posts.title}
                  </Link>
                </h2>
                <p className="text-gray-600 mb-4 line-clamp-2 text-sm">
                  {item.posts.excerpt || item.posts.content?.substring(0, 100) + '...'}
                </p>
              </div>
              <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-between items-center">
                <Link
                  href={`/posts/${item.posts.slug}`}
                  className="text-blue-600 text-sm font-medium hover:text-blue-700"
                >
                  Read more
                </Link>
                <span className="text-xs text-gray-400">
                  Saved on {new Date(item.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white p-12 text-center rounded-lg border border-dashed border-gray-300">
          <p className="text-gray-500">You haven&apos;t saved any posts yet.</p>
          <Link href="/" className="text-blue-600 hover:underline mt-2 inline-block">
            Browse posts
          </Link>
        </div>
      )}
    </div>
  )
}
