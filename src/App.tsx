import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { blanketNames, chapters, foodNames } from './game/content';
import type { Animal, Discovery, Food, PicnicAction } from './game/model';
import { ANIMALS, favorites } from './game/model';
import {
  createDialogueTracker,
  PHASE_PRELOAD_IDS,
  pickAnimalReaction,
  pickDiscoveryReaction,
  pickFeedVoice,
  type VoiceChoice,
} from './game/dialogue';
import { usePicnic } from './hooks/usePicnic';
import { useAudio } from './hooks/useAudio';
import { useChildName } from './hooks/useChildName';
import { formatChildText } from './lib/childName';
import { FoodTray } from './components/FoodTray';
import { BasketModal } from './components/BasketModal';
import { NameModal } from './components/NameModal';
import { PicnicScene, type TouchZone } from './components/PicnicScene';
import { MemoryCard } from './components/MemoryCard';
import { FoodArt, Icon, Sprout } from './components/Illustrations';
import { JourneyArt } from './components/JourneyArt';
import type { AnimalReaction, ReactionKind } from './components/ReactionBubble';
import type { Puppets, Portraits } from './components/AnimalPuppet';
import type { StageController } from './components/PicnicStageRive';

type FullscreenDoc = Document & {
  webkitFullscreenEnabled?: boolean;
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};
type FullscreenEl = HTMLElement & {
  webkitRequestFullscreen?: () => Promise<void> | void;
};

