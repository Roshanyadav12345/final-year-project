import { Link } from 'react-router-dom';
import { PackageOpen } from 'lucide-react';

export default function EmptyState({ 
  icon: Icon = PackageOpen, 
  title = "Nothing here yet", 
  message = "Looks like there is no data to display right now.",
  actionText,
  actionLink,
  onAction
}) {
  return (
    <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800 shadow-sm transition-colors duration-300">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-500 mb-6">
        <Icon className="w-8 h-8" />
      </div>
      <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{title}</h3>
      <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-8">{message}</p>
      
      {actionText && actionLink && (
        <Link 
          to={actionLink} 
          className="inline-flex items-center px-6 py-3 border border-transparent rounded-full shadow-md text-sm font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 transition-all hover-lift"
        >
          {actionText}
        </Link>
      )}

      {actionText && onAction && !actionLink && (
        <button 
          onClick={onAction}
          className="inline-flex items-center px-6 py-3 border border-transparent rounded-full shadow-md text-sm font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 transition-all hover-lift"
        >
          {actionText}
        </button>
      )}
    </div>
  );
}
