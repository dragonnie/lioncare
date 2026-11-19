import { useEffect, useState } from 'react';

type CountdownModalProps = {
  message: string;
  duration?: number; // seconds
  onClose: () => void;
};

export default function CountdownModal({ message, duration = 3, onClose }: CountdownModalProps) {
  const [count, setCount] = useState(duration);

  useEffect(() => {
    if (count <= 0) {
      onClose();
      return;
    }

    const timer = setTimeout(() => setCount(c => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [count, onClose]);

  return (
    <div className="countdown-modal-overlay">
      <div className="countdown-modal">
        <div className="countdown-content">
          <div className="countdown-icon">✓</div>
          <div className="countdown-message">{message}</div>
          <div className="countdown-timer">{count}s</div>
        </div>
      </div>
    </div>
  );
}
