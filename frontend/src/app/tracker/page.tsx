'use client';

import { useEffect, useState } from 'react';
import { Briefcase } from 'lucide-react';
import axios from 'axios';

interface Job {
    _id: string;
    title: string;
    company: string;
    status: string;
}

interface Application {
    _id: string;
    job_id: string;
    status: string;
}

export default function TrackerPage() {
    const [applications, setApplications] = useState<Application[]>([]);
    const [jobs, setJobs] = useState<Record<string, Job>>({});
    const [loading, setLoading] = useState(true);

    const columns = [
        { id: 'saved', title: 'Saved', color: 'bg-gray-100' },
        { id: 'applied', title: 'Applied', color: 'bg-blue-100' },
        { id: 'referred', title: 'Referred', color: 'bg-purple-100' },
        { id: 'interviewing', title: 'Interviewing', color: 'bg-green-100' },
        { id: 'offer', title: 'Offer', color: 'bg-yellow-100' },
    ];

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [appsResponse, jobsResponse] = await Promise.all([
                axios.get('/api/applications'),
                axios.get('/api/jobs')
            ]);

            setApplications(appsResponse.data);

            const jobsMap: Record<string, Job> = {};
            jobsResponse.data.forEach((job: Job) => {
                jobsMap[job._id] = job;
            });
            setJobs(jobsMap);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (appId: string, newStatus: string) => {
        try {
            await axios.put(`/api/applications/${appId}`, { status: newStatus });
            fetchData();
        } catch (error) {
            console.error('Error updating status:', error);
        }
    };

    const getApplicationsByStatus = (status: string) => {
        return applications.filter(app => app.status === status);
    };

    return (
        <div className="p-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Application Tracker</h1>
                <p className="text-gray-600 mt-2">Track your job application progress</p>
            </div>

            {loading ? (
                <div className="flex space-x-4 overflow-x-auto pb-4">
                    {[1, 2, 3, 4, 5].map((i) => (
                        <div key={i} className="flex-shrink-0 w-80 bg-gray-100 rounded-lg p-4 animate-pulse">
                            <div className="h-6 bg-gray-200 rounded w-1/2 mb-4"></div>
                            <div className="space-y-3">
                                <div className="h-24 bg-gray-200 rounded"></div>
                                <div className="h-24 bg-gray-200 rounded"></div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="flex space-x-4 overflow-x-auto pb-4">
                    {columns.map((column) => (
                        <div key={column.id} className="flex-shrink-0 w-80">
                            <div className={`${column.color} rounded-lg p-4 mb-4`}>
                                <h2 className="font-bold text-gray-900">{column.title}</h2>
                                <p className="text-sm text-gray-600">{getApplicationsByStatus(column.id).length} jobs</p>
                            </div>

                            <div className="space-y-3">
                                {getApplicationsByStatus(column.id).map((app) => {
                                    const job = jobs[app.job_id];
                                    if (!job) return null;

                                    return (
                                        <div
                                            key={app._id}
                                            className="bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition-shadow cursor-move"
                                        >
                                            <div className="flex items-start space-x-3 mb-3">
                                                <div className="bg-blue-100 p-2 rounded">
                                                    <Briefcase className="w-4 h-4 text-blue-600" />
                                                </div>
                                                <div className="flex-1">
                                                    <h3 className="font-semibold text-gray-900 text-sm">{job.title}</h3>
                                                    <p className="text-xs text-gray-600">{job.company}</p>
                                                </div>
                                            </div>

                                            <select
                                                value={app.status}
                                                onChange={(e) => handleStatusChange(app._id, e.target.value)}
                                                className="w-full text-xs px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            >
                                                {columns.map((col) => (
                                                    <option key={col.id} value={col.id}>{col.title}</option>
                                                ))}
                                                <option value="rejected">Rejected</option>
                                            </select>
                                        </div>
                                    );
                                })}

                                {getApplicationsByStatus(column.id).length === 0 && (
                                    <div className="text-center py-8 text-gray-400 text-sm">
                                        No jobs in this stage
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <div className="mt-8 bg-green-50 border border-green-200 rounded-lg p-6">
                <h3 className="font-bold text-green-900 mb-2">🎯 Quick Tip</h3>
                <p className="text-green-800 text-sm">
                    Use the dropdown in each card to move jobs between stages. Keep your tracker updated to monitor your progress effectively!
                </p>
            </div>
        </div>
    );
}
