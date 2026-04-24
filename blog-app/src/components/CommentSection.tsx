'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { addComment } from '@/app/posts/[slug]/actions'
import { User } from '@supabase/supabase-js'

type Profile = {
  display_name: string | null
}

type CommentWithProfile = {
  id: string
  content: string
  created_at: string
  author_id: string
  profiles: Profile | null
}

export default function CommentSection({
  postId,
  initialComments,
  user,
}: {
  postId: string
  initialComments: CommentWithProfile[]
  user: User | null
}) {
  const [comments, setComments] = useState<CommentWithProfile[]>(initialComments)
  const [newComment, setNewComment] = useState('')
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    // Subscribe to new comments
    const channel = supabase
      .channel('schema-db-changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'comments',
          filter: `post_id=eq.${postId}`,
        },
        async (payload) => {
          // Fetch the full comment with profile
          const { data: fullComment } = await supabase
            .from('comments')
            .select('*, profiles(display_name)')
            .eq('id', payload.new.id)
            .single()

          if (fullComment) {
            setComments((prev) => [fullComment as CommentWithProfile, ...prev])
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [postId, supabase])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim()) return

    setLoading(true)
    const result = await addComment(postId, newComment)
    if (result.success) {
      setNewComment('')
    } else {
      alert('Error adding comment: ' + result.error)
    }
    setLoading(false)
  }

  return (
    <div className="mt-12">
      <h2 className="text-2xl font-bold mb-6">Comments ({comments.length})</h2>

      {user ? (
        <form onSubmit={handleSubmit} className="mb-8">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Write a comment..."
            className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            rows={3}
          ></textarea>
          <div className="flex justify-end mt-2">
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 transition"
            >
              {loading ? 'Posting...' : 'Post Comment'}
            </button>
          </div>
        </form>
      ) : (
        <p className="mb-8 p-4 bg-gray-50 rounded-lg text-gray-600">
          Please <a href="/login" className="text-blue-600 hover:underline">login</a> to leave a comment.
        </p>
      )}

      <div className="space-y-6">
        {comments.length > 0 ? (
          comments.map((comment) => (
            <div key={comment.id} className="bg-gray-50 p-4 rounded-lg">
              <div className="flex justify-between items-center mb-2">
                <span className="font-bold text-gray-900">
                  {comment.profiles?.display_name || 'Anonymous'}
                </span>
                <span className="text-sm text-gray-500">
                  {new Date(comment.created_at).toLocaleDateString()}
                </span>
              </div>
              <p className="text-gray-800 whitespace-pre-wrap">{comment.content}</p>
            </div>
          ))
        ) : (
          <p className="text-gray-500 italic">No comments yet. Be the first to comment!</p>
        )}
      </div>
    </div>
  )
}
