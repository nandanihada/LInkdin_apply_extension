'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    Briefcase,
    Users,
    FileText,
    MessageSquare,
    ClipboardList,
    Zap
} from 'lucide-react';

const navigation = [
    { name: 'Dashboard', href: '/', icon: LayoutDashboard },
    { name: 'Automation', href: '/automation', icon: Zap },
    { name: 'Jobs', href: '/jobs', icon: Briefcase },
    { name: 'Connections', href: '/connections', icon: Users },
    { name: 'Resumes', href: '/resumes', icon: FileText },
    { name: 'Templates', href: '/templates', icon: MessageSquare },
    { name: 'Tracker', href: '/tracker', icon: ClipboardList },
];

export default function Sidebar() {
    const pathname = usePathname();

    return (
        <div className="w-64 bg-gray-900 text-white flex flex-col">
            <div className="p-6">
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                    JobRef AI
                </h1>
                <p className="text-gray-400 text-sm mt-1">Referral Automation</p>
            </div>

            <nav className="flex-1 px-4 space-y-2">
                {navigation.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.name}
                            href={item.href}
                            className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${isActive
                                ? 'bg-blue-600 text-white shadow-lg'
                                : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                                }`}
                        >
                            <item.icon className="w-5 h-5" />
                            <span className="font-medium">{item.name}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-gray-800">
                <div className="bg-gray-800 rounded-lg p-4">
                    <p className="text-sm text-gray-400">
                        <span className="font-semibold text-white">Pro Tip:</span> Export your LinkedIn connections to get started!
                    </p>
                </div>
            </div>
        </div>
    );
}
