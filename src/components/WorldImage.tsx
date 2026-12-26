import { useState } from 'react';
import { Compass } from 'lucide-react';
import { WorldInfo } from '../types/game';
import { CultureWorldIllustration } from './CultureWorldIllustration';

interface WorldImageProps {
  world: WorldInfo;
  className?: string;
}

export function WorldImage({ world, className = '' }: WorldImageProps) {
  const [failed, setFailed] = useState(false);

  if (!world.imageUrl || failed) {
    if (world.id === 'culture_feast') {
      return <CultureWorldIllustration className={className} />;
    }
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-sky-600 via-emerald-600 to-amber-500 text-white ${className}`}
      >
        <Compass className="w-10 h-10 opacity-90" />
        <span className="font-display font-bold text-lg tracking-tight">{world.title}</span>
      </div>
    );
  }

  return (
    <img
      src={world.imageUrl}
      alt={`${world.title} blocky voxel world`}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}
