export interface Task {
  id: string;
  title: string;
  description: string;
  subject: string;
  createdAt: string;
  deadline: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
}

export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  color: string;
}

export interface Activity {
  id: string;
  type: 'task_added' | 'task_edited' | 'task_deleted' | 'task_completed' | 'note_added' | 'note_edited' | 'note_deleted' | 'profile_updated';
  description: string;
  timestamp: string;
  metadata?: Record<string, string>;
}

export interface User {
  id: string;
  username: string;
  email: string;
  avatar?: string;
  createdAt: string;
}
