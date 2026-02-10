'use client';

import { useEffect, useState } from 'react';
import { Upload, Search, Users as UsersIcon, Star, Building2 } from 'lucide-react';
import axios from 'axios';

interface Connection {
    _id: string;
    name: string;
    company: string;
    role: string;
    linkedin_url?: string;
    warmth_score: number;
    connection_degree: number;
}

export default function ConnectionsPage() {
    const [connections, setConnections] = useState<Connection[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);

    useEffect(() => {
        fetchConnections();
    }, []);

    const fetchConnections = async () => {
        try {
            const response = await axios.get('/api/connections');
            setConnections(response.data);
        } catch (error) {
            console.error('Error fetching connections:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        try {
            await axios.post('/api/connections/import-csv', formData);
            fetchConnections();
            alert('Connections imported successfully!');
        } catch (error) {
            console.error('Error importing connections:', error);
            alert('Error importing connections. Please check the file format.');
        }
    };

    const handleAddConnection = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);

        const connectionData = {
            name: formData.get('name') as string,
            company: formData.get('company') as string,
            role: formData.get('role') as string,
            linkedin_url: formData.get('linkedin_url') as string,
            warmth_score: parseInt(formData.get('warmth_score') as string),
            connection_degree: 1
        };

        try {
            await axios.post('/api/connections', connectionData);
            setShowAddModal(false);
            fetchConnections();
        } catch (error) {
            console.error('Error adding connection:', error);
        }
    };

    const filteredConnections = connections.filter(conn =>
        conn.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        conn.company.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="p-8">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Connections</h1>
                    <p className="text-gray-600 mt-2">Manage your LinkedIn network</p>
                </div>
                <div className="flex space-x-3">
                    <label className="flex items-center space-x-2 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors shadow-md cursor-pointer">
                        <Upload className="w-5 h-5" />
                        <span>Import CSV</span>
                        <input
                            type="file"
                            accept=".csv"
                            onChange={handleFileUpload}
                            className="hidden"
                        />
                    </label>
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors shadow-md"
                    >
                        <UsersIcon className="w-5 h-5" />
                        <span>Add Connection</span>
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        placeholder="Search by name or company..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                </div>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                        <div key={i} className="bg-white rounded-lg shadow-md p-6 animate-pulse">
                            <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
                            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredConnections.map((connection) => (
                        <div key={connection._id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex-1">
                                    <h3 className="text-lg font-bold text-gray-900 mb-1">{connection.name}</h3>
                                    <p className="text-sm text-gray-600 mb-2">{connection.role}</p>
                                    <div className="flex items-center space-x-1 text-sm text-gray-700">
                                        <Building2 className="w-4 h-4" />
                                        <span>{connection.company}</span>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-1 bg-yellow-100 px-2 py-1 rounded">
                                    <Star className="w-4 h-4 text-yellow-600 fill-yellow-600" />
                                    <span className="text-sm font-medium text-yellow-800">{connection.warmth_score}</span>
                                </div>
                            </div>
                            <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                                <span className="text-xs text-gray-500">
                                    {connection.connection_degree === 1 ? '1st degree' : `${connection.connection_degree}nd degree`}
                                </span>
                                {connection.linkedin_url && (
                                    <a
                                        href={connection.linkedin_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-sm text-blue-600 hover:text-blue-800"
                                    >
                                        View Profile
                                    </a>
                                )}
                            </div>
                        </div>
                    ))}
                    {filteredConnections.length === 0 && (
                        <div className="col-span-full text-center py-12">
                            <UsersIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                            <p className="text-gray-600">No connections found. Import your LinkedIn connections to get started!</p>
                        </div>
                    )}
                </div>
            )}

            {showAddModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-8 max-w-2xl w-full mx-4">
                        <h2 className="text-2xl font-bold text-gray-900 mb-6">Add Connection</h2>
                        <form onSubmit={handleAddConnection} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
                                <input
                                    type="text"
                                    name="name"
                                    required
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    placeholder="John Doe"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Company *</label>
                                <input
                                    type="text"
                                    name="company"
                                    required
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    placeholder="Google"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Role *</label>
                                <input
                                    type="text"
                                    name="role"
                                    required
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    placeholder="Software Engineer"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">LinkedIn URL</label>
                                <input
                                    type="url"
                                    name="linkedin_url"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    placeholder="https://linkedin.com/in/..."
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Warmth Score (1-5) *</label>
                                <select
                                    name="warmth_score"
                                    required
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                >
                                    <option value="1">1 - Cold (Don't know)</option>
                                    <option value="2">2 - Acquaintance</option>
                                    <option value="3" selected>3 - Known</option>
                                    <option value="4">4 - Friend</option>
                                    <option value="5">5 - Close Friend</option>
                                </select>
                            </div>
                            <div className="flex space-x-4 pt-4">
                                <button
                                    type="submit"
                                    className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
                                >
                                    Add Connection
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowAddModal(false)}
                                    className="flex-1 bg-gray-200 text-gray-800 px-6 py-3 rounded-lg hover:bg-gray-300 transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
