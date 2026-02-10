'use client';

import { useEffect, useState } from 'react';
import { Upload, FileText, Tag, Trash2 } from 'lucide-react';
import axios from 'axios';

interface Resume {
    _id: string;
    name: string;
    target_role: string;
    file_path: string;
    keywords: string[];
}

export default function ResumesPage() {
    const [resumes, setResumes] = useState<Resume[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchResumes();
    }, []);

    const fetchResumes = async () => {
        try {
            const response = await axios.get('/api/resumes');
            setResumes(response.data);
        } catch (error) {
            console.error('Error fetching resumes:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const name = prompt('Resume name (e.g., "Software Developer Resume"):');
        const targetRole = prompt('Target role (e.g., "Software Developer"):');
        const keywords = prompt('Keywords (comma-separated, e.g., "React, Node.js, Python"):');

        if (!name || !targetRole) {
            alert('Name and target role are required!');
            return;
        }

        const formData = new FormData();
        formData.append('file', file);

        try {
            await axios.post(`/api/resumes/upload?name=${encodeURIComponent(name)}&target_role=${encodeURIComponent(targetRole)}&keywords=${encodeURIComponent(keywords || '')}`, formData);
            fetchResumes();
            alert('Resume uploaded successfully!');
        } catch (error) {
            console.error('Error uploading resume:', error);
            alert('Error uploading resume. Please try again.');
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this resume?')) return;

        try {
            await axios.delete(`/api/resumes/${id}`);
            fetchResumes();
        } catch (error) {
            console.error('Error deleting resume:', error);
        }
    };

    return (
        <div className="p-8">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Resumes</h1>
                    <p className="text-gray-600 mt-2">Manage your resume versions for different roles</p>
                </div>
                <label className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors shadow-md cursor-pointer">
                    <Upload className="w-5 h-5" />
                    <span>Upload Resume</span>
                    <input
                        type="file"
                        accept=".pdf"
                        onChange={handleFileUpload}
                        className="hidden"
                    />
                </label>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="bg-white rounded-lg shadow-md p-6 animate-pulse">
                            <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
                            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {resumes.map((resume) => (
                        <div key={resume._id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center space-x-3">
                                    <div className="bg-blue-100 p-3 rounded-lg">
                                        <FileText className="w-6 h-6 text-blue-600" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-gray-900">{resume.name}</h3>
                                        <p className="text-sm text-gray-600">{resume.target_role}</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleDelete(resume._id)}
                                    className="text-red-600 hover:text-red-800"
                                >
                                    <Trash2 className="w-5 h-5" />
                                </button>
                            </div>

                            {resume.keywords.length > 0 && (
                                <div className="mt-4">
                                    <div className="flex items-center space-x-2 mb-2">
                                        <Tag className="w-4 h-4 text-gray-500" />
                                        <span className="text-sm font-medium text-gray-700">Keywords</span>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {resume.keywords.map((keyword, idx) => (
                                            <span
                                                key={idx}
                                                className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full"
                                            >
                                                {keyword}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                    {resumes.length === 0 && (
                        <div className="col-span-full text-center py-12">
                            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                            <p className="text-gray-600">No resumes uploaded yet. Upload your first resume to get started!</p>
                        </div>
                    )}
                </div>
            )}

            <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
                <h3 className="font-bold text-blue-900 mb-2">💡 Pro Tip</h3>
                <p className="text-blue-800 text-sm">
                    Upload multiple versions of your resume tailored for different roles (e.g., Frontend Developer, Full Stack, Data Analyst).
                    The system will suggest the best resume based on job requirements!
                </p>
            </div>
        </div>
    );
}
