import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Calendar, 
  BookOpen, 
  TrendingUp, 
  Activity,
  Award,
  Clock,
  DollarSign
} from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { coursesAPI, reportsAPI } from '../services/api';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: null,
    totalClients: null,
    totalCourses: null,
    totalBookings: null,
    todaysBookings: null,
    pendingBookings: null,
    recentActivities: [],
    loading: true
  });

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setStats(prev => ({ ...prev, loading: true }));

      // Use the new admin dashboard API endpoint
      const adminStatsResponse = await reportsAPI.getDashboardStats()
        .catch(err => {
          console.error('Admin dashboard API error:', err);
          return { status: 'rejected', reason: err };
        });

      if (adminStatsResponse.status !== 'rejected' && adminStatsResponse.data?.success) {
        const data = adminStatsResponse.data.data;
        
        const newStats = {
          loading: false,
          totalUsers: data.totalUsers || 'N/A',
          totalCourses: data.totalCourses || 'N/A',
          totalBookings: data.totalBookings || 'N/A',
          totalClients: data.totalClients || 'N/A',
          todaysBookings: 'N/A', // Will implement later
          pendingBookings: 'N/A', // Will implement later
          recentActivities: data.recentBookings || []
        };

        setStats(newStats);
      } else {
        // Fallback: try to get courses only
        const coursesResponse = await coursesAPI.getAll({ limit: 1, page: 1 })
          .catch(err => {
            console.error('Courses API error:', err);
            return { status: 'rejected', reason: err };
          });

        const newStats = {
          loading: false,
          totalUsers: 'N/A',
          totalCourses: coursesResponse.status !== 'rejected' ? 
            (coursesResponse.data?.total || coursesResponse.data?.count || coursesResponse.data?.data?.length || 'N/A') : 'N/A',
          totalBookings: 'N/A',
          recentActivities: [],
          totalClients: 'N/A',
          todaysBookings: 'N/A',
          pendingBookings: 'N/A'
        };

        setStats(newStats);
        console.log('⚠️ Using fallback stats:', newStats);
      }

    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error);
      setStats({
        totalUsers: 'N/A',
        totalClients: 'N/A',
        totalCourses: 'N/A',
        totalBookings: 'N/A',
        todaysBookings: 'N/A',
        pendingBookings: 'N/A',
        recentActivities: [],
        loading: false
      });
    }
  };

  const formatStatValue = (value) => {
    if (value === null || value === undefined || value === 'N/A') return 'N/A';
    if (typeof value === 'number') return value.toLocaleString();
    return value;
  };

  const statsCards = [
    {
      title: 'Total Users',
      value: formatStatValue(stats.totalUsers),
      change: stats.totalUsers !== 'N/A' ? 'Live Data' : 'N/A',
      changeType: 'neutral',
      icon: Users,
      color: 'primary'
    },
    {
      title: 'Active Courses',
      value: formatStatValue(stats.totalCourses),
      change: stats.totalCourses !== 'N/A' ? 'Live Data' : 'N/A',
      changeType: 'neutral',
      icon: Calendar,
      color: 'success'
    },
    {
      title: 'Total Bookings',
      value: formatStatValue(stats.totalBookings),
      change: stats.totalBookings !== 'N/A' ? 'Live Data' : 'N/A',
      changeType: 'neutral',
      icon: BookOpen,
      color: 'warning'
    },
    {
      title: 'Revenue',
      value: 'N/A',
      change: 'Endpoint needed',
      changeType: 'neutral',
      icon: DollarSign,
      color: 'error'
    }
  ];

  const quickStats = [
    {
      title: 'Today\'s Bookings',
      value: formatStatValue(stats.todaysBookings),
      icon: Activity,
      description: 'Bookings scheduled for today'
    },
    {
      title: 'Pending Bookings',
      value: formatStatValue(stats.pendingBookings),
      icon: Clock,
      description: 'Awaiting confirmation'
    },
    {
      title: 'Active Clients',
      value: formatStatValue(stats.totalClients),
      icon: Award,
      description: 'Registered clients'
    }
  ];

  if (stats.loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <div className="h-20 bg-gray-200 dark:bg-gray-700 rounded"></div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Welcome back! Here's what's happening at your gym.</p>
        </div>
        <div className="flex space-x-3">
          <Button variant="ghost" size="sm">
            Export Report
          </Button>
          <Button size="sm">
            View Analytics
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} className="relative overflow-hidden">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{stat.value}</p>
                  <div className="flex items-center mt-2">
                    <span className={`text-sm font-medium ${
                      stat.changeType === 'positive' ? 'text-success' : 
                      stat.changeType === 'negative' ? 'text-error' : 
                      'text-gray-500 dark:text-gray-400'
                    }`}>
                      {stat.change}
                    </span>
                    {stat.changeType !== 'neutral' && (
                      <span className="text-sm text-gray-500 dark:text-gray-400 ml-1">from last month</span>
                    )}
                  </div>
                </div>
                <div className={`p-3 rounded-lg bg-${stat.color} bg-opacity-10 dark:bg-opacity-20`}>
                  <Icon className={`h-6 w-6 text-${stat.color}`} />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Quick Stats and Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Stats */}
        <div className="lg:col-span-2">
          <Card>
            <Card.Header>
              <Card.Title>Quick Stats</Card.Title>
            </Card.Header>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {quickStats.map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <div key={index} className="text-center">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary bg-opacity-10 dark:bg-opacity-20 mb-3">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</div>
                    <div className="text-sm font-medium text-gray-600 dark:text-gray-400">{stat.title}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-500 mt-1">{stat.description}</div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Quick Actions */}
        <div>
          <Card>
            <Card.Header>
              <Card.Title>Quick Actions</Card.Title>
            </Card.Header>
            <div className="space-y-3">
              <Button className="w-full justify-start" variant="ghost">
                <Users className="h-4 w-4 mr-2" />
                Add New Member
              </Button>
              <Button className="w-full justify-start" variant="ghost">
                <Calendar className="h-4 w-4 mr-2" />
                Create Course
              </Button>
              <Button className="w-full justify-start" variant="ghost">
                <BookOpen className="h-4 w-4 mr-2" />
                View Bookings
              </Button>
              <Button className="w-full justify-start" variant="ghost">
                <TrendingUp className="h-4 w-4 mr-2" />
                Generate Report
              </Button>
            </div>
          </Card>
        </div>
      </div>

      {/* Recent Activity */}
      <Card>
        <Card.Header>
          <div className="flex items-center justify-between">
            <Card.Title>Recent Activity</Card.Title>
            <Button variant="ghost" size="sm">View All</Button>
          </div>
        </Card.Header>
        <div className="space-y-4">
          {stats.recentActivities && stats.recentActivities.length > 0 ? (
            stats.recentActivities.map((activity, index) => (
              <div key={index} className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                <div className="w-2 h-2 rounded-full bg-primary"></div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {activity.status === 'confirmed' ? 'Booking Confirmed' : 
                     activity.status === 'cancelled' ? 'Booking Cancelled' : 
                     activity.status === 'pending' ? 'New Booking Request' : 
                     'Booking Activity'}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {activity.client?.name || activity.user?.name || 'User'} • {
                      activity.course?.name || 'Course'
                    } • {
                      activity.createdAt ? new Date(activity.createdAt).toLocaleDateString() : 'Recently'
                    }
                  </p>
                </div>
              </div>
            ))
          ) : (
            // Fallback placeholder activities when no real data is available
            [
              { action: 'Dashboard Loading...', user: 'System', time: 'Live', type: 'system' },
              { action: 'No recent activity data', user: 'System', time: 'N/A', type: 'system' },
              { action: 'API endpoints needed for', user: 'Real-time', time: 'Updates', type: 'system' }
            ].map((activity, index) => (
              <div key={index} className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                <div className="w-2 h-2 rounded-full bg-gray-400 dark:bg-gray-500"></div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{activity.action}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{activity.user} • {activity.time}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
};

export default Dashboard;
