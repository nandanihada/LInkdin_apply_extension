'use client';

import { useEffect, useState } from 'react';
import { Briefcase, Users, FileText, TrendingUp } from 'lucide-react';
import axios from 'axios';

interface Stats {
    total_jobs: number;
    applied: number;
    referred: number;
    interviewing: number;
    recent_jobs: number;
    response_rate: number;
}

export default function Dashboard() {
    const [stats, setStats] = useState<Stats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const [jobStats, appStats] = await Promise.all([
                axios.get('/api/jobs/stats/dashboard'),
                axios.get('/api/applications/stats/tracker')
            ]);

            setStats({
                ...jobStats.data,
                response_rate: appStats.data.response_rate
            });
        } catch (error) {
            console.error('Error fetching stats:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="p-8">
                <div className="animate-pulse">
                    <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    const statCards = [
        {
            title: 'Total Jobs Tracked',
            value: stats?.total_jobs || 0,
            icon: Briefcase,
            color: 'bg-blue-500',
            change: `+${stats?.recent_jobs || 0} in 24h`
        },
        {
            title: 'Applications Sent',
            value: stats?.applied || 0,
            icon: FileText,
            color: 'bg-green-500',
            change: 'This month'
        },
        {
            title: 'Referrals Received',
            value: stats?.referred || 0,
            icon: Users,
            color: 'bg-purple-500',
            change: 'Success rate'
        },
        {
            title: 'Response Rate',
            value: `${stats?.response_rate || 0}%`,
            icon: TrendingUp,
            color: 'bg-orange-500',
            change: 'From connections'
        }
    ];

    return (
        <div className="p-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
                <p className="text-gray-600 mt-2">Welcome back! Here's your job search overview.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {statCards.map((card, index) => (
                    <div
                        key={index}
                        className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow animate-slide-in"
                        style={{ animationDelay: `${index * 0.1}s` }}
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className={`${card.color} p-3 rounded-lg`}>
                                <card.icon className="w-6 h-6 text-white" />
                            </div>
                        </div>
                        <h3 className="text-gray-600 text-sm font-medium mb-1">{card.title}</h3>
                        <p className="text-3xl font-bold text-gray-900 mb-2">{card.value}</p>
                        <p className="text-sm text-gray-500">{card.change}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-lg shadow-md p-6">
                    <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
                    <div className="space-y-3">
                        <a
                            href="/jobs"
                            className="block p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                        >
                            <h3 className="font-semibold text-blue-900">Add New Job</h3>
                            <p className="text-sm text-blue-700">Track a new job opportunity</p>
                        </a>
                        <a
                            href="/connections"
                            className="block p-4 bg-green-50 hover:bg-green-100 rounded-lg transition-colors"
                        >
                            <h3 className="font-semibold text-green-900">Find Referrer</h3>
                            <p className="text-sm text-green-700">Search for connections at target company</p>
                        </a>
                        <a
                            href="/templates"
                            className="block p-4 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors"
                        >
                            <h3 className="font-semibold text-purple-900">Generate Message</h3>
                            <p className="text-sm text-purple-700">Create referral request message</p>
                        </a>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow-md p-6">
                    <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Activity</h2>
                    <div className="space-y-4">
                        <div className="flex items-start space-x-3">
                            <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                            <div>
                                <p className="text-sm font-medium text-gray-900">System ready</p>
                                <p className="text-xs text-gray-500">Start tracking jobs and connections</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
