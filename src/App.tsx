import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { animalNames, blanketNames, chapters, foodNames } from './game/content';
import type { Animal, Discovery, Food, PicnicAction } from './game/model';
import { ANIMALS, favorites } from './game/model';
import { usePicnic } from './hooks/usePicnic';
import { useAudio } from './hooks/useAudio';
import { FoodTray } from './components/FoodTray';
import { BasketModal } from './components/BasketModal';
import { PicnicScene, type TouchZone } from './components/PicnicScene';
import { MemoryCard } from './components/MemoryCard';
import { Icon, Sprout } from './components/Illustrations';
import { JourneyArt } from './components/JourneyArt';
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
  const puppets = useRef<Puppets>({});
  const stageRef = useRef<StageController | null>(null);
  const [portraits, setPortraits] = useState<Portraits>({});
  const [stagePhoto, setStagePhoto] = useState<string | undefined>(undefined);
  const audio = useAudio();
  const [feedback, setFeedback] = useState('');
  const [basketOpen, setBasketOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const closeBasket = useCallback(() => setBasketOpen(false), []);
  const [fullscreen, setFullscreen] = useState(false);
  const [canFullscreen, setCanFullscreen] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const chapter = chapters[state.phase];
  const message = feedback || chapter.prompt;
  const date = new Intl.DateTimeFormat('sv-SE').format(new Date()).replaceAll('-', '.');
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [state.phase]);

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

  function say(text: string) {
    setFeedback(text);
    audio.speak(text);
  }

  function act(action: PicnicAction) {
    dispatch(action);
    audio.chime();
    if (action.type === 'WEATHER')
      say(
        action.weather === 'rain'
          ? '滴答滴答，下小雨啦。撑起伞，也可以一起野餐。'
          : '太阳出来啦！小花也抬起了头。',
      );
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
      dispatch({ type: 'SELECT', food });
      setBasketOpen(false);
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
      const hasRemaining = state.packed.some(
        (food) => !state.served.some((item) => item.food === food),
      );
      setBasketOpen(true);
      say(hasRemaining ? '打开野餐篮，看看带了什么好吃的吧！' : '野餐篮空啦，好朋友都吃得饱饱的！');
    }
  }

  function onAnimal(animal: Animal, zone: TouchZone) {
    if (state.phase === 2 && state.selected) {
      const food = state.selected;
      dispatch({ type: 'FEED', animal });
      audio.chime();
      if (food === 'water') {
        say(`${animalNames[animal]}咕嘟咕嘟喝了水：谢谢卡布，真舒服！`);
      } else if (food === favorites[animal]) {
        const favoriteWords: Record<Animal, string> = {
          rabbit: '哇，是我最喜欢的胡萝卜！啊呜，谢谢卡布！',
          bear: '哇，是我最喜欢的草莓！甜甜的，谢谢卡布！',
          squirrel: '哇，是我最喜欢的香蕉！太开心啦，谢谢卡布！',
        };
        say(favoriteWords[animal]);
      } else {
        say(`${animalNames[animal]}吃到了${foodNames[food]}：啊呜，谢谢卡布！`);
      }
      return;
    }
    if (zone === 'feet') {
      const tickleWords: Record<Animal, string> = {
        rabbit: '哈哈哈，脚底好痒好痒呀！',
        bear: '哎呀呀，脚底好痒好痒，快停下哈哈！',
        squirrel: '咯咯咯，别挠我的小脚丫，好痒呀！',
      };
      say(tickleWords[animal]);
      return;
    }
    if (zone === 'head') {
      const patWords: Record<Animal, string> = {
        rabbit: '嘿嘿，摸摸长耳朵好舒服呀！',
        bear: '嗯，摸摸头，暖洋洋的！',
        squirrel: '哇，轻轻摸，别弄乱我的小毛毛啦！',
      };
      say(patWords[animal]);
      return;
    }
    if (zone === 'belly') {
      const bellyWords: Record<Animal, string> = {
        rabbit: '哎呀，我的小肚子软绵绵的！',
        bear: '咕噜噜，小肚子有点饿啦！',
        squirrel: '嘿嘿，小肚子里装满了开心！',
      };
      say(bellyWords[animal]);
      return;
    }
    say(
      state.phase === 0
        ? `我是${animalNames[animal]}。卡布，我在森林等你哦！`
        : state.phase === 3
          ? `${animalNames[animal]}挥挥手：下次再一起玩吧！`
          : `我是${animalNames[animal]}，想和你一起野餐。先点一样食物吧！`,
    );
  }

  function onDiscover(item: Discovery) {
    dispatch({ type: 'DISCOVER', item });
    audio.chime();
    const words: Record<Discovery, string> = {
      butterfly: '蝴蝶飞出来啦！扑扇扑扇，你好，卡布。',
      frog: '呱，呱！小青蛙跳上了荷叶，和你打招呼。',
      owl: '咕咕，咕咕！小猫头鹰从树洞里探出头，和你打招呼。',
    };
    say(words[item]);
  }

  function move(type: 'NEXT' | 'BACK' | 'RESET') {
    if (type === 'NEXT' && state.phase === 2) {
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
    }
    dispatch({ type });
    setBasketOpen(false);
    setFeedback('');
    audio.chime();
    const nextPhase =
      type === 'RESET'
        ? 0
        : type === 'NEXT'
          ? Math.min(3, state.phase + 1)
          : Math.max(0, state.phase - 1);
    audio.speak(chapters[nextPhase]!.prompt);
  }

  async function savePhoto() {
    setSaving(true);
    try {
      const { exportMemory } = await import('./lib/exportMemory');
      await exportMemory(state, date, portraits, stagePhoto);
      say('纪念照准备好啦！可以在下载的图片里找到它。');
    } catch (error) {
      say(error instanceof Error ? error.message : '纪念照暂时没有保存成功，请再试一次。');
    } finally {
      setSaving(false);
    }
  }

  const canContinue =
    state.phase === 0
      ? state.packed.length > 0
      : state.phase === 2
        ? state.served.length > 0
        : true;

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="brand">
          <span className="brand-mark">
            <Sprout />
          </span>
          <div>
            <span className="brand-name">卡布的小世界</span>
          </div>
        </div>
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
                  {feedback || '挥挥手，我们下次再见！'}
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
            onClose={closeBasket}
          />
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
              className="picture-button picture-next"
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
