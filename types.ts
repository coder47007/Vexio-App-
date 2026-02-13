export interface Song {
  id: string;
  title: string;
  artist: string;
  album?: string;
  coverUrl?: string;
  duration?: number; // in seconds
  source: 'local' | 'youtube';
  url: string; // Blob URL for local, Video ID for YouTube
  file?: File; // Keep reference for local files if needed
}

export interface Playlist {
  id: string;
  name: string;
  songs: Song[];
  coverUrl?: string;
}

export interface PlayerState {
  currentSong: Song | null;
  isPlaying: boolean;
  volume: number;
  progress: number; // 0 to 100 or seconds
  duration: number;
  isShuffle: boolean;
  isRepeat: boolean;
}

export enum View {
  HOME = 'HOME',
  SEARCH = 'SEARCH',
  LIBRARY = 'LIBRARY',
  LIKED = 'LIKED',
  CONVERTER = 'CONVERTER',
}