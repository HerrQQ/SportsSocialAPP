import { useNavigate, useLocation } from 'react-router-dom';
import { Home, PlusCircle, MessageCircle, User } from 'lucide-react';

const navItems = [
    { path: '/', icon: Home, label: '首页' },
    { path: '/create', icon: PlusCircle, label: '发帖' },
    { path: '/matches', icon: MessageCircle, label: '匹配' },
    { path: '/profile', icon: User, label: '我的' },
];

export default function BottomNav() {
    const navigate = useNavigate();
    const location = useLocation();

    return (
        <nav className="bottom-nav">
            <div className="flex items-center justify-around h-14">
                {navItems.map((item) => {
                    const isActive = location.pathname === item.path;
                    const Icon = item.icon;
                    return (
                        <button
                            key={item.path}
                            onClick={() => navigate(item.path)}
                            className={`flex flex-col items-center justify-center flex-1 h-full transition-colors
                ${isActive ? 'text-green-600' : 'text-gray-400'}`}
                        >
                            <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                            <span className="text-xs mt-0.5 font-medium">{item.label}</span>
                        </button>
                    );
                })}
            </div>
        </nav>
    );
}
