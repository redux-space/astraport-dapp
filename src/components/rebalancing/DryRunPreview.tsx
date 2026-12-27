'use client';

import React from 'react';
import { Modal } from '@/components/ai/Modal';
import { DryRunResult, STRATEGY_META } from '@/types/rebalancing';
import { formatDuration, formatUsd } from '@/utils/rebalancing';

interface DryRunPreviewProps {
  open: boolean;
  result: DryRunResult | null;
  onClose: () => void;
  onConfirm: () => void;
}

/**
 * Modal showing the full simulated execution for the chosen strategy: every
 * leg with its route, trade value, fees and time, plus aggregate totals.
 */
export const DryRunPreview: React.FC<DryRunPreviewProps> = ({ open, result, onClose, onConfirm }) => {
  if (!open || !result) return null;

  const { plan, slippage, portfolioValue, costPercent, warnings } = result;

  const footer = (
    <div className="flex items-center justify-end gap-3">
      <button
        type="button"
        onClick={onClose}
        className="px-5 py-2.5 rounded-lg border border-gray-300 dark:border-white/15 text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors font-medium"
      >
        Back
      </button>
      <button
        type="button"
        onClick={onConfirm}
        disabled={plan.tradeCount === 0}
        className="px-5 py-2.5 rounded-lg bg-brand-navy hover:bg-stellar-700 dark:bg-brand-teal dark:hover:bg-stellar-400 text-white dark:text-brand-navy font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
      >
        Proceed to Confirm
      </button>
    </div>
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="3xl"
      title="Dry-run Preview"
      subtitle={`Simulated ${STRATEGY_META[plan.strategy].label} execution — no funds move`}
      titleId="dry-run-preview-modal-title"
      ariaLabel="Dry-run execution preview"
      closeButtonLabel="Close preview"
      overlayClassName="bg-brand-navy/60 backdrop-blur-sm"
      panelClassName="dark:bg-gray-900 border border-gray-200 dark:border-white/10"
      footer={footer}
    >
      <div className="space-y-6">
        {/* Summary tiles */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <SummaryTile label="Legs" value={String(plan.tradeCount)} />
          <SummaryTile label="Volume" value={formatUsd(plan.totalTradeValue)} />
          <SummaryTile label="Total fees" value={formatUsd(plan.totalFees)} accent />
          <SummaryTile label="Est. time" value={formatDuration(plan.estimatedSeconds)} />
        </div>

        {warnings.length > 0 && (
          <div className="rounded-xl border border-amber-400/40 bg-amber-50 dark:bg-amber-500/10 p-4">
            <p className="text-sm font-semibold text-amber-700 dark:text-amber-400 mb-1">Warnings</p>
            <ul className="list-disc list-inside space-y-1">
              {warnings.map((w, i) => (
                <li key={i} className="text-sm text-amber-700 dark:text-amber-300/90">{w}</li>
              ))}
            </ul>
          </div>
        )}

        {plan.tradeCount === 0 ? (
          <p className="text-center text-gray-500 dark:text-slate-400 py-8">
            No trades required — your allocations already match the targets.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-white/10">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-white/5 text-left text-gray-500 dark:text-slate-400">
                  <th className="px-4 py-3 font-medium">Leg</th>
                  <th className="px-4 py-3 font-medium">Route</th>
                  <th className="px-4 py-3 font-medium text-right">Value</th>
                  <th className="px-4 py-3 font-medium text-right">Fee</th>
                  <th className="px-4 py-3 font-medium text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-white/5">
                {plan.fees.map((leg, i) => (
                  <tr key={leg.code}>
                    <td className="px-4 py-3">
                      <span className="text-gray-400 dark:text-slate-500 mr-2">{i + 1}.</span>
                      <span
                        className={`font-semibold uppercase text-xs mr-1 ${
                          leg.action === 'buy'
                            ? 'text-brand-teal'
                            : 'text-brand-navy dark:text-stellar-300'
                        }`}
                      >
                        {leg.action}
                      </span>
                      <span className="font-semibold text-gray-900 dark:text-white">{leg.code}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-slate-400">{leg.route}</td>
                    <td className="px-4 py-3 text-right text-gray-900 dark:text-white">{formatUsd(leg.tradeValue)}</td>
                    <td className="px-4 py-3 text-right text-gray-900 dark:text-white">{formatUsd(leg.totalFee)}</td>
                    <td className="px-4 py-3 text-right text-gray-600 dark:text-slate-400">{formatDuration(leg.estimatedSeconds)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-gray-500 dark:text-slate-400">
          <span>Portfolio value: {formatUsd(portfolioValue)}</span>
          <span>Slippage tolerance: {(slippage.toleranceBps / 100).toFixed(2)}%</span>
          <span>Cost: {costPercent.toFixed(2)}% of portfolio</span>
        </div>
      </div>
    </Modal>
  );
};

const SummaryTile: React.FC<{ label: string; value: string; accent?: boolean }> = ({ label, value, accent }) => (
  <div className="rounded-xl border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5 p-4">
    <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-slate-400 mb-1">{label}</p>
    <p className={`text-lg font-bold ${accent ? 'text-brand-teal' : 'text-gray-900 dark:text-white'}`}>{value}</p>
  </div>
);

export default DryRunPreview;
