'use client';

// Task list component - Client Component

import { useState, useEffect } from 'react';
import { api, getUserId } from '@/lib/api';
import type { Task } from '@/lib/types';
import TaskItem from './TaskItem';
import { LoadingSpinner } from './ui/LoadingSpinner';
import { ErrorMessage } from './ui/ErrorMessage';
import EmptyState from './EmptyState';

export default function TaskList() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const loadTasks = async () => {
    const userId = getUserId();
    if (!userId) {
      setError('User not authenticated');
      setIsLoading(false);
      return;
    }

    try {
      const fetchedTasks = await api.listTasks(userId);
      console.log('Fetched tasks:', fetchedTasks, 'Type:', typeof fetchedTasks, 'Is array:', Array.isArray(fetchedTasks));

      // Ensure we have an array
      if (!Array.isArray(fetchedTasks)) {
        console.error('Expected array but got:', fetchedTasks);
        setError('Invalid response format from server');
        setIsLoading(false);
        return;
      }

      setTasks(fetchedTasks);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tasks');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const handleTaskUpdate = (updatedTask: Task) => {
    setTasks(tasks.map((task) => (task.id === updatedTask.id ? updatedTask : task)));
  };

  const handleTaskDelete = (taskId: number) => {
    setTasks(tasks.filter((task) => task.id !== taskId));
  };

  if (isLoading) {
    return (
      <div className="py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return <ErrorMessage message={error} />;
  }

  if (tasks.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="space-y-3">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onUpdate={handleTaskUpdate}
          onDelete={handleTaskDelete}
        />
      ))}
    </div>
  );
}
