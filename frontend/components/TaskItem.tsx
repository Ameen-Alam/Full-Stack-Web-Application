'use client';

// Task item component - Client Component

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, getUserId } from '@/lib/api';
import type { Task } from '@/lib/types';
import { Button } from './ui/Button';
import DeleteConfirmModal from './DeleteConfirmModal';

interface TaskItemProps {
  task: Task;
  onUpdate: (task: Task) => void;
  onDelete: (taskId: number) => void;
}

export default function TaskItem({ task, onUpdate, onDelete }: TaskItemProps) {
  const router = useRouter();
  const [isToggling, setIsToggling] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const handleToggleComplete = async () => {
    const userId = getUserId();
    if (!userId) return;

    setIsToggling(true);
    try {
      const updatedTask = await api.patchTask(userId, task.id, {
        completed: !task.completed,
      });
      onUpdate(updatedTask);
    } catch (err) {
      console.error('Failed to toggle task:', err);
    } finally {
      setIsToggling(false);
    }
  };

  const handleEdit = () => {
    router.push(`/tasks/${task.id}`);
  };

  const handleDeleteConfirm = async () => {
    const userId = getUserId();
    if (!userId) return;

    try {
      await api.deleteTask(userId, task.id);
      onDelete(task.id);
      setShowDeleteModal(false);
    } catch (err) {
      console.error('Failed to delete task:', err);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <>
      <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex items-start gap-3">
          {/* Completion checkbox */}
          <button
            onClick={handleToggleComplete}
            disabled={isToggling}
            className="mt-1 flex-shrink-0"
            aria-label={task.completed ? 'Mark as incomplete' : 'Mark as complete'}
          >
            <div
              className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                task.completed
                  ? 'bg-blue-600 border-blue-600'
                  : 'border-gray-300 hover:border-blue-400'
              }`}
            >
              {task.completed && (
                <svg
                  className="w-3 h-3 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              )}
            </div>
          </button>

          {/* Task content */}
          <div className="flex-1 min-w-0">
            <h3
              className={`text-lg font-medium ${
                task.completed ? 'line-through text-gray-500' : 'text-gray-900'
              }`}
            >
              {task.title}
            </h3>
            {task.description && (
              <p
                className={`mt-1 text-sm ${
                  task.completed ? 'text-gray-400' : 'text-gray-600'
                }`}
              >
                {task.description}
              </p>
            )}
            <p className="mt-2 text-xs text-gray-400">
              Created {formatDate(task.created_at)}
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex gap-2 flex-shrink-0">
            <Button
              variant="secondary"
              onClick={handleEdit}
              className="text-sm px-3 py-1"
            >
              Edit
            </Button>
            <Button
              variant="danger"
              onClick={() => setShowDeleteModal(true)}
              className="text-sm px-3 py-1"
            >
              Delete
            </Button>
          </div>
        </div>
      </div>

      {/* Delete confirmation modal */}
      <DeleteConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteConfirm}
        taskTitle={task.title}
      />
    </>
  );
}
