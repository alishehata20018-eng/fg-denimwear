import { useEffect, useRef } from 'react';

export interface FlyingItemPayload {
  id: number;
  image: string;
  name: string;
  startX: number;
  startY: number;
}

interface FlyToBagLayerProps {
  items: FlyingItemPayload[];
  onLand: (id: number) => void;
}

function BagTakeawaySequence({
  item,
  onLand,
}: {
  item: FlyingItemPayload;
  onLand: (id: number) => void;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const bagRef = useRef<HTMLDivElement>(null);
  const garmentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bag = bagRef.current;
    const garment = garmentRef.current;
    const veil = veilRef.current;
    if (!bag || !garment || !veil) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      const t = window.setTimeout(() => onLand(item.id), 220);
      return () => window.clearTimeout(t);
    }

    const targetEl = document.getElementById('header-bag-target');
    const targetRect = targetEl?.getBoundingClientRect();
    const exitX = targetRect
      ? targetRect.left + targetRect.width / 2 - window.innerWidth / 2
      : window.innerWidth * 0.44;
    const exitY = targetRect
      ? targetRect.top + targetRect.height / 2 - window.innerHeight * 0.54
      : -window.innerHeight * 0.5;

    // Subtle focus veil behind the large branded tote
    const veilAnim = veil.animate(
      [
        { opacity: 0 },
        { opacity: 1, offset: 0.16 },
        { opacity: 1, offset: 0.72 },
        { opacity: 0 },
      ],
      {
        duration: 1680,
        easing: 'ease-out',
        fill: 'forwards',
      }
    );

    // 1. Garment card lifts and drops cleanly INSIDE the open top of the oversized FG Denim Wear bag
    const garmentAnim = garment.animate(
      [
        {
          transform: 'translate(-50%, -185%) scale(0.92) rotate(-8deg)',
          opacity: 0,
        },
        {
          transform: 'translate(-50%, -132%) scale(1.08) rotate(-3deg)',
          opacity: 1,
          offset: 0.24,
        },
        {
          transform: 'translate(-50%, -50%) scale(0.84) rotate(2deg)',
          opacity: 1,
          offset: 0.5,
        },
        {
          transform: 'translate(-50%, -8%) scale(0.58) rotate(0deg)',
          opacity: 0,
          offset: 0.62,
        },
        {
          transform: 'translate(-50%, -8%) scale(0.58) rotate(0deg)',
          opacity: 0,
        },
      ],
      {
        duration: 1680,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards',
      }
    );

    // 2. Oversized FG Denim Wear matte-obsidian luxury tote sweeps in -> catches item with weight -> holds proud -> sprints away!
    const bagAnim = bag.animate(
      [
        {
          transform: 'translate(-115%, 24%) scale(0.76) rotate(-8deg)',
          opacity: 0,
        },
        {
          transform: 'translate(0px, 0px) scale(1) rotate(0deg)',
          opacity: 1,
          offset: 0.2,
        },
        {
          // Subtle heavy catch dip as garment lands inside
          transform: 'translate(0px, 20px) scale(1.06, 0.92) rotate(1.5deg)',
          opacity: 1,
          offset: 0.52,
        },
        {
          // Rebound upright proudly showing FG Denim Wear
          transform: 'translate(0px, -6px) scale(1.0, 1.03) rotate(-1deg)',
          opacity: 1,
          offset: 0.64,
        },
        {
          // Brief crisp hero hold so the full store name reads clearly
          transform: 'translate(0px, 0px) scale(1.02) rotate(0deg)',
          opacity: 1,
          offset: 0.74,
        },
        {
          // Quick wind-up lean before sprinting away
          transform: 'translate(-16px, 6px) scale(0.98) rotate(-5deg)',
          opacity: 1,
          offset: 0.8,
        },
        {
          // Sprint straight into the header shopping bag
          transform: `translate(${exitX}px, ${exitY}px) scale(0.12) rotate(16deg)`,
          opacity: 0,
        },
      ],
      {
        duration: 1680,
        easing: 'cubic-bezier(0.32, 0.08, 0.22, 1)',
        fill: 'forwards',
      }
    );

    bagAnim.onfinish = () => {
      onLand(item.id);
    };

    return () => {
      veilAnim.cancel();
      garmentAnim.cancel();
      bagAnim.cancel();
    };
  }, [item, onLand]);

  return (
    <div
      ref={stageRef}
      className="fixed inset-0 z-[95] pointer-events-none flex items-center justify-center pt-[10vh]"
    >
      {/* Subtle Spotlight Backdrop so the large branded tote stands out dramatically */}
      <div
        ref={veilRef}
        aria-hidden="true"
        className="fixed inset-0 bg-black/30 backdrop-blur-[1.5px]"
      />

      <div
        ref={bagRef}
        className="relative z-10 w-[224px] sm:w-[272px] h-[270px] sm:h-[312px] flex flex-col items-center justify-end will-change-transform"
      >
        {/* Garment Card dropping cleanly INSIDE the open top of the bag */}
        <div
          ref={garmentRef}
          className="absolute left-1/2 top-16 sm:top-20 w-[112px] h-[138px] sm:w-[132px] sm:h-[164px] bg-white p-1.5 shadow-2xl border border-black/15 rounded-[2px] z-10 will-change-transform"
        >
          <img
            src={item.image}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Back Cord Handle Loop (anchored flush behind the open lip) */}
        <div
          aria-hidden="true"
          className="absolute bottom-[198px] sm:bottom-[230px] left-1/2 -translate-x-1/2 w-[92px] sm:w-[108px] h-[56px] sm:h-[64px] border-[4px] border-[#1F2126] rounded-t-full z-0"
        />

        {/* Deep Dark Open Bag Mouth */}
        <div
          aria-hidden="true"
          className="relative w-[204px] sm:w-[248px] h-4 bg-[#030304] rounded-t-[2px] z-10 shadow-inner"
        />

        {/* Oversized Luxury Matte-Obsidian FG Denim Wear Tote Body */}
        <div className="relative z-20 w-[204px] sm:w-[248px] h-[196px] sm:h-[228px] bg-gradient-to-b from-[#23262D] via-[#101114] to-[#060709] shadow-[0_38px_80px_rgba(0,0,0,0.62)] border border-white/18 flex flex-col items-center justify-center overflow-hidden">
          {/* Paper fold architectural crease lines */}
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-5 sm:left-6 w-px bg-white/10"
          />
          <div
            aria-hidden="true"
            className="absolute inset-y-0 right-5 sm:right-6 w-px bg-white/10"
          />
          <div
            aria-hidden="true"
            className="absolute top-0 inset-x-0 h-10 bg-gradient-to-b from-white/14 to-transparent"
          />
          <div
            aria-hidden="true"
            className="absolute bottom-0 inset-x-0 h-6 bg-gradient-to-t from-black/50 to-transparent"
          />

          {/* Bold Embossed Brand Wordmark — unmistakable site name */}
          <span className="font-display text-[48px] sm:text-[58px] font-bold tracking-[0.14em] text-white leading-none pl-[0.14em] drop-shadow-sm">
            FG
          </span>
          <div
            aria-hidden="true"
            className="mt-3 w-12 h-px bg-white/35"
          />
          <span className="mt-3 font-display text-[12px] sm:text-[14px] font-semibold tracking-[0.28em] uppercase text-white pl-[0.28em] text-center px-3">
            FG Denim Wear
          </span>
        </div>

        {/* Thick Woven Front Cord Handle + Brass-Tone Grommets (anchored flush on the tote front face) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[174px] sm:bottom-[204px] left-1/2 -translate-x-1/2 z-30 flex flex-col items-center"
        >
          <div className="w-[92px] sm:w-[108px] h-[54px] sm:h-[62px] border-t-[4px] border-x-[4px] border-[#EFECE4] rounded-t-full drop-shadow-md" />
          <div className="w-[92px] sm:w-[108px] flex justify-between -mt-[3px]">
            <span className="w-2.5 h-2.5 rounded-full bg-[#DED8CA] border border-black/50 -ml-[3px] shadow-xs" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#DED8CA] border border-black/50 -mr-[3px] shadow-xs" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function FlyToBagLayer({ items, onLand }: FlyToBagLayerProps) {
  const active = items[items.length - 1];
  if (!active) return null;

  return (
    <div aria-hidden="true">
      <BagTakeawaySequence key={active.id} item={active} onLand={onLand} />
    </div>
  );
}
