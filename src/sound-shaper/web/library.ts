// THE WEBSITE'S OWN: the player's library is Juan's songs (lib/likes).
export type Sound = {
  id: string;
  name: string;
  artist: string;
  audioUrl: string;
  /** Known before it is loaded, in seconds. */
  seconds: number;
  cover?: string;
};
