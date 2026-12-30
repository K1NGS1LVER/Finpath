import { useEffect, useState } from 'react';

/**
 * True only on devices/input methods that actually support hover (mouse,
 * trackpad). Hover-driven UI states are meaningless (and can get stuck) on
 * touch, so consumers should skip hover handlers and CSS `:hover` when this
 * returns false.
 */
export function useHoverCapable(): boolean {
  const [hoverCapable, setHoverCapable] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setHoverCapable(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return hoverCapable;
}
