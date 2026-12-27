'use client';

import React from 'react';
import { Modal } from '@/components/ai/Modal';
import { useSubscriptionStore } from '@/store/subscriptionStore';
import { FilterBuilder } from './FilterBuilder';
import { DeliveryPreferences } from './DeliveryPreferences';

export const EditSubscriptionModal: React.FC = () => {
  const {
    isEditModalOpen,
    closeEditModal,
    selectedSubscriptionId,
    getSubscription,
    updateFilters,
    updateDeliveryPreferences,
    eventTypes,
  } = useSubscriptionStore();

  const subscription =
    isEditModalOpen && selectedSubscriptionId
      ? getSubscription(selectedSubscriptionId)
      : undefined;

  if (!isEditModalOpen || !selectedSubscriptionId || !subscription) return null;

  const findEventTypeName = (id: string): string => {
    for (const eventType of eventTypes) {
      if (eventType.id === id) return eventType.name;
      if (eventType.children) {
        for (const child of eventType.children) {
          if (child.id === id) return child.name;
        }
      }
    }
    return id;
  };

  const footer = (
    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
      <button
        type="button"
        onClick={closeEditModal}
        className="inline-flex w-full justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-base font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 sm:w-auto sm:text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
      >
        Cancel
      </button>
      <button
        type="button"
        onClick={closeEditModal}
        className="inline-flex w-full justify-center rounded-md border border-transparent bg-blue-600 px-4 py-2 text-base font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 sm:w-auto sm:text-sm"
      >
        Save Changes
      </button>
    </div>
  );

  return (
    <Modal
      open={isEditModalOpen}
      onClose={closeEditModal}
      size="lg"
      title={`Edit Subscription: ${findEventTypeName(selectedSubscriptionId)}`}
      titleId="edit-subscription-modal-title"
      footer={footer}
    >
      <div className="space-y-6">
        <FilterBuilder
          filters={subscription.filters}
          onChange={(filters) =>
            updateFilters(selectedSubscriptionId, filters)
          }
        />

        <DeliveryPreferences
          preferences={subscription.deliveryPreferences}
          onChange={(prefs) =>
            updateDeliveryPreferences(selectedSubscriptionId, prefs)
          }
        />
      </div>
    </Modal>
  );
};
