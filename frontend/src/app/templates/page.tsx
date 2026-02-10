'use client';

import { useEffect, useState } from 'react';
import { MessageSquare, Copy, Check } from 'lucide-react';
import axios from 'axios';

interface Template {
    id: string;
    name: string;
    type: string;
    tone: string;
    template: string;
}

export default function TemplatesPage() {
    const [templates, setTemplates] = useState<Template[]>([]);
    const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
    const [variables, setVariables] = useState<Record<string, string>>({});
    const [generatedMessage, setGeneratedMessage] = useState('');
    const [copied, setCopied] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchTemplates();
    }, []);

    const fetchTemplates = async () => {
        try {
            const response = await axios.get('/api/templates');
            setTemplates(response.data);
        } catch (error) {
            console.error('Error fetching templates:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleTemplateSelect = async (template: Template) => {
        setSelectedTemplate(template);
        setGeneratedMessage('');
        setCopied(false);

        // Get required variables
        try {
            const response = await axios.get(`/api/templates/${template.id}/variables`);
            const vars: Record<string, string> = {};
            response.data.required_variables.forEach((v: string) => {
                vars[v] = '';
            });
            setVariables(vars);
        } catch (error) {
            console.error('Error fetching template variables:', error);
        }
    };

    const handleGenerate = async () => {
        if (!selectedTemplate) return;

        try {
            const response = await axios.post('/api/templates/generate', {
                template_id: selectedTemplate.id,
                variables
            });

            if (response.data.error) {
                alert(response.data.error);
            } else {
                setGeneratedMessage(response.data.message);
            }
        } catch (error) {
            console.error('Error generating message:', error);
        }
    };

    const handleCopy = () => {
        navigator.clipboard.writeText(generatedMessage);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="p-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Message Templates</h1>
                <p className="text-gray-600 mt-2">Generate personalized referral request messages</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1">
                    <h2 className="text-lg font-bold text-gray-900 mb-4">Templates</h2>
                    <div className="space-y-3">
                        {loading ? (
                            [1, 2, 3, 4].map((i) => (
                                <div key={i} className="bg-white rounded-lg shadow-md p-4 animate-pulse">
                                    <div className="h-5 bg-gray-200 rounded w-3/4 mb-2"></div>
                                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                                </div>
                            ))
                        ) : (
                            templates.map((template) => (
                                <button
                                    key={template.id}
                                    onClick={() => handleTemplateSelect(template)}
                                    className={`w-full text-left p-4 rounded-lg transition-all ${selectedTemplate?.id === template.id
                                            ? 'bg-blue-600 text-white shadow-lg'
                                            : 'bg-white text-gray-900 hover:bg-gray-50 shadow-md'
                                        }`}
                                >
                                    <div className="flex items-start space-x-3">
                                        <MessageSquare className="w-5 h-5 mt-0.5" />
                                        <div>
                                            <h3 className="font-semibold">{template.name}</h3>
                                            <p className={`text-sm ${selectedTemplate?.id === template.id ? 'text-blue-100' : 'text-gray-600'}`}>
                                                {template.tone} tone
                                            </p>
                                        </div>
                                    </div>
                                </button>
                            ))
                        )}
                    </div>
                </div>

                <div className="lg:col-span-2">
                    {selectedTemplate ? (
                        <div className="bg-white rounded-lg shadow-md p-6">
                            <h2 className="text-xl font-bold text-gray-900 mb-4">{selectedTemplate.name}</h2>

                            <div className="mb-6">
                                <h3 className="font-semibold text-gray-900 mb-3">Fill in the details:</h3>
                                <div className="space-y-4">
                                    {Object.keys(variables).map((varName) => (
                                        <div key={varName}>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                {varName.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                            </label>
                                            <input
                                                type="text"
                                                value={variables[varName]}
                                                onChange={(e) => setVariables({ ...variables, [varName]: e.target.value })}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                placeholder={`Enter ${varName.replace(/_/g, ' ')}`}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <button
                                onClick={handleGenerate}
                                className="w-full bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors mb-6"
                            >
                                Generate Message
                            </button>

                            {generatedMessage && (
                                <div className="border border-gray-300 rounded-lg p-4 bg-gray-50">
                                    <div className="flex justify-between items-center mb-3">
                                        <h3 className="font-semibold text-gray-900">Generated Message</h3>
                                        <button
                                            onClick={handleCopy}
                                            className="flex items-center space-x-2 text-blue-600 hover:text-blue-800"
                                        >
                                            {copied ? (
                                                <>
                                                    <Check className="w-5 h-5" />
                                                    <span className="text-sm">Copied!</span>
                                                </>
                                            ) : (
                                                <>
                                                    <Copy className="w-5 h-5" />
                                                    <span className="text-sm">Copy</span>
                                                </>
                                            )}
                                        </button>
                                    </div>
                                    <pre className="whitespace-pre-wrap text-sm text-gray-800 font-sans">
                                        {generatedMessage}
                                    </pre>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="bg-white rounded-lg shadow-md p-12 text-center">
                            <MessageSquare className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                            <p className="text-gray-600">Select a template to get started</p>
                        </div>
                    )}
                </div>
            </div>

            <div className="mt-8 bg-purple-50 border border-purple-200 rounded-lg p-6">
                <h3 className="font-bold text-purple-900 mb-2">📝 How to Use</h3>
                <ol className="text-purple-800 text-sm space-y-1 list-decimal list-inside">
                    <li>Select a template based on your situation (cold outreach, warm referral, etc.)</li>
                    <li>Fill in the required details like name, company, job title</li>
                    <li>Click "Generate Message" to create a personalized message</li>
                    <li>Copy the message and paste it in LinkedIn</li>
                </ol>
            </div>
        </div>
    );
}
