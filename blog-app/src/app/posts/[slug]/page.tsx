import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import CommentSection from '@/components/CommentSection'
import SaveButton from './SaveButton'

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const supabase = await createClient()

  const { data: post } = await supabase
    .from('posts')
    .select('*, profiles(display_name)')
    .eq('slug', slug)
    .single()

  if (!post) notFound()

  // Only allow viewing draft posts if user is the author
  const { data: { user } } = await supabase.auth.getUser()
  if (post.status === 'draft') {
    if (!user || user.id !== post.author_id) {
      notFound()
    }
  }

  // Check if post is saved by current user
  let isSaved = false
  if (user) {
    const { data: savedData } = await supabase
      .from('saved_posts')
      .select('id')
      .eq('post_id', post.id)
      .eq('user_id', user.id)
      .single()
    
    isSaved = !!savedData
  }

  // Fetch comments
  const { data: comments } = await supabase
    .from('comments')
    .select('*, profiles(display_name)')
    .eq('post_id', post.id)
    .order('created_at', { ascending: false })

  return (
    <article className="max-w-3xl mx-auto bg-white p-8 rounded-lg shadow-sm border">
      <header className="mb-8">
        <div className="flex justify-between items-start mb-4">
          <Link href="/" className="text-blue-600 hover:underline inline-block">
            ← Back to all posts
          </Link>
          {user && (
            <SaveButton postId={post.id} initialSaved={isSaved} />
          )}
        </div>
        <h1 className="text-4xl font-bold text-gray-900 mb-4">{post.title}</h1>
        <div className="flex items-center text-gray-500 space-x-4">
          <span>By {post.profiles?.display_name || 'Anonymous'}</span>
          <span>•</span>
          <span>{new Date(post.published_at || post.created_at).toLocaleDateString()}</span>
          {post.status === 'draft' && (
            <span className="bg-yellow-100 text-yellow-800 text-xs font-medium px-2.5 py-0.5 rounded">
              Draft
            </span>
          )}
        </div>
      </header>

      {post.excerpt && (
        <div className="text-xl text-gray-600 italic mb-8 border-l-4 border-blue-200 pl-4">
          {post.excerpt}
        </div>
      )}

      <div className="prose prose-blue max-w-none text-gray-800 leading-relaxed whitespace-pre-wrap min-h-[200px]">
        {post.content}
      </div>

      <hr className="my-12" />

      <CommentSection 
        postId={post.id} 
        initialComments={comments || []} 
        user={user} 
      />
    </article>
  )
}
