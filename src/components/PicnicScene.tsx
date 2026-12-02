import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useState, type RefObject } from 'react';
import type { Animal, Discovery, PicnicAction, PicnicState } from '../game/model';
import { ANIMALS, favorites } from '../game/model';
import { animalNames, discoveryNames, foodNames } from '../game/content';
import { AnimalArt, BasketArt, BlanketArt, Icon } from './Illustrations';
import { Landscape } from './Landscape';
import { DiscoveryArt, WeatherArt } from './SvgArtwork';
import { ServingArt } from './ServingArt';
import { DiscoveryFriend } from './DiscoveryFriend';
import { PicnicShelter } from './PicnicShelter';
import AnimalPuppet, { type Puppets } from './AnimalPuppet';
import { PicnicStageRive, type StageController } from './PicnicStageRive';

interface Props {
  puppets: Puppets;
  stageRef: RefObject<StageController | null>;
  daisy?: boolean;
  hidden?: boolean;
  state: PicnicState;
  message: string;
  onAction: (action: PicnicAction) => void;
  onAnimal: (animal: Animal) => void;
  onDiscover: (item: Discovery) => void;
  onReplay: () => void;
}

const discoveries: { item: Discovery; label: string; aria: string }[] = [
  { item: 'butterfly', label: '看看花丛', aria: '找找花丛里的朋友' },
  { item: 'frog', label: '听听池塘', aria: '看看池塘里的朋友' },
  { item: 'acorn', label: '敲敲树洞', aria: '敲敲树洞' },
];

