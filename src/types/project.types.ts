export const CONTAINER_COLORS = ['rust', 'teal', 'cobalt', 'mustard', 'cream', 'signal'] as const;
export type ContainerColor = (typeof CONTAINER_COLORS)[number];

export const CARGO_ART = ['candles', 'curve', 'pools', 'book'] as const;
export type CargoArt = (typeof CARGO_ART)[number];

/** x and y are percentages of the screenshot, so a callout stays put at any size. */
export interface Annotation {
  x: number;
  y: number;
  text: string;
}

export interface CargoStat {
  value: string;
  label: string;
}
