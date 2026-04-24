import { createClient } from '@supabase/supabase-js'
import { faker } from '@faker-js/faker'
import * as dotenv from 'dotenv'
import path from 'path'

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../../.env') })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

async function seed() {
  console.log('🚀 Starting seeding process...')

  // 1. Seed Categories
  console.log('📁 Seeding categories...')
  const categories = [
    { name: 'Technology', description: 'Latest in tech and gadgets' },
    { name: 'Lifestyle', description: 'Tips for a better living' },
    { name: 'Travel', description: 'Explore the world' },
    { name: 'Programming', description: 'Code, frameworks, and tutorials' },
    { name: 'Food', description: 'Delicious recipes and reviews' }
  ]

  const { data: seededCategories, error: catError } = await supabase
    .from('categories')
    .upsert(categories, { onConflict: 'name' })
    .select()

  if (catError) {
    console.error('Error seeding categories:', catError)
    return
  }
  console.log(`✅ Seeded ${seededCategories.length} categories.`)

  // 2. Seed Users
  console.log('👥 Seeding users...')
  const users = []
  for (let i = 0; i < 5; i++) {
    const email = faker.internet.email()
    const password = 'password123'
    
    const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { display_name: faker.person.fullName() }
    })

    if (authError) {
      console.warn(`Could not create user ${email}:`, authError.message)
      continue
    }
    users.push(authUser.user)
  }
  console.log(`✅ Seeded ${users.length} mock users.`)

  // 3. Get Admin Profile
  const { data: adminProfile } = await supabase
    .from('profiles')
    .select('id')
    .eq('role', 'admin')
    .single()

  if (!adminProfile) {
    console.warn('⚠️ No admin user found. Posts will be assigned to a random user.')
  }

  const authorId = adminProfile?.id || users[0]?.id

  // 4. Seed Posts
  console.log('📝 Seeding posts...')
  const posts = []
  for (let i = 0; i < 15; i++) {
    const title = faker.lorem.sentence()
    const category = seededCategories[Math.floor(Math.random() * seededCategories.length)]
    
    posts.push({
      title,
      content: faker.lorem.paragraphs(3),
      excerpt: faker.lorem.sentence(),
      status: Math.random() > 0.2 ? 'published' : 'draft',
      author_id: authorId,
      category_id: category.id,
      published_at: new Date().toISOString()
    })
  }

  const { error: postError } = await supabase.from('posts').insert(posts)
  if (postError) {
    console.error('Error seeding posts:', postError)
  } else {
    console.log(`✅ Seeded ${posts.length} posts.`)
  }

  // 5. Seed Comments
  console.log('💬 Seeding comments...')
  const { data: allPosts } = await supabase.from('posts').select('id')
  const comments = []

  if (allPosts && users.length > 0) {
    for (let i = 0; i < 40; i++) {
      const post = allPosts[Math.floor(Math.random() * allPosts.length)]
      const user = users[Math.floor(Math.random() * users.length)]
      
      comments.push({
        post_id: post.id,
        author_id: user.id,
        content: faker.lorem.sentence()
      })
    }
    const { error: commError } = await supabase.from('comments').insert(comments)
    if (commError) console.error('Error seeding comments:', commError)
    else console.log(`✅ Seeded ${comments.length} comments.`)
  }

  console.log('✨ Seeding completed successfully!')
}

seed().catch(console.error)
