import { AlertTriangle, CheckCircle, Info, XCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ConfirmModal({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  type = 'danger', // 'danger', 'warning', 'info', 'success'
  isLoading = false
}) {
  if (!isOpen) return null;

  const typeConfig = {
    danger: {
      icon: <XCircle className="w-10 h-10 text-red-500" />,
      bg: 'bg-red-100',
      btnClass: 'bg-red-600 hover:bg-red-700 text-white shadow-red-500/30'
    },
    warning: {
      icon: <AlertTriangle className="w-10 h-10 text-orange-500" />,
      bg: 'bg-orange-100',
      btnClass: 'bg-orange-600 hover:bg-orange-700 text-white shadow-orange-500/30'
    },
    success: {
      icon: <CheckCircle className="w-10 h-10 text-emerald-500" />,
      bg: 'bg-emerald-100',
      btnClass: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-500/30'
    },
    info: {
      icon: <Info className="w-10 h-10 text-blue-500" />,
      bg: 'bg-blue-100',
      btnClass: 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/30'
    }
  };

  const config = typeConfig[type];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={!isLoading ? onCancel : undefined}
          className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        ></motion.div>

        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', duration: 0.5, bounce: 0.3 }}
          className="relative bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
        >
          <div className="p-8 text-center">
            <div className={`mx-auto flex items-center justify-center w-20 h-20 rounded-full ${config.bg} mb-6`}>
              {config.icon}
            </div>
            
            <h3 className="text-2xl font-bold text-slate-900 mb-3">{title}</h3>
            
            <p className="text-slate-500 font-medium leading-relaxed mb-8">
              {message}
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={onCancel}
                disabled={isLoading}
                className="flex-1 py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-colors disabled:opacity-50"
              >
                {cancelText}
              </button>
              <button
                onClick={onConfirm}
                disabled={isLoading}
                className={`flex-1 py-3 px-4 font-bold rounded-xl transition-all shadow-lg hover:-translate-y-0.5 flex items-center justify-center disabled:opacity-50 disabled:transform-none ${config.btnClass}`}
              >
                {isLoading ? (
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                ) : (
                  confirmText
                )}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
