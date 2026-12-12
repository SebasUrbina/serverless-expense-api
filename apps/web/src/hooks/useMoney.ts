import { useState } from 'react';
import { formatCurrency, formatMoney, formatCompactValue } from '@/lib/utils';
import { useLocalSetting } from './useLocalSetting';

const visible = {
  formatCurrency,
  formatMoney,
  formatCompactValue,
  absoluteMoney: (n: number) => formatMoney(Math.abs(n)),
};
const masked = () => '••••';
const privateMoney = {
  formatCurrency: masked,
  formatMoney: masked,
  formatCompactValue: masked,
  absoluteMoney: masked,
};

export function usePrivacy() {
  const [setting, set] = useLocalSetting('seva:privacy');
  return {
    hidden: setting === 'on',
    toggle: () => set(setting === 'on' ? 'off' : 'on'),
  };
}

export function useMoney(): typeof visible {
  return usePrivacy().hidden ? privateMoney : visible;
}

// Keep the draft intact. Only reveal an editable amount while it has focus.
export function usePrivateInput() {
  const { hidden } = usePrivacy();
  const [focused, setFocused] = useState(false);
  return {
    masked: hidden && !focused,
    hidden,
    events: {
      onFocus: () => setFocused(true),
      onBlur: () => setFocused(false),
    },
  };
}
