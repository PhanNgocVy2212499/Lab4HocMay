import { createClient } from '@/utils/supabase/server'
import { 
  FileText, 
  MessageSquare, 
  Users, 
  TrendingUp 
} from 'lucide-react'

export default async function AdminDashboardPage() {
  const supabase = await createClient()

  // Thống kê tổng hợp
  const [
    { count: postsCount },
    { count: commentsCount },
    { count: usersCount }
  ] = await Promise.all([
    supabase.from('posts').select('*', { count: 'exact', head: true }),
    supabase.from('comments').select('*', { count: 'exact', head: true }),
    supabase.from('profiles').select('*', { count: 'exact', head: true })
  ])

  // Lấy dữ liệu biểu đồ (ví dụ: số bài viết theo danh mục)
  const { data: categoryStats } = await supabase
    .from('categories')
    .select('name, posts(count)')

  const stats = [
    { name: 'Total Posts', value: postsCount || 0, icon: FileText, color: 'bg-blue-500' },
    { name: 'Total Comments', value: commentsCount || 0, icon: MessageSquare, color: 'bg-green-500' },
    { name: 'Total Users', value: usersCount || 0, icon: Users, color: 'bg-purple-500' },
    { name: 'Active Users', value: 12, icon: TrendingUp, color: 'bg-orange-500' }, // Giả lập
  ]

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Admin Dashboard Overview</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-white p-6 rounded-lg shadow-sm border flex items-center">
            <div className={`${stat.color} p-4 rounded-lg mr-4`}>
              <stat.icon className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">{stat.name}</p>
              <p className="text-2xl font-bold">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Placeholder cho Biểu đồ */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h2 className="text-xl font-bold mb-6">Posts by Category</h2>
          <div className="h-64 flex items-center justify-center text-gray-400 italic">
            Chart component would be rendered here using Recharts
          </div>
        </div>

        {/* Danh sách bình luận gần đây */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h2 className="text-xl font-bold mb-6">Recent Activity</h2>
          <div className="space-y-4">
            <p className="text-gray-600 text-sm">Loading activity stream...</p>
          </div>
        </div>
      </div>
    </div>
  )
}
