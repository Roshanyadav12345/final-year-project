import { useState, useEffect } from 'react';
import * as ReactJoyrideModule from 'react-joyride';
import { useAuthStore } from '../store/authStore';

export default function GuidedTour() {
  const { user } = useAuthStore();
  const [run, setRun] = useState(false);

  useEffect(() => {
    // Only run if user is logged in and hasn't seen the tour yet
    if (user && !localStorage.getItem('hasSeenTour')) {
      // Small delay to ensure UI is rendered
      const timer = setTimeout(() => {
        setRun(true);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [user]);

  const steps = [
    {
      target: 'body',
      content: 'Welcome to MeroGhar! Let us give you a quick tour of your new dashboard.',
      placement: 'center',
    },
    {
      target: 'aside',
      content: 'This is your Sidebar. You can navigate between your dashboard, bookings, complaints, and more from here.',
      placement: 'right',
    },
    {
      target: 'nav',
      content: 'Up here is the top navigation. You can toggle Dark Mode, check messages, and view notifications.',
      placement: 'bottom',
    }
  ];

  // Handle module export differences between Vite dev (CJS) and build (ESM)
  const JoyrideComponent = ReactJoyrideModule.default || ReactJoyrideModule.Joyride || ReactJoyrideModule;
  const STATUS = ReactJoyrideModule.STATUS || {};

  const handleJoyrideCallback = (data) => {
    const { status } = data;
    // Hardcode strings as fallback in case STATUS object is missing during Vite dev
    const finishedStatus = STATUS.FINISHED || 'finished';
    const skippedStatus = STATUS.SKIPPED || 'skipped';
    
    if ([finishedStatus, skippedStatus].includes(status)) {
      localStorage.setItem('hasSeenTour', 'true');
      setRun(false);
    }
  };

  return (
    <JoyrideComponent
      steps={steps}
      run={run}
      continuous
      showProgress
      showSkipButton
      callback={handleJoyrideCallback}
      styles={{
        options: {
          primaryColor: '#2563eb', // blue-600
          zIndex: 10000,
        },
      }}
    />
  );
}
