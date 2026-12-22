export type ChapterId =
  | 'intro'
  | 'act1'
  | 'act2'
  | 'act3'
  | 'act4'
  | 'act5'
  | 'act6'
  | 'music_choice'
  | 'freeroam';

export type MusicChoiceId = 'indigo_night' | 'up';

export type Act2Phase =
  | 'arrive_park'
  | 'search_shops'
  | 'return_and_pray'
  | 'phone_call'
  | 'run_to_melissa'
  | 'embrace_cutscene'
  | 'park_together';

export type ShopId = 'flower_shop' | 'corner_cafe' | 'park_kiosk';

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

export interface InteractableTarget {
  id: string;
  label: string;
  sublabel?: string;
  position: [number, number, number];
  radius: number;
  active: boolean;
  completed?: boolean;
  kind: 'bench' | 'shop' | 'pray' | 'melissa';
}

export interface StoryBeat {
  id: string;
  paragraphs: string[];
  mood?: 'night' | 'messages' | 'closeness' | 'secret' | 'rain' | 'mist' | 'lanterns' | 'letter' | 'dawn' | 'epilogue';
  highlight?: boolean;
  quote?: boolean;
}

export interface ChapterMeta {
  id: ChapterId;
  order: number;
  actLabel: string;
  title: string;
  subtitle: string;
  isInteractive3D?: boolean;
}
