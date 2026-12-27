'use client';

import React, { useCallback, useEffect } from 'react';
import { NETWORKS } from '@/config/wallets';
import { useWalletConnection } from '@/hooks/useWalletConnection';
import { Modal } from '@/components/ai/Modal';
import { NetworkSelector } from './NetworkSelector';
import { WalletList } from './WalletList';

interface Props {
  open: boolean;
  onClose: () => void;
}

/**
 * Guided connect-wallet modal. Step 1 picks a network, step 2 lists detected
 * wallets with a recommendation, then connection resolves against the store.
 * Built on the shared accessible Modal component for focus trap, Escape/overlay
 * dismissal, and portal rendering.
 */
export const ConnectWalletModal: React.FC<Props> = ({ open, onClose }) => {
  const {
    step,
    network,
    wallets,
    recommendation,
    loadingWallets,
    error,
    selectNetwork,
    proceedToWallets,
    chooseWallet,
    back,
    reset,
  } = useWalletConnection();

  // Close on success, and reset the flow whenever the modal is dismissed so it
  // reopens at the network step.
  useEffect(() => {
    if (step === 'done') onClose();
  }, [step, onClose]);

  const handleClose = useCallback(() => {
    reset();
    onClose();
  }, [reset, onClose]);

  const networkLabel =
    NETWORKS.find((n) => n.id === network)?.label ?? network;

  const headerLeading =
    step === 'wallet' ? (
      <button
        type="button"
        onClick={back}
        className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700"
        aria-label="Back to network selection"
      >
        <svg
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 19l-7-7 7-7"
          />
        </svg>
      </button>
    ) : undefined;

  const footer =
    step === 'network' ? (
      <button
        type="button"
        onClick={proceedToWallets}
        className="w-full rounded-lg bg-stellar-600 px-4 py-2.5 font-semibold text-white hover:bg-stellar-700"
      >
        Continue
      </button>
    ) : undefined;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      size="md"
      title={step === 'network' ? 'Select a network' : 'Choose a wallet'}
      titleId="connect-wallet-title"
      headerLeading={headerLeading}
      footer={footer}
    >
      {step === 'network' && (
        <>
          <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
            Choose which Stellar network to connect to. You can switch later by
            reconnecting.
          </p>
          <NetworkSelector selected={network} onSelect={selectNetwork} />
        </>
      )}

      {(step === 'wallet' || step === 'connecting') && (
        <>
          <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
            Connecting on{' '}
            <span className="font-medium text-gray-700 dark:text-gray-200">
              {networkLabel}
            </span>
            . Pick a wallet installed on this device.
          </p>
          {error && (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}
          <WalletList
            wallets={wallets}
            recommendation={recommendation}
            loading={loadingWallets}
            connecting={step === 'connecting'}
            onSelect={chooseWallet}
          />
        </>
      )}
    </Modal>
  );
};

export default ConnectWalletModal;
