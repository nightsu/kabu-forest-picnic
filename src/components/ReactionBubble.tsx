import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { favorites, type Animal } from '../game/model';
import { FoodArt } from './Illustrations';

export type ReactionKind = 'craving' | 'hearts' | 'music' | 'sparkle';

export interface AnimalReaction {
  id: number;
  kind: ReactionKind;
}

export function ReactionBubble({
  animal,
  reaction,
}: {
  animal: Animal;
  reaction?: AnimalReaction;
}) {
  const reduced = Boolean(useReducedMotion());

  return (
    <span className="reaction-anchor" aria-hidden="true">
      <AnimatePresence mode="wait">
        {reaction && (
          <motion.span
            key={reaction.id}
            className={`reaction-bubble reaction-${reaction.kind}`}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.65 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -14, scale: 0.8 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
          >
            {reaction.kind === 'craving' && (
              <span className="reaction-craving">
                <FoodArt food={favorites[animal]} shadow={false} />
              </span>
            )}
            {reaction.kind === 'hearts' && (
              <svg className="reaction-svg" viewBox="0 0 36 30" aria-hidden="true">
                <path
                  d="M12 24C6 19 3 15 3 10.5C3 7 5.8 4.5 8.8 4.5C10.8 4.5 12.2 5.7 13 7C13.8 5.7 15.2 4.5 17.2 4.5C20.2 4.5 23 7 23 10.5C23 15 20 19 13 24Z"
                  fill="#ef7b83"
                />
                <path
                  d="M27 17C24 14.5 22.5 12.5 22.5 10.2C22.5 8.4 24 7 25.6 7C26.7 7 27.5 7.6 28 8.3C28.5 7.6 29.3 7 30.4 7C32 7 33.5 8.4 33.5 10.2C33.5 12.5 32 14.5 28 17Z"
                  fill="#f4a19e"
                />
              </svg>
            )}
            {reaction.kind === 'music' && (
              <svg className="reaction-svg" viewBox="0 0 36 30" aria-hidden="true">
                <path
                  d="M14 21V8L26 5V18"
                  fill="none"
                  stroke="#5b8876"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="11" cy="21" r="3.8" fill="#e98c72" />
                <circle cx="23" cy="18" r="3.8" fill="#e98c72" />
              </svg>
            )}
            {reaction.kind === 'sparkle' && (
              <svg className="reaction-svg" viewBox="0 0 36 30" aria-hidden="true">
                <path
                  d="M15 4L17.4 11.4L24.8 13.8L17.4 16.2L15 23.6L12.6 16.2L5.2 13.8L12.6 11.4Z"
                  fill="#f7c852"
                />
                <path
                  d="M27.5 14L28.8 17.8L32.6 19.1L28.8 20.4L27.5 24.2L26.2 20.4L22.4 19.1L26.2 17.8Z"
                  fill="#ef918f"
                />
              </svg>
            )}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
