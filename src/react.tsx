import { useEffect, useRef, type HTMLAttributes, type ReactNode } from 'react';
import { attachHoloCard, type HoloOptions } from './index.js';
export interface HoloCardProps extends HoloOptions, HTMLAttributes<HTMLDivElement> { children?: ReactNode }
export function HoloCard({finish,frame,maxTilt,gloss,damping,popOut,popDepth,disabled,respectReducedMotion,children,...props}: HoloCardProps) {
  const ref=useRef<HTMLDivElement>(null);
  useEffect(()=>{if(!ref.current)return;const card=attachHoloCard(ref.current,{finish,frame,maxTilt,gloss,damping,popOut,popDepth,disabled,respectReducedMotion});return card.destroy;},[finish,frame,maxTilt,gloss,damping,popOut,popDepth,disabled,respectReducedMotion]);
  return <div {...props} ref={ref}>{children}</div>;
}
