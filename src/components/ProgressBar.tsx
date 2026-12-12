import React from 'react';

interface ProgressBarProps {
  progressPercentage: number;
  recommendedCell?: { row: number; col: number } | null;
  recommendedSize?: number;
  onLocate?: () => void;
  onNextColor?: () => void;
  nextColorName?: string;
  colorInfo?: {
    color: string;
    name: string;
    total: number;
    completed: number;
  };
}

const ProgressBar: React.FC<ProgressBarProps> = ({
  progressPercentage,
  recommendedCell,
  recommendedSize,
  onLocate,
  onNextColor,
  nextColorName,
  colorInfo
}) => {
  // 生成7个圆点来表示进度
  const progressDots = Array.from({ length: 7 }, (_, index) => {
    const threshold = (index + 1) * (100 / 7);
    const isFilled = progressPercentage >= threshold;
    
    return (
      <div
        key={index}
        className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full ${
          isFilled ? 'bg-blue-500' : 'bg-gray-300'
        }`}
      />
    );
  });

  return (
    <div className="h-10 bg-white border-b border-gray-200 px-4 py-2 flex items-center justify-between">
      <div className="flex items-center gap-1 sm:gap-2">
        {progressDots}
        <span className="ml-2 text-sm font-medium text-gray-700">
          {progressPercentage}%
        </span>
      </div>
      
      <div className="text-xs text-gray-500">
        {recommendedCell ? (
          <button type="button" onClick={onLocate} className="text-blue-700 py-2"
            aria-label={`定位下一块，共${recommendedSize}颗，第${recommendedCell.row + 1}行第${recommendedCell.col + 1}列`}>
            {recommendedSize}颗 · {recommendedCell.row + 1}行{recommendedCell.col + 1}列
          </button>
        ) : colorInfo && colorInfo.completed < colorInfo.total ? (
          <span>计算推荐区…</span>
        ) : onNextColor ? (
          <button type="button" onClick={onNextColor} className="text-blue-700 py-2">
            下一色 · {nextColorName}
          </button>
        ) : (
          <span>全部完成</span>
        )}
      </div>
    </div>
  );
};

export default ProgressBar;
