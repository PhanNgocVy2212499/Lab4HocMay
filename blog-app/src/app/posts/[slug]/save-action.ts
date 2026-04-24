'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function toggleSavePost(postId: string, isSaved: boolean) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) throw new Error('Not authenticated')

  if (isSaved) {
    // Unsave
    const { error } = await supabase
      .from('saved_posts')
      .delete()
      .eq('post_id', postId)
      .eq('user_id', user.id)
    
    if (error) return { error: error.message }
  } else {
    // Save
    const { error } = await supabase
      .from('saved_posts')
      .insert({ post_id: postId, user_id: user.id })
    
    if (error) return { error: error.message }
  }

  revalidatePath('/dashboard')
  revalidatePath(`/posts/[slug]`, 'page')
  return { success: true }
}
