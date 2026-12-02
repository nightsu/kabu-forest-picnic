import type { Discovery } from '../game/model';
import { ButterflyArt, FrogArt, OwlArt } from './SvgArtwork';

export function DiscoveryFriend({ item, playCount }: { item: Discovery; playCount: number }) {
  const playing = playCount > 0;
  return (
    <span
      key={playCount}
      className={`friend-actor friend-${item} ${playing ? 'responding' : ''} ${playCount === 1 ? 'first-play' : ''}`}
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