export default function App() {
  const { state, dispatch } = usePicnic();
  const {
    childName,
    needsSetup,
    modalOpen: nameModalOpen,
    submitting: nameSubmitting,
    error: nameError,
    openModal: openNameModal,
    closeModal: closeNameModal,
    useDefaultName,
    confirmName,
  } = useChildName();
  const puppets = useRef<Puppets>({});
  const stageRef = useRef<StageController | null>(null);
  const trackerRef = useRef(createDialogueTracker());
  const reactionTimersRef = useRef<Partial<Record<Animal, number>>>({});
  const reactionIdRef = useRef(0);
  const [portraits, setPortraits] = useState<Portraits>({});
  const [stagePhoto, setStagePhoto] = useState<string | undefined>(undefined);
  const audio = useAudio(childName);
  const [feedback, setFeedback] = useState('');
  const [basketOpen, setBasketOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [basketPulseNonce, setBasketPulseNonce] = useState(0);
  const [cameraPulseNonce, setCameraPulseNonce] = useState(0);
  const [reactions, setReactions] = useState<Partial<Record<Animal, AnimalReaction>>>({});
  const [draggedFood, setDraggedFood] = useState<{ food: Food; x: number; y: number } | null>(null);
  const closeBasket = useCallback(() => setBasketOpen(false), []);
  const { playSfx, playFlyby, stopFlyby } = audio;
  const onFlybyTap = useCallback(() => {
    playSfx('cloudPuff');
  }, [playSfx]);
  const [fullscreen, setFullscreen] = useState(false);
  const [canFullscreen, setCanFullscreen] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const chapter = chapters[state.phase];
  const message = formatChildText(feedback || chapter.prompt, childName);
  const date = new Intl.DateTimeFormat('sv-SE').format(new Date()).replaceAll('-', '.');

  const speakingAnimal: Animal | null =
    audio.speaking?.role === 'rabbit' ||
    audio.speaking?.role === 'bear' ||
    audio.speaking?.role === 'squirrel'
      ? audio.speaking.role
      : null;

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [state.phase]);

  useEffect(() => {
    document.title = `${childName}的森林野餐 · 小小世界，大大快乐`;
  }, [childName]);

  useEffect(() => {
    audio.setAmbient(state.phase === 1 || state.phase === 2 ? state.weather : 'none');
  }, [audio, state.phase, state.weather]);

  useEffect(
    () => () => {
      for (const timer of Object.values(reactionTimersRef.current)) {
        if (timer) window.clearTimeout(timer);
      }
    },
    [],
  );

  useEffect(() => {
    const doc = document as FullscreenDoc;
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
    const supported = Boolean(doc.fullscreenEnabled || doc.webkitFullscreenEnabled) && !standalone;
    setCanFullscreen(supported);
    if (!supported) return;
    const sync = () => setFullscreen(Boolean(doc.fullscreenElement || doc.webkitFullscreenElement));
    sync();
    document.addEventListener('fullscreenchange', sync);
    document.addEventListener('webkitfullscreenchange', sync);
    return () => {
      document.removeEventListener('fullscreenchange', sync);
      document.removeEventListener('webkitfullscreenchange', sync);
    };
  }, []);

  async function toggleFullscreen() {
    const doc = document as FullscreenDoc;
    const root = document.documentElement as FullscreenEl;
    try {
      if (doc.fullscreenElement || doc.webkitFullscreenElement) {
        await (doc.exitFullscreen?.() ?? doc.webkitExitFullscreen?.());
      } else {
        await (root.requestFullscreen?.() ?? root.webkitRequestFullscreen?.());
      }
    } catch {
      // Ignore browser fullscreen rejections silently.
    }
  }

  function showReaction(animal: Animal, kind: ReactionKind) {
    const existing = reactionTimersRef.current[animal];
    if (existing) window.clearTimeout(existing);
    reactionIdRef.current += 1;
    const id = reactionIdRef.current;
    setReactions((prev) => ({ ...prev, [animal]: { id, kind } }));
    reactionTimersRef.current[animal] = window.setTimeout(() => {
      setReactions((prev) => {
        if (prev[animal]?.id !== id) return prev;
        const next = { ...prev };
        delete next[animal];
        return next;
      });
    }, 2200);
  }

  function warmPhaseAudio(phase: number) {
    if (phase >= 1) {
      audio.preload(PHASE_PRELOAD_IDS[2] ?? []);
    }
  }

  function say(text: string) {
    setFeedback(text);
    audio.speak(text);
    audio.setAmbient(state.phase === 1 || state.phase === 2 ? state.weather : 'none');
  }

  function sayChoice(choice: VoiceChoice, animal?: Animal) {
    setFeedback(choice.message);
    audio.speakById(choice.id, { restart: true });
    audio.setAmbient(state.phase === 1 || state.phase === 2 ? state.weather : 'none');
    if (choice.cue === 'basket') setBasketPulseNonce((n) => n + 1);
    if (choice.cue === 'camera') setCameraPulseNonce((n) => n + 1);
    if (
      animal &&
      (choice.cue === 'craving' ||
        choice.cue === 'hearts' ||
        choice.cue === 'music' ||
        choice.cue === 'sparkle')
    ) {
      showReaction(animal, choice.cue);
    }
  }

  function act(action: PicnicAction) {
    dispatch(action);
    audio.chime();
    warmPhaseAudio(state.phase);
    if (action.type === 'WEATHER') {
      say(
        action.weather === 'rain'
          ? '滴答滴答，下小雨啦。撑起伞，也可以一起野餐。'
          : '太阳出来啦！小花也抬起了头。',
      );
      audio.setAmbient(state.phase === 1 || state.phase === 2 ? action.weather : 'none');
    }
    if (action.type === 'BLANKET') say(`带上${blanketNames[action.blanket]}的小毯子，真好看！`);
  }

  function onFood(food: Food) {
    audio.chime();
    if (state.phase === 0) {
      dispatch({ type: 'PACK', food });
      say(
        state.packed.includes(food)
          ? `${foodNames[food]}先留在这里。还想带什么呢？`
          : `${foodNames[food]}装好啦！还想带什么呢？`,
      );
    } else {
      warmPhaseAudio(2);
      dispatch({ type: 'SELECT', food });
      setBasketOpen(false);
      setBasketPulseNonce((n) => n + 1);
      say(
        state.selected === food
          ? '没关系，再挑一样喜欢的吧。'
          : `想把${foodNames[food]}分享给谁呢？点点小动物吧。`,
      );
    }
  }

  function onBasketTap() {
    audio.chime();
    if (state.phase === 0) {
      say(
        state.packed.length > 0
          ? '野餐篮装得满满的，可以出发去森林啦！'
          : '野餐篮还是空空的，挑些好吃的装进来吧！',
      );
      return;
    }
    if (state.phase === 2) {
      warmPhaseAudio(2);
      audio.playSfx('basket');
      const hasRemaining = state.packed.some(
        (food) => !state.served.some((item) => item.food === food),
      );
      setBasketOpen(true);
      say(hasRemaining ? '打开野餐篮，看看带了什么好吃的吧！' : '野餐篮空啦，好朋友都吃得饱饱的！');
    }
  }

  const performFeed = useCallback(
    (animal: Animal, food: Food, playPuppet = false) => {
      dispatch({ type: 'FEED', animal });
      audio.chime();
      audio.playSfx(food === 'water' ? 'drink' : 'eat');
      if (playPuppet) {
        puppets.current[animal]?.play(food === favorites[animal] ? 'onEatFavorite' : 'onEatNormal');
      }
      warmPhaseAudio(2);
      sayChoice(pickFeedVoice(animal, food), animal);
    },
    [audio, dispatch],
  );

  function onAnimal(animal: Animal, zone: TouchZone) {
    warmPhaseAudio(state.phase);
    if (state.phase === 2 && state.selected) {
      performFeed(animal, state.selected, false);
      return;
    }
    if (state.phase === 2 && zone === 'feet') {
      audio.playSfx('giggle');
    } else if (state.phase === 2 && zone === 'special') {
      audio.playSfx(animal === 'bear' ? 'boop' : animal === 'rabbit' ? 'earFlop' : 'tailWhoosh');
    }
    const choice = pickAnimalReaction(animal, zone, state, trackerRef.current);
    sayChoice(choice, state.phase === 2 ? animal : undefined);
  }

  function onDiscover(item: Discovery) {
    dispatch({ type: 'DISCOVER', item });
    audio.chime();
    warmPhaseAudio(state.phase);
    sayChoice(pickDiscoveryReaction(item, state.phase));
  }

  function onUmbrellaTap() {
    audio.playSfx('umbrella');
    warmPhaseAudio(2);
    sayChoice({
      id: 'umbrella-tap',
      message: '雨点落在大伞上，发出叮咚叮咚的好听声音！',
    });
  }

  function startFoodDrag(food: Food, x: number, y: number, fromModal: boolean) {
    if (state.phase !== 2) return;
    warmPhaseAudio(2);
    if (fromModal) {
      setBasketOpen(false);
    }
    if (state.selected !== food) {
      dispatch({ type: 'SELECT', food });
      audio.chime();
    }
    setDraggedFood({ food, x, y });
    stageRef.current?.lookAt(x, y, { touch: true });
  }

  useEffect(() => {
    if (!draggedFood) return;
    const activeFood = draggedFood.food;

    const findAnimalAtPoint = (clientX: number, clientY: number): Animal | null => {
      for (const animal of ANIMALS) {
        const el = document.querySelector<HTMLElement>(`.animal-${animal}`);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (
          clientX >= rect.left - 8 &&
          clientX <= rect.right + 8 &&
          clientY >= rect.top - 8 &&
          clientY <= rect.bottom + 8
        ) {
          return animal;
        }
      }
      return null;
    };

    const onMove = (event: PointerEvent) => {
      setDraggedFood({ food: activeFood, x: event.clientX, y: event.clientY });
      stageRef.current?.lookAt(event.clientX, event.clientY, { touch: true });
    };

    const onEnd = (event: PointerEvent) => {
      const targetAnimal = findAnimalAtPoint(event.clientX, event.clientY);
      setDraggedFood(null);
      if (targetAnimal) {
        performFeed(targetAnimal, activeFood, true);
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('pointercancel', onEnd);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onEnd);
      window.removeEventListener('pointercancel', onEnd);
    };
  }, [draggedFood?.food, performFeed]);

  function move(type: 'NEXT' | 'BACK' | 'RESET') {
    if (type === 'NEXT' && state.phase === 2) {
      audio.playSfx('shutter');
      const unified = stageRef.current?.capturePhoto();
      setStagePhoto(unified);
      const photos: Portraits = {};
      for (const animal of ANIMALS) {
        const portrait = puppets.current[animal]?.snapshot();
        if (portrait) photos[animal] = portrait;
      }
      setPortraits(photos);
    }
    if (type === 'RESET') {
      setStagePhoto(undefined);
      setPortraits({});
      trackerRef.current.reset();
    }
    dispatch({ type });
    setBasketOpen(false);
    setDraggedFood(null);
    setFeedback('');
    audio.chime();
    const nextPhase =
      type === 'RESET'
        ? 0
        : type === 'NEXT'
          ? Math.min(3, state.phase + 1)
          : Math.max(0, state.phase - 1);
    warmPhaseAudio(nextPhase);
    audio.speak(chapters[nextPhase]!.prompt);
    audio.setAmbient(nextPhase === 1 || nextPhase === 2 ? state.weather : 'none');
  }

  async function savePhoto() {
    setSaving(true);
    try {
      const { exportMemory } = await import('./lib/exportMemory');
      await exportMemory(state, date, portraits, stagePhoto, childName);
      say('纪念照准备好啦！可以在下载的图片里找到它。');
    } catch (error) {
      say(error instanceof Error ? error.message : '纪念照暂时没有保存成功，请再试一次。');
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmName(rawName: string) {
    const result = await confirmName(rawName);
    if (!result.ok) return;
    audio.chime();
    setFeedback('');
    const greetingId = state.phase === 3 ? 'chapter-3' : 'chapter-0';
    // Speak immediately inside/following user confirmation; VoicePlayer falls back to local MP3 if needed.
    window.setTimeout(() => {
      audio.speakById(greetingId, { restart: true });
      const ids = PHASE_PRELOAD_IDS[state.phase] ?? [];
      audio.preload(ids.slice(0, 6));
    }, 0);
  }

  const canContinue =
    state.phase === 0
      ? state.packed.length > 0
      : state.phase === 2
        ? state.served.length > 0
        : true;

  const remainingFoodsCount = state.packed.filter(
    (food) => !state.served.some((item) => item.food === food),
  ).length;
  const cameraEncouraged =
    state.phase === 2 && remainingFoodsCount === 0 && state.served.length > 0;

  return (
    <div className="app-shell">
      <header className="site-header">
        <button
          type="button"
          className="brand brand-button"
          onClick={openNameModal}
          aria-label={`修改宝贝名字（当前：${childName}）`}
          title="点击修改宝贝名字"
        >
          <span className="brand-mark">
            <Sprout />
          </span>
          <div>
            <span className="brand-name">{`${childName}的小世界`}</span>
          </div>
          <span className="brand-edit-tag" aria-hidden="true">
            改名
          </span>
        </button>
        <div className="header-actions">
          {canFullscreen && (
            <button
              type="button"
              className="sound-toggle fullscreen-toggle"
              onClick={() => void toggleFullscreen()}
              aria-label={fullscreen ? '退出全屏' : '全屏游玩'}
              aria-pressed={fullscreen}
              title={fullscreen ? '退出全屏' : '全屏游玩'}
            >
              <Icon name={fullscreen ? 'compress' : 'expand'} />
            </button>
          )}
          <button
            className="sound-toggle"
            onClick={audio.toggle}
            aria-label={audio.enabled ? '关闭声音' : '开启声音'}
            aria-pressed={audio.enabled}
          >
            <Icon name={audio.enabled ? 'sound' : 'mute'} />
          </button>
        </div>
      </header>
      <main>
        <section className="sr-only">
          <div className="intro-copy">
            <h1 ref={heading} tabIndex={-1}>
              {chapter.label}
            </h1>
          </div>
        </section>
        <div className="play-stage">
          {state.phase === 3 && (
            <section className="memory-section" aria-label="野餐纪念照">
              <div className="memory-picture">
                <span className="paper-tape" />
                <MemoryCard
                  portraits={portraits}
                  stagePhoto={stagePhoto}
                  state={state}
                  date={date}
                  childName={childName}
                />
              </div>
              <div className="memory-copy">
                <button
                  className="picture-button save-picture"
                  onClick={() => void savePhoto()}
                  disabled={saving}
                  aria-label={saving ? '正在准备' : '保存纪念照'}
                  aria-busy={saving}
                  title="保存纪念照"
                >
                  <JourneyArt phase={3} />
                  <Icon name="download" />
                </button>
                <p className="photo-feedback" role="status">
                  {formatChildText(feedback || '挥挥手，我们下次再见！', childName)}
                </p>
              </div>
            </section>
          )}
          <PicnicScene
            puppets={puppets.current}
            stageRef={stageRef}
            hidden={state.phase === 3}
            state={state}
            message={message}
            basketOpen={state.phase === 2 && basketOpen}
            speakingAnimal={speakingAnimal}
            basketPulseNonce={basketPulseNonce}
            reactions={reactions}
            draggedFood={draggedFood}
            onStartDragHeld={(food, x, y) => startFoodDrag(food, x, y, false)}
            onUmbrellaTap={onUmbrellaTap}
            onFlybyStart={playFlyby}
            onFlybyEnd={stopFlyby}
            onFlybyTap={onFlybyTap}
            onAction={act}
            onAnimal={onAnimal}
            onDiscover={onDiscover}
            onBasketTap={onBasketTap}
            onFood={onFood}
          />
          {state.phase === 0 && <FoodTray state={state} onFood={onFood} />}
          <BasketModal
            open={state.phase === 2 && basketOpen}
            state={state}
            onSelect={onFood}
            onDragStartFood={(food, x, y) => startFoodDrag(food, x, y, true)}
            onClose={closeBasket}
          />
          <NameModal
            open={nameModalOpen}
            currentName={childName}
            isFirstVisit={needsSetup}
            submitting={nameSubmitting}
            error={nameError}
            onConfirm={handleConfirmName}
            onUseDefault={useDefaultName}
            onClose={closeNameModal}
          />
          {draggedFood && (
            <div
              className="food-drag-ghost"
              style={{ left: draggedFood.x, top: draggedFood.y }}
              aria-hidden="true"
            >
              <FoodArt food={draggedFood.food} shadow={false} />
            </div>
          )}
        </div>
        <div className="journey-actions">
          <div className="journey-secondary">
            {state.phase > 0 && (
              <button
                className="picture-button picture-back"
                onClick={() => move('BACK')}
                aria-label={state.phase === 3 ? '再坐一会儿' : '回去看看'}
                title={state.phase === 3 ? '再坐一会儿' : '回去看看'}
              >
                <Icon name="back" />
                <JourneyArt phase={(state.phase - 1) as 0 | 1 | 2} />
              </button>
            )}
          </div>
          <div className="next-action">
            <motion.button
              key={`next-${cameraPulseNonce}`}
              className={`picture-button picture-next ${cameraEncouraged ? 'camera-ready-glow' : ''} ${cameraPulseNonce > 0 ? 'camera-pulsing' : ''}`}
              disabled={!canContinue}
              aria-label={chapter.next}
              title={chapter.next}
              onClick={() => move(state.phase === 3 ? 'RESET' : 'NEXT')}
              whileTap={{ scale: 0.96 }}
            >
              <JourneyArt phase={state.phase === 3 ? 0 : ((state.phase + 1) as 1 | 2 | 3)} />
              <Icon name={state.phase === 3 ? 'refresh' : state.phase === 2 ? 'camera' : 'arrow'} />
            </motion.button>
          </div>
        </div>
      </main>
    </div>
  );
}
