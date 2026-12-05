import { useEffect, useState } from 'react';
import type { Discovery } from '../game/model';
import { ButterflyArt, FrogArt, OwlArt } from './SvgArtwork';

export function DiscoveryFriend({ item, playCount }: { item: Discovery; playCount: number }) {
  const [settledCount, setSettledCount] = useState(0);
  const playing = playCount > settledCount;

  useEffect(() => {
    if (playCount <= settledCount) return;
    const durationMs = item === 'butterfly' ? 2900 : 1500;
    const timer = window.setTimeout(() => {
      setSettledCount(playCount);
    }, durationMs);
    return () => window.clearTimeout(timer);
  }, [playCount, settledCount, item]);

  return (
    <span
      key={playing ? playCount : 'idle'}
      className={`friend-actor friend-${item} ${playing ? 'responding' : ''} ${playing && playCount === 1 ? 'first-play' : ''}`}
      aria-hidden="true"
    >
      {item === 'frog' && (
        <>
          <span className="friend-shadow" />
          <span className="frog-ripple" />
        </>
      )}
      <span className={`friend-motion ${playing ? 'friend-playing' : ''}`}>
        {item === 'butterfly' ? (
          <ButterflyArt animated={playing} />
        ) : item === 'frog' ? (
          <FrogArt animated={playing} />
        ) : (
          <OwlArt animated={playing} />
        )}
      </span>
    </span>
  );
}
