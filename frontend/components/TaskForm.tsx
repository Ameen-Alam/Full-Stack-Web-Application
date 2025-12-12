'use client';

// Task form component for creating and editing tasks - Client Component

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api, getUserId } from '@/lib/api';
import type { Task, TaskCreateRequest, TaskUpdateRequest } from '@/lib/types';
import { Input } from './ui/Input';
import { Button } from './ui/Button';
import { ErrorMessage } from './ui/ErrorMessage';

interface TaskFormProps {
  task?: Task; // If provided, form is in edit mode
  onSuccess?: () => void;
}

export default function TaskForm({ task, onSuccess }: TaskFormProps) {
  const router = useRouter();
  const isEditMode = !!task;

  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [generalError, setGeneralError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description || '');
    }
  }, [task]);

  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    if (!title.trim()) {
      newErrors.title = 'Title is required';
    } else if (title.length > 200) {
      newErrors.title = 'Title must be 200 characters or less';
    }

    if (description.length > 1000) {
      newErrors.description = 'Description must be 1000 characters or less';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError('');

    if (!validateForm()) {
      return;
    }

    const userId = getUserId();
    if (!userId) {
      setGeneralError('User not authenticated');
      return;
    }

    setIsLoading(true);

    try {
      if (isEditMode && task) {
        // Update existing task
        const updateData: TaskUpdateRequest = {
          title: title.trim(),
          description: description.trim() || null,
          completed: task.completed,
        };
        await api.updateTask(userId, task.id, updateData);
      } else {
        // Create new task
        const createData: TaskCreateRequest = {
          title: title.trim(),
          description: description.trim() || undefined,
        };
        await api.createTask(userId, createData);
      }

      if (onSuccess) {
        onSuccess();
      } else {
        router.push('/');
      }
    } catch (err) {
      setGeneralError(
        err instanceof Error ? err.message : 'Failed to save task'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    router.push('/');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {generalError && (
        <ErrorMessage message={generalError} onDismiss={() => setGeneralError('')} />
      )}

      <Input
        label="Title"
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        error={errors.title}
        placeholder="Enter task title"
        maxLength={200}
        disabled={isLoading}
        helperText={`${title.length}/200 characters`}
      />

      <div>
        <label
          htmlFor="description"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Description (optional)
        </label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Enter task description"
          maxLength={1000}
          disabled={isLoading}
          rows={4}
          className={`
            w-full px-3 py-2 border rounded-md shadow-sm
            focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
            disabled:bg-gray-100 disabled:cursor-not-allowed
            ${errors.description ? 'border-red-500' : 'border-gray-300'}
          `}
        />
        {errors.description && (
          <p className="mt-1 text-sm text-red-600" role="alert">
            {errors.description}
          </p>
        )}
        <p className="mt-1 text-sm text-gray-500">
          {description.length}/1000 characters
        </p>
      </div>

      <div className="flex gap-3 justify-end">
        <Button
          type="button"
          variant="secondary"
          onClick={handleCancel}
          disabled={isLoading}
        >
          Cancel
        </Button>
        <Button type="submit" isLoading={isLoading}>
          {isEditMode ? 'Save Changes' : 'Create Task'}
        </Button>
      </div>
    </form>
  );
}
