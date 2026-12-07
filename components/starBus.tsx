export interface PortraitStarState {
  x: number;
  y: number;
  size: number;
  visible: boolean;
}

export interface RibbonGuideState {
  x: number;
  y: number;
  drawing: boolean;
  active: boolean;
}

export const starBus = {
  hidePortraitStar: false,
  portrait: {
    x: 0,
    y: 0,
    size: 100,
    visible: false,
  } as PortraitStarState,
  ribbon: {
    forward: { x: 0, y: 0, drawing: false, active: false } as RibbonGuideState,
    reverse: { x: 0, y: 0, drawing: false, active: false } as RibbonGuideState,
  },
};