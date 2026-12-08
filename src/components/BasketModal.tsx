import { useCallback, useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import type { Food, PicnicState } from '../game/model';
import { foodNames } from '../game/content';
import { FoodArt, Icon, OpenBasketBackdropArt } from './Illustrations';

interface BasketModalProps {
  open: boolean;
  state: PicnicState;
  onSelect: (food: Food) => void;
  onDragStartFood?: (food: Food, clientX: number, clientY: number) => void;
  onClose: () => void;
}

let supportsDisplayTransition: boolean | undefined;

function canTransitionDisplay(): boolean {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  const initialDisplay = getComputedStyle(probe).display;
  probe.style.display = 'none';
  supportsDisplayTransition =
    initialDisplay === 'block' && getComputedStyle(probe).display === 'block';
  probe.remove();
  return supportsDisplayTransition;
}

function supportsTopLayerExit(): boolean {
  return Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());
}

function isOutsideDialog(event: PointerEvent, dialog: HTMLDialogElement): boolean {
  const rect = dialog.getBoundingClientRect();
  return (
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom
  );
}

export function BasketModal({ open, state, onSelect, onDragStartFood, onClose }: BasketModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const suppressClickRef = useRef(false);
  const reduced = Boolean(useReducedMotion());
  const foods = state.packed;
  const remainingCount = foods.filter(
    (food) => !state.served.some((item) => item.food === food),
  ).length;

  const closeTopLayer = useCallback(
    (dialog: HTMLDialogElement) => {
      if (!dialog.open) return;
      if (!reduced && !supportsTopLayerExit()) {
        dialog.setAttribute('data-closing', '');
        const animations = dialog.getAnimations({ subtree: true });
        if (animations.length > 0) {
          void Promise.race([
            Promise.allSettled(animations.map((animation) => animation.finished)),
            new Promise((resolve) => window.setTimeout(resolve, 400)),
          ]).then(() => {
            if (!dialog.hasAttribute('data-closing')) return;
            dialog.removeAttribute('data-closing');
            if (dialog.open) dialog.close();
          });
          return;
        }
        dialog.removeAttribute('data-closing');
      }
      dialog.close();
    },
    [reduced],
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      dialog.removeAttribute('data-closing');
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      closeTopLayer(dialog);
    }
  }, [open, closeTopLayer]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.removeAttribute('data-closing');
      if (open) onClose();
    };

    const handleCancel = (event: Event) => {
      event.preventDefault();
      if (open) onClose();
    };

    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('cancel', handleCancel);

    // Fallback light-dismiss for browsers without native `closedby` (e.g. Safari).
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const onPointerDown = (event: PointerEvent) => {
        pressedOutside = isOutsideDialog(event, dialog);
      };
      const onPointerUp = (event: PointerEvent) => {
        if (pressedOutside && isOutsideDialog(event, dialog) && open) {
          onClose();
        }
        pressedOutside = false;
      };
      dialog.addEventListener('pointerdown', onPointerDown);
      dialog.addEventListener('pointerup', onPointerUp);
      return () => {
        dialog.removeEventListener('close', handleClose);
        dialog.removeEventListener('cancel', handleCancel);
        dialog.removeEventListener('pointerdown', onPointerDown);
        dialog.removeEventListener('pointerup', onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('cancel', handleCancel);
    };
  }, [open, onClose]);

  return (
    <dialog
      ref={dialogRef}
      className="basket-dialog"
      aria-label="野餐篮"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div className="basket-dialog-stage">
        <OpenBasketBackdropArt
          className="basket-dialog-art"
          liner={state.blanket}
          empty={remainingCount === 0}
        />
        <button
          type="button"
          className="basket-close-button"
          aria-label="合上篮子"
          title="合上篮子"
          onClick={onClose}
        >
          <Icon name="close" />
        </button>
        {foods.length > 0 && (
          <div
            className="basket-food-grid"
            data-count={foods.length}
            role="group"
            aria-label="选择篮子里的食物"
          >
            {foods.map((food) => {
              const served = state.served.some((item) => item.food === food);
              const selected = state.selected === food;
              const label = served ? `${foodNames[food]}已分享` : `选择${foodNames[food]}`;
              return (
                <motion.button
                  key={food}
                  type="button"
                  className={`basket-slot ${selected ? 'selected' : ''} ${served ? 'served' : ''}`}
                  aria-label={label}
                  aria-pressed={!served ? selected : undefined}
                  disabled={served}
                  onPointerDown={(event) => {
                    if (served || !onDragStartFood || event.button > 0) return;
                    const startX = event.clientX;
                    const startY = event.clientY;
                    const startDrag = (x: number, y: number) => {
                      cleanup();
                      suppressClickRef.current = true;
                      window.setTimeout(() => {
                        suppressClickRef.current = false;
                      }, 180);
                      onDragStartFood(food, x, y);
                    };
                    const handleMove = (moveEvent: PointerEvent) => {
                      if (Math.hypot(moveEvent.clientX - startX, moveEvent.clientY - startY) > 14) {
                        startDrag(moveEvent.clientX, moveEvent.clientY);
                      }
                    };
                    const handleTouchMove = (touchEvent: TouchEvent) => {
                      if (touchEvent.cancelable) touchEvent.preventDefault();
                      const touch = touchEvent.touches[0];
                      if (
                        touch &&
                        Math.hypot(touch.clientX - startX, touch.clientY - startY) > 14
                      ) {
                        startDrag(touch.clientX, touch.clientY);
                      }
                    };
                    const cleanup = () => {
                      window.removeEventListener('pointermove', handleMove);
                      window.removeEventListener('pointerup', cleanup);
                      window.removeEventListener('pointercancel', cleanup);
                      window.removeEventListener('touchmove', handleTouchMove);
                      window.removeEventListener('touchend', cleanup);
                      window.removeEventListener('touchcancel', cleanup);
                    };
                    window.addEventListener('pointermove', handleMove, { passive: true });
                    window.addEventListener('pointerup', cleanup);
                    window.addEventListener('pointercancel', cleanup);
                    window.addEventListener('touchmove', handleTouchMove, { passive: false });
                    window.addEventListener('touchend', cleanup);
                    window.addEventListener('touchcancel', cleanup);
                  }}
                  onClick={() => {
                    if (suppressClickRef.current) return;
                    onSelect(food);
                  }}
                  whileHover={!served && !reduced ? { y: -4, scale: 1.04 } : undefined}
                  whileTap={!served && !reduced ? { scale: 0.92 } : undefined}
                >
                  {served ? (
                    <span className="basket-slot-empty" aria-hidden="true">
                      <Icon name="check" />
                    </span>
                  ) : (
                    <>
                      <FoodArt food={food} shadow={false} />
                      {selected && (
                        <span className="basket-slot-check" aria-hidden="true">
                          <Icon name="check" />
                        </span>
                      )}
                    </>
                  )}
                  <span className="sr-only">{foodNames[food]}</span>
                </motion.button>
              );
            })}
          </div>
        )}
      </div>
    </dialog>
  );
}
