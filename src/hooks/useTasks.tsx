import { useState, useEffect } from 'react';
import { Task } from '@/types';
import { useActivity } from './useActivity';
import { useAuth } from './useAuth';

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const { addActivity } = useActivity();
  const { user } = useAuth();

  const getStorageKey = () => user ? `tasks_${user.id}` : 'tasks';

  useEffect(() => {
    if (user) {
      const stored = localStorage.getItem(getStorageKey());
      if (stored) {
        setTasks(JSON.parse(stored));
      } else {
        setTasks([]);
      }
    }
  }, [user]);

  const saveTasks = (newTasks: Task[]) => {
    setTasks(newTasks);
    localStorage.setItem(getStorageKey(), JSON.stringify(newTasks));
  };

  const addTask = (task: Omit<Task, 'id' | 'createdAt' | 'completed'>) => {
    const newTask: Task = {
      ...task,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      completed: false,
    };
    saveTasks([...tasks, newTask]);
    addActivity({
      type: 'task_added',
      description: `Added task "${task.title}"`,
      metadata: { taskId: newTask.id, title: task.title },
    });
    return newTask;
  };

  const updateTask = (id: string, updates: Partial<Task>) => {
    const task = tasks.find(t => t.id === id);
    const newTasks = tasks.map(t => t.id === id ? { ...t, ...updates } : t);
    saveTasks(newTasks);
    
    if (updates.completed !== undefined && task) {
      addActivity({
        type: 'task_completed',
        description: `${updates.completed ? 'Completed' : 'Uncompleted'} task "${task.title}"`,
        metadata: { taskId: id, title: task.title },
      });
    } else if (task) {
      addActivity({
        type: 'task_edited',
        description: `Edited task "${task.title}"`,
        metadata: { taskId: id, title: task.title },
      });
    }
  };

  const deleteTask = (id: string) => {
    const task = tasks.find(t => t.id === id);
    saveTasks(tasks.filter(t => t.id !== id));
    if (task) {
      addActivity({
        type: 'task_deleted',
        description: `Deleted task "${task.title}"`,
        metadata: { taskId: id, title: task.title },
      });
    }
  };

  const getTaskStats = () => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;
    const overdue = tasks.filter(t => !t.completed && new Date(t.deadline) < new Date()).length;
    return { total, completed, pending, overdue };
  };

  return { tasks, addTask, updateTask, deleteTask, getTaskStats };
}
