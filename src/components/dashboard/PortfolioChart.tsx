'use client';

import React, { useMemo } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
import { Line } from 'react-chartjs-2';
import { useTheme } from 'next-themes';
import { createLineChartConfig } from '@/utils/chartConfig';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

export const PortfolioChart: React.FC = () => {
  const { resolvedTheme } = useTheme();

  const chartData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'Portfolio Value',
        data: [12000, 19000, 15000, 25000, 22000, 30000],
        borderColor: '#0284c7',
        backgroundColor: 'rgba(2, 132, 199, 0.1)',
        tension: 0.4,
      },
    ],
  };

  const options = useMemo(
    () =>
      createLineChartConfig({
        theme: resolvedTheme,
        maintainAspectRatio: true,
        overrides: {
          plugins: {
            legend: {
              position: 'top',
            },
            title: {
              display: true,
              text: 'Portfolio Performance',
            },
          },
        },
      }),
    [resolvedTheme]
  );

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <Line data={chartData} options={options} />
    </div>
  );
};

export default PortfolioChart;
