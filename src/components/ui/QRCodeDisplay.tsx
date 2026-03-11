import { QRCodeSVG } from 'qrcode.react';

interface QRCodeDisplayProps {
  value: string;
  size?: number;
  className?: string;
}

export function QRCodeDisplay({ value, size = 200, className }: QRCodeDisplayProps) {
  return (
    <div className={`inline-block p-4 bg-white rounded-xl shadow-sm border border-border ${className}`}>
      <QRCodeSVG
        value={value}
        size={size}
        level="H"
        includeMargin={true}
      />
    </div>
  );
}
