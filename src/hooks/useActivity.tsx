import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Activity } from '@/types';
import { useAuth } from './useAuth';

interface ActivityContextType {
  activities: Activity[];
  addActivity: (activity: Omit<Activity, 'id' | 'timestamp'>) => void;
  clearActivities: () => void;
}

const ActivityContext = createContext<ActivityContextType | null>(null);

export function ActivityProvider({ children }: { children: ReactNode }) {
  const [activities, setActivities] = useState<Activity[]>([]);
  const { user } = useAuth();

  const getStorageKey = () => user ? `activities_${user.id}` : 'activities';

  useEffect(() => {
    if (user) {
      const stored = localStorage.getItem(getStorageKey());
      if (stored) {
        setActivities(JSON.parse(stored));
      } else {
        setActivities([]);
      }
    }
  }, [user]);

  const saveActivities = (newActivities: Activity[]) => {
    setActivities(newActivities);
    if (user) {
      localStorage.setItem(getStorageKey(), JSON.stringify(newActivities));
    }
  };

  const addActivity = (activity: Omit<Activity, 'id' | 'timestamp'>) => {
    const newActivity: Activity = {
      ...activity,
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
    };
    const newActivities = [newActivity, ...activities].slice(0, 100); // Keep last 100 activities
    saveActivities(newActivities);
  };

  const clearActivities = () => {
    saveActivities([]);
  };

  return (
    <ActivityContext.Provider value={{ activities, addActivity, clearActivities }}>
      {children}
    </ActivityContext.Provider>
  );
}

export function useActivity() {
  const context = useContext(ActivityContext);
  if (!context) {
    throw new Error('useActivity must be used within an ActivityProvider');
  }
  return context;
}