export function PicnicScene({
  puppets,
  stageRef,
  daisy = false,
  hidden = false,
  state,
  message,
  onAction,
  onAnimal,
  onDiscover,
  onReplay,
}: Props) {
  const [plays, setPlays] = useState<Record<string, number>>({});
  const [lastAction, setLastAction] = useState<Record<string, 'greet' | 'eat'>>({});
  const reduced = Boolean(useReducedMotion());
  const animalsVisible = !hidden && state.phase !== 1;

  useEffect(() => {
    if (reduced || !animalsVisible) return;
    function track(event: PointerEvent) {
      stageRef.current?.lookAt(event.clientX, event.clientY);
    }
    function reset() {
      stageRef.current?.lookAt(null, null);
    }
    window.addEventListener('pointermove', track, { passive: true });
    window.addEventListener('pointerdown', track, { passive: true });
    document.addEventListener('pointerleave', reset);
    return () => {
      window.removeEventListener('pointermove', track);
      window.removeEventListener('pointerdown', track);
      document.removeEventListener('pointerleave', reset);
    };
  }, [stageRef, reduced, animalsVisible]);

  function play(friend: Animal | Discovery) {
    setPlays((previous) => ({ ...previous, [friend]: (previous[friend] ?? 0) + 1 }));
  }

  return (
    <section
      className={`picnic-scene phase-${state.phase} weather-${state.weather}`}
      aria-label="森林游戏场景"
      hidden={hidden}
    >
      <Landscape className="landscape" weather={state.weather} />
      {!reduced && (
        <PicnicStageRive
          state={state}
          daisy={daisy}
          paused={hidden}
          reducedMotion={reduced}
          puppets={puppets}
          controllerRef={stageRef}
        />
      )}
      <motion.button
        className="weather-button"
        aria-label={state.weather === 'sun' ? '变成下雨天' : '变成晴天'}
        onClick={() =>
          onAction({ type: 'WEATHER', weather: state.weather === 'sun' ? 'rain' : 'sun' })
        }
        whileTap={{ scale: 0.9 }}
      >
        <span key={state.weather} className="weather-art">
          <WeatherArt weather={state.weather} />
        </span>
      </motion.button>
      <button
        className="speech-bubble"
        onClick={onReplay}
        title="再听一次"
        aria-label={`再听一次：${message}`}
      >
        <Icon name="sound" />
        <span className="sr-only" role="status" aria-live="polite">
          {message}
        </span>
      </button>
      {state.phase !== 1 && (
        <>
          <BlanketArt color={state.blanket} className="scene-blanket" />
          <div className="scene-basket">
            <BasketArt
              foods={state.packed.filter(
                (food) => !state.served.some((item) => item.food === food),
              )}
            />
          </div>
        </>
      )}
      {/* Keep animal buttons and Rive instances mounted across phases to prevent WebGL black flashes. */}
      {ANIMALS.map((animal) => {
        const servings = state.served.filter((item) => item.animal === animal);
        const acorn = animal === 'squirrel' && state.acornGifted;
        const plateContents = [
          ...servings.map((item) => foodNames[item.food]),
          ...(acorn ? ['橡果'] : []),
        ];
        return (
          <motion.button
            key={animal}
            type="button"
            className={`animal animal-${animal} ${state.selected ? 'ready-to-share' : ''}`}
            aria-label={animalNames[animal]}
            hidden={!animalsVisible}
            onClick={(event) => {
              const rect = event.currentTarget.getBoundingClientRect();
              const y = (event.clientY - rect.top) / rect.height;
              const x = (event.clientX - rect.left) / rect.width;
              const action =
                state.phase === 2 && state.selected
                  ? state.selected === favorites[animal]
                    ? 'onEatFavorite'
                    : 'onEatNormal'
                  : !event.detail
                    ? 'onWave'
                    : y < 0.66
                      ? 'onPatHead'
                      : x < 0.28 || x > 0.72
                        ? 'onWave'
                        : 'onPokeBelly';
              puppets[animal]?.play(action);
              setLastAction((previous) => ({
                ...previous,
                [animal]: state.phase === 2 && state.selected ? 'eat' : 'greet',
              }));
              play(animal);
              onAnimal(animal);
            }}
            whileHover={{ y: -5 }}
            whileTap={reduced ? { scale: 0.92 } : undefined}
          >
            <div className={plays[animal] ? 'animal-portrait animal-playing' : 'animal-portrait'}>
              <AnimalArt
                key={plays[animal] ?? 0}
                animal={animal}
                happy={state.phase === 3}
                gesture={
                  servings.length > 0 && lastAction[animal] === 'eat'
                    ? 'eat'
                    : plays[animal]
                      ? 'greet'
                      : undefined
                }
              />
              {!reduced && (
                <AnimalPuppet
                  animal={animal}
                  selected={state.selected}
                  rain={state.weather === 'rain'}
                  daisy={daisy}
                  paused={!animalsVisible}
                  puppets={puppets}
                />
              )}
            </div>
            <span className="sr-only">
              {animalNames[animal]}
              {servings.length > 0 && <span className="tiny-heart">♥</span>}
            </span>
            {state.phase === 2 && (
              <span
                className="serving-plate"
                role="img"
                data-animal-plate={animal}
                aria-label={
                  plateContents.length
                    ? `${animalNames[animal]}的餐盘：${plateContents.join('、')}`
                    : `${animalNames[animal]}的小餐盘`
                }
              >
                <ServingArt foods={servings.map((item) => item.food)} acorn={acorn} />
              </span>
            )}
          </motion.button>
        );
      })}
      {state.phase === 1 && (
        <div className="discoveries">
          {discoveries.map(({ item, label, aria }) => {
            const found = state.discoveries.includes(item);
            return (
              <motion.button
                key={item}
                className={`discovery discovery-${item} ${found ? 'found' : ''}`}
                aria-label={aria}
                onClick={() => {
                  stageRef.current?.playDiscovery(item);
                  play(item);
                  onDiscover(item);
                }}
                whileTap={{ scale: 0.9 }}
                whileHover={{ y: -5 }}
              >
                <div className="discovery-art">
                  <DiscoveryArt item={item} />
                  {found && (
                    <span className="found-friend">
                      <DiscoveryFriend item={item} playCount={plays[item] ?? 0} />
                    </span>
                  )}
                  {!found && <span className="discovery-question">?</span>}
                </div>
                <span className="sr-only">{found ? `${discoveryNames[item]}，你好！` : label}</span>
              </motion.button>
            );
          })}
        </div>
      )}
      {state.phase === 2 && (
        <div className="picnic-companions">
          {state.discoveries
            .filter((item) => item !== 'acorn' || !state.acornGifted)
            .map((item) => (
              <button
                key={item}
                type="button"
                className={`companion companion-${item} ${state.acornGifted && item === 'acorn' ? 'gifted' : ''}`}
                aria-label={
                  item === 'acorn'
                    ? state.acornGifted
                      ? '看看小松鼠的橡果'
                      : '把橡果送给小松鼠'
                    : `和${discoveryNames[item]}玩`
                }
                onClick={() => {
                  stageRef.current?.playDiscovery(item);
                  play(item);
                  if (item === 'acorn') {
                    play('squirrel');
                    puppets.squirrel?.play('onEatFavorite');
                    onAction({ type: 'GIVE_ACORN' });
                  } else onDiscover(item);
                }}
              >
                <DiscoveryFriend item={item} playCount={plays[item] ?? 0} />
                {item === 'acorn' && !state.acornGifted && (
                  <span className="sr-only">送给小松鼠</span>
                )}
                {item === 'acorn' && state.acornGifted && (
                  <span className="gift-heart" aria-hidden="true">
                    ♥
                  </span>
                )}
              </button>
            ))}
        </div>
      )}
      {state.weather === 'rain' && (
        <>
          <svg
            className="rain-overlay"
            viewBox="0 0 1200 520"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {Array.from({ length: 30 }, (_, i) => ({ x: (i * 137) % 1200, y: (i * 83) % 470 }))
              .filter(({ x, y }) => state.phase === 1 || y < 140 || x < 100 || x > 1140)
              .map(({ x, y }, i) => (
                <path
                  key={i}
                  d={`m${x} ${y} -5 15`}
                  stroke="#8baca5"
                  strokeWidth="2"
                  opacity=".35"
                />
              ))}
          </svg>
          {state.phase !== 1 && <PicnicShelter />}
        </>
      )}
    </section>
  );
}
