export type GoodPartLayer = 'article' | 'browse' | 'play';
export interface GoodPartDetail {
  layer: GoodPartLayer; time: number; title?: string;
  from?: GoodPartLayer; reason?: 'data' | 'film' | 'range'; code?: number;
}
export interface GoodPartElement extends HTMLElement {
  readonly layer: GoodPartLayer;
  readonly currentTime: number;
  go(layer: GoodPartLayer, seconds?: number): void;
}
export interface GoodPartConstructor {
  new (): GoodPartElement;
  readonly version: string;
  words: Record<string, Record<string, string>>;
}
type GoodPartEvent = CustomEvent<GoodPartDetail>;
declare global {
  interface HTMLElementTagNameMap { 'good-part': GoodPartElement }
  interface HTMLElementEventMap {
    'gp-layer': GoodPartEvent; 'gp-play': GoodPartEvent; 'gp-pause': GoodPartEvent;
    'gp-ended': GoodPartEvent; 'gp-error': GoodPartEvent;
  }
}
