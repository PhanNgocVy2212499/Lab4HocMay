import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'

export default async function Home() {
  const supabase = await createClient()

  const { data: posts } = await supabase
    .from('posts')
    .select('*, profiles(display_name)')
    .eq('status', 'published')
    .order('published_at', { ascending: false })

  return (
    <div className="space-y-8">
      <section className="text-center py-12 bg-white rounded-lg shadow-sm border">
        <h1 className="text-4xl font-extrabold text-gray-900 sm:text-5xl">
          Welcome to Simple Blog
        </h1>
        <p className="mt-4 text-xl text-gray-600 max-w-2xl mx-auto">
          A place to share your thoughts and connect with others.
        </p>
      </section>

      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {posts && posts.length > 0 ? (
          posts.map((post) => (
            <article key={post.id} className="bg-white rounded-lg shadow-md overflow-hidden flex flex-col border border-gray-100 hover:shadow-lg transition">
              <div className="p-6 flex-grow">
                <div className="flex items-center text-sm text-gray-500 mb-2">
                  <span>{post.profiles?.display_name || 'Anonymous'}</span>
                  <span className="mx-2">•</span>
                  <span>{new Date(post.published_at).toLocaleDateString()}</span>
                </div>
                <h2 className="text-xl font-bold mb-3 text-gray-900 leading-tight">
                  <Link href={`/posts/${post.slug}`} className="hover:text-blue-600">
                    {post.title}
                  </Link>
                </h2>
                <p className="text-gray-600 mb-4 line-clamp-3">
                  {post.excerpt || post.content?.substring(0, 150) + '...'}
                </p>
              </div>
              <div className="px-6 py-4 bg-gray-50 border-t border-gray-100">
                <Link
                  href={`/posts/${post.slug}`}
                  className="text-blue-600 font-medium hover:text-blue-700 flex items-center"
                >
                  Read more <span className="ml-1">→</span>
                </Link>
              </div>
            </article>
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <p className="text-gray-500 text-lg">No posts published yet.</p>
          </div>
        )}
      </div>
    </div>
  )
}
