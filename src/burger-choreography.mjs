const smooth = (start, end, value) => {
  const t = Math.max(0, Math.min(1, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
};

export const layers = [
  { name: 'Sesame bun', rest: .49, spread: 2.61, label: .26 },
  { name: 'Leaf lettuce', rest: .30, spread: 1.76, label: .03 },
  { name: 'Tomato', rest: .155, spread: .86, label: 0 },
  { name: 'Melted cheese', rest: .025, spread: -.08, label: 0 },
  { name: 'Smashed beef', rest: -.19, spread: -1.14, label: 0 },
  { name: 'Toasted bun', rest: -.49, spread: -2.24, label: -.13 },
];

const STACK_DURATION = .585;
const HEEL_BOTTOM = layers.at(-1).rest - .355;
export const SERVING_PAPER_Y = HEEL_BOTTOM - .007;
export const LINER_HEIGHT = .105;
export const CARTON_HEIGHT = 2.48;
export const PACKING_PREVIEW = .688;
export const BURGER_BAY = -1.73;
export const COMBO_BAYS = [
  { x: .56, z: 1.17, entry: -.32, start: .747, end: .793 },
  { x: .63, z: -.94, entry: .19, start: .766, end: .823 },
  { x: 2.27, z: .43, entry: .57, start: .787, end: .844 },
];

export function layerAmount(progress, index) {
  const stagger = index * .018;
  const stackProgress = progress / STACK_DURATION;
  return smooth(.302 + stagger, .489 + stagger, stackProgress)
    * (1 - smooth(.74 - stagger * .65, .965 - stagger * .65, stackProgress));
}

export function studioAmount(progress) {
  return smooth(.035, .125, progress);
}

export function paperLift(progress) {
  return .29 * smooth(.062, .16, progress) * (1 - studioWipe(progress));
}

export function paperDeparture(progress) {
  return smooth(.143, .211, progress);
}

export function studioWipe(progress) {
  return smooth(.17, .27, progress);
}

export function cameraAmount(progress) {
  return smooth(.115, .282, progress) * (1 - smooth(.432, .59, progress));
}

export function labelAmount(amount) {
  return smooth(.58, .94, amount);
}

export function packingAmount(progress) {
  return smooth(.585, .687, progress);
}

export function sideAmount(progress, index) {
  const { start, end } = COMBO_BAYS[index];
  return smooth(start, end, progress);
}

export function packingPose(progress) {
  const arrival = packingAmount(progress);
  const close = smooth(.855, .958, progress);
  const cartonY = -1.84 - 1.55 * (1 - arrival) + .18 * close;
  const cartonZ = -1.3 * (1 - arrival);
  const descent = smooth(.707, .764, progress);
  const raised = cartonY + LINER_HEIGHT - HEEL_BOTTOM + .012 + (CARTON_HEIGHT + .52) * (1 - descent);
  return {
    arrival,
    close,
    cartonY,
    cartonZ,
    cartonYaw: .35 * arrival - .37 * close,
    burgerOffset: raised * smooth(.591, .687, progress),
    dock: smooth(.650, .703, progress),
    lidAngle: (-1.85 - .38 * arrival) * (1 - close),
  };
}
