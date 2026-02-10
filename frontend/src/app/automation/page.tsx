'use client';

import { useState } from 'react';
import { Play, Square, Zap, Settings, CheckCircle } from 'lucide-react';
import axios from 'axios';

export default function AutomationPage() {
    const [isRunning, setIsRunning] = useState(false);
    const [config, setConfig] = useState({
        linkedin_email: '',
        linkedin_password: '',
        your_name: '',
        experience: '10 months as Junior Software Developer',
        target_roles: ['Software Developer', 'Frontend Developer', 'Full Stack Developer'],
        location: 'India',
        auto_apply: false,
        gemini_api_key: ''
    });
    const [loading, setLoading] = useState(false);

    const handleStart = async () => {
        if (!config.linkedin_email || !config.linkedin_password) {
            alert('Please enter your LinkedIn credentials');
            return;
        }

        setLoading(true);
        try {
            const response = await axios.post('/api/automation/start', config);
            alert(response.data.message);
            setIsRunning(true);
        } catch (error: any) {
            alert('Error starting automation: ' + (error.response?.data?.detail || error.message));
        } finally {
            setLoading(false);
        }
    };

    const handleStop = async () => {
        setLoading(true);
        try {
            const response = await axios.post('/api/automation/stop');
            alert(response.data.message);
            setIsRunning(false);
        } catch (error: any) {
            alert('Error stopping automation: ' + (error.response?.data?.detail || error.message));
        } finally {
            setLoading(false);
        }
    };

    const handleRunOnce = async () => {
        if (!config.linkedin_email || !config.linkedin_password) {
            alert('Please enter your LinkedIn credentials');
            return;
        }

        setLoading(true);
        try {
            const response = await axios.post('/api/automation/run-once', config);
            alert(response.data.message);
        } catch (error: any) {
            alert('Error running automation: ' + (error.response?.data?.detail || error.message));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 flex items-center space-x-3">
                    <Zap className="w-8 h-8 text-yellow-500" />
                    <span>Full Automation</span>
                </h1>
                <p className="text-gray-600 mt-2">
                    Set it and forget it! The system will automatically find jobs, get referrals, and apply for you.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Configuration Panel */}
                <div className="lg:col-span-2 bg-white rounded-lg shadow-md p-6">
                    <div className="flex items-center space-x-2 mb-6">
                        <Settings className="w-5 h-5 text-gray-700" />
                        <h2 className="text-xl font-bold text-gray-900">Automation Settings</h2>
                    </div>

                    <div className="space-y-4">
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                            <p className="text-sm text-yellow-800">
                                <strong>⚠️ Important:</strong> Your LinkedIn credentials are used only for automation and are NOT stored permanently.
                                Use at your own risk. LinkedIn may restrict accounts that use automation tools.
                            </p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">LinkedIn Email *</label>
                            <input
                                type="email"
                                value={config.linkedin_email}
                                onChange={(e) => setConfig({ ...config, linkedin_email: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="your.email@example.com"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">LinkedIn Password *</label>
                            <input
                                type="password"
                                value={config.linkedin_password}
                                onChange={(e) => setConfig({ ...config, linkedin_password: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="••••••••"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Your Name *</label>
                            <input
                                type="text"
                                value={config.your_name}
                                onChange={(e) => setConfig({ ...config, your_name: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="John Doe"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Your Experience</label>
                            <input
                                type="text"
                                value={config.experience}
                                onChange={(e) => setConfig({ ...config, experience: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="10 months as Junior Software Developer"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Target Roles (comma-separated)</label>
                            <input
                                type="text"
                                value={config.target_roles.join(', ')}
                                onChange={(e) => setConfig({ ...config, target_roles: e.target.value.split(',').map(r => r.trim()) })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="Software Developer, Frontend Developer"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                            <input
                                type="text"
                                value={config.location}
                                onChange={(e) => setConfig({ ...config, location: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="India"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Gemini API Key (Optional - for AI matching)</label>
                            <input
                                type="password"
                                value={config.gemini_api_key}
                                onChange={(e) => setConfig({ ...config, gemini_api_key: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="Get free API key from ai.google.dev"
                            />
                            <p className="text-xs text-gray-500 mt-1">
                                Get your free API key from <a href="https://ai.google.dev" target="_blank" className="text-blue-600 hover:underline">ai.google.dev</a>
                            </p>
                        </div>

                        <div className="flex items-center space-x-2">
                            <input
                                type="checkbox"
                                id="auto_apply"
                                checked={config.auto_apply}
                                onChange={(e) => setConfig({ ...config, auto_apply: e.target.checked })}
                                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            />
                            <label htmlFor="auto_apply" className="text-sm font-medium text-gray-700">
                                Auto-apply to jobs (Easy Apply only)
                            </label>
                        </div>
                    </div>

                    <div className="mt-8 pt-6 border-t border-gray-200">
                        <div className="flex space-x-4">
                            {!isRunning ? (
                                <>
                                    <button
                                        onClick={handleStart}
                                        disabled={loading}
                                        className="flex-1 flex items-center justify-center space-x-2 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                                    >
                                        <Play className="w-5 h-5" />
                                        <span>{loading ? 'Starting...' : 'Start Automation'}</span>
                                    </button>
                                    <button
                                        onClick={handleRunOnce}
                                        disabled={loading}
                                        className="flex-1 flex items-center justify-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                                    >
                                        <Zap className="w-5 h-5" />
                                        <span>{loading ? 'Running...' : 'Run Once (Test)'}</span>
                                    </button>
                                </>
                            ) : (
                                <button
                                    onClick={handleStop}
                                    disabled={loading}
                                    className="flex-1 flex items-center justify-center space-x-2 bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                                >
                                    <Square className="w-5 h-5" />
                                    <span>{loading ? 'Stopping...' : 'Stop Automation'}</span>
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Info Panel */}
                <div className="space-y-6">
                    <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg shadow-md p-6 text-white">
                        <h3 className="font-bold text-lg mb-4">🤖 What Automation Does</h3>
                        <ul className="space-y-3 text-sm">
                            <li className="flex items-start space-x-2">
                                <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                                <span>Searches for latest jobs (last 24 hours)</span>
                            </li>
                            <li className="flex items-start space-x-2">
                                <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                                <span>Uses AI to match jobs with your resumes</span>
                            </li>
                            <li className="flex items-start space-x-2">
                                <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                                <span>Finds referrers from your connections</span>
                            </li>
                            <li className="flex items-start space-x-2">
                                <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                                <span>Sends personalized referral requests</span>
                            </li>
                            <li className="flex items-start space-x-2">
                                <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                                <span>Sends connection requests to new people</span>
                            </li>
                            <li className="flex items-start space-x-2">
                                <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                                <span>Optionally applies to jobs automatically</span>
                            </li>
                            <li className="flex items-start space-x-2">
                                <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                                <span>Runs every 6 hours automatically</span>
                            </li>
                        </ul>
                    </div>

                    <div className="bg-white rounded-lg shadow-md p-6">
                        <h3 className="font-bold text-gray-900 mb-4">📋 Prerequisites</h3>
                        <ul className="space-y-2 text-sm text-gray-700">
                            <li>✅ Upload your resumes first</li>
                            <li>✅ Import LinkedIn connections (optional)</li>
                            <li>✅ Valid LinkedIn account</li>
                            <li>✅ Gemini API key (optional, for better matching)</li>
                        </ul>
                    </div>

                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                        <h3 className="font-bold text-orange-900 mb-2">⚠️ Disclaimer</h3>
                        <p className="text-xs text-orange-800">
                            Automation tools may violate LinkedIn's Terms of Service. Use responsibly and at your own risk.
                            We recommend using "Run Once" for testing before enabling full automation.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
