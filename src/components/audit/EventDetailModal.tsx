'use client';

import type { AuditEvent } from '@/types';
import { Modal } from '@/components/ai/Modal';
import { StateComparison } from './StateComparison';

interface EventDetailModalProps {
  event: AuditEvent | null;
  onClose: () => void;
}

export function EventDetailModal({ event, onClose }: EventDetailModalProps) {
  if (!event) return null;

  const resultColor =
    event.result === 'success' ? 'text-green-600' :
    event.result === 'failure' ? 'text-red-600' : 'text-yellow-600';

  return (
    <Modal
      open={Boolean(event)}
      onClose={onClose}
      title="Event Details"
      size="2xl"
      panelClassName="rounded-lg shadow-xl max-h-[85vh]"
      bodyClassName="px-6 py-4 space-y-4"
    >
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <span className="text-gray-500 dark:text-gray-400">Timestamp</span>
          <p className="text-gray-900 dark:text-gray-100 font-medium">
            {new Date(event.timestamp).toLocaleString()}
          </p>
        </div>
        <div>
          <span className="text-gray-500 dark:text-gray-400">Result</span>
          <p className={`font-medium ${resultColor}`}>{event.result}</p>
        </div>
        <div>
          <span className="text-gray-500 dark:text-gray-400">Event Type</span>
          <p className="text-gray-900 dark:text-gray-100 font-medium">{event.eventType}</p>
        </div>
        <div>
          <span className="text-gray-500 dark:text-gray-400">Actor</span>
          <p className="text-gray-900 dark:text-gray-100 font-medium truncate">{event.actor ?? '—'}</p>
        </div>
      </div>

      <div>
        <span className="text-gray-500 dark:text-gray-400 text-sm">Action</span>
        <p className="text-gray-900 dark:text-gray-100">{event.action}</p>
      </div>

      {(event.before || event.after) && (
        <div>
          <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">State Change</h4>
          <StateComparison before={event.before} after={event.after} />
        </div>
      )}

      {event.metadata && (
        <div>
          <span className="text-gray-500 dark:text-gray-400 text-sm">Metadata</span>
          <pre className="mt-1 text-xs bg-gray-50 dark:bg-gray-900/50 rounded p-3 overflow-x-auto text-gray-700 dark:text-gray-300">
            {JSON.stringify(event.metadata, null, 2)}
          </pre>
        </div>
      )}

      <div>
        <span className="text-gray-500 dark:text-gray-400 text-sm">Event ID</span>
        <p className="text-gray-500 dark:text-gray-400 text-xs font-mono">{event.id}</p>
      </div>
    </Modal>
  );
}