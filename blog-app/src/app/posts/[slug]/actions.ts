'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/utils/supabase/server'

export async function addComment(postId: string, content: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Not authenticated')
  }

  const { error } = await supabase.from('comments').insert({
    post_id: postId,
    author_id: user.id,
    content,
  })

  if (error) {
    console.error(error)
    return { error: error.message }
  }

  // Path is /posts/[slug], but revalidatePath doesn't know the slug here
  // revalidatePath handles it by path if we specify it, or we rely on Realtime
  revalidatePath(`/posts/[slug]`, 'page')
  return { success: true }
}
