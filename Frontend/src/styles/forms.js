// One place for form styling so inputs are the same height, radius and focus
// treatment everywhere instead of drifting per page.
export const fieldClass =
  'appearance-none block w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm placeholder-gray-400 ' +
  'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-all';

export const labelClass = 'block text-sm font-medium text-gray-700 mb-1';

export const primaryButton =
  'inline-flex justify-center items-center px-5 py-3 rounded-xl text-sm font-bold text-white bg-blue-600 shadow-md ' +
  'hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all ' +
  'disabled:bg-gray-400 disabled:cursor-not-allowed';

export const secondaryButton =
  'inline-flex justify-center items-center px-5 py-3 rounded-xl text-sm font-bold text-gray-700 bg-white border border-gray-300 ' +
  'hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all ' +
  'disabled:opacity-50 disabled:cursor-not-allowed';
