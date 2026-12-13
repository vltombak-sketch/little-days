import harbor from '../materials/login-photos/harbor-boats.jpg';
import coast from '../materials/login-photos/coastal-walk.jpg';
import meadow from '../materials/login-photos/meadow-run.jpg';
import cafe from '../materials/login-photos/cafe-afternoon.jpg';
import sailing from '../materials/login-photos/sailing.jpg';
import cliff from '../materials/login-photos/cliff-rest.jpg';
import grass from '../materials/login-photos/grass-touch.jpg';
import rain from '../materials/constellation-photos/garden-in-rain.webp';
import museum from '../materials/constellation-photos/museum-visit.webp';
import sunset from '../materials/constellation-photos/mountain-sunset.webp';
import flowers from '../materials/constellation-photos/flowers-on-car.webp';

const photos = [harbor, meadow, cafe, coast, sailing, cliff];
const placements = [
  {x: 22, y: 27, arcX: -28, arcY: -24, angle: -13, scale: 1.08, depth: 1, ratio: '4/5'},
  {x: 48, y: 13, arcX: -3, arcY: -35, angle: 6, scale: .72, depth: .3, ratio: '5/4'},
  {x: 77, y: 24, arcX: 29, arcY: -23, angle: 11, scale: .92, depth: .75, ratio: '5/4'},
  {x: 16, y: 66, arcX: -37, arcY: 12, angle: 8, scale: .77, depth: .45, ratio: '5/4'},
  {x: 83, y: 65, arcX: 34, arcY: 19, angle: -9, scale: 1.02, depth: .9, ratio: '4/5'},
  {x: 55, y: 82, arcX: 7, arcY: 35, angle: -6, scale: .8, depth: .6, ratio: '5/4'},
];

export const motionPhotos = placements.map((placement, index) => ({
  src: photos[index],
  style: photoStyle(placement, index),
}));

const constellationPlacements = [
  {src: harbor, x: 16, y: 25, width: 1.63, angle: -11, scale: 1.04, depth: 1, compact: [23, 22]},
  {src: meadow, x: 35, y: 13, width: .78, angle: 6, scale: .72, depth: .3, compact: [49, 13]},
  {src: cafe, x: 77, y: 17, width: 1.14, angle: 10, scale: .9, depth: .75, compact: [77, 26]},
  {src: coast, x: 10, y: 48, width: .72, angle: 7, scale: .78, depth: .45},
  {src: sailing, x: 88, y: 34, width: 1.07, angle: -9, scale: .95, depth: .9},
  {src: rain, x: 14, y: 77, width: 1.68, angle: -8, scale: .83, depth: .82, compact: [19, 82]},
  {src: museum, x: 32, y: 85, width: 1.19, angle: 8, scale: .59, depth: .4},
  {src: cliff, x: 53, y: 86, width: 1.09, angle: -6, scale: .75, depth: .6, compact: [45, 87]},
  {src: sunset, x: 79, y: 80, width: 1.65, angle: 5, scale: .88, depth: .7, compact: [77, 80]},
  {src: flowers, x: 91, y: 66, width: .71, angle: -7, scale: .65, depth: .52},
  {src: grass, x: 55, y: 17, width: 1.06, angle: -5, scale: .88, depth: .62, delay: 57},
];

export const constellationPhotos = constellationPlacements.map((photo, index) => ({
  src: photo.src,
  compact: Boolean(photo.compact),
  style: {
    '--x': photo.x + '%', '--y': photo.y + '%',
    '--compact-x': photo.compact ? photo.compact[0] + '%' : undefined,
    '--compact-y': photo.compact ? photo.compact[1] + '%' : undefined,
    '--angle': photo.angle + 'deg', '--scale': photo.scale, '--depth': photo.depth,
    '--photo-width': photo.width,
    '--delay-reveal': (photo.delay ?? Math.round(index * 275 / 9)) + 'ms',
  },
}));

function photoStyle(placement, index) {
  return {
    '--x': placement.x + '%', '--y': placement.y + '%',
    '--arc-x': placement.arcX, '--arc-y': placement.arcY,
    '--angle': placement.angle + 'deg', '--scale': placement.scale, '--depth': placement.depth,
    '--ratio': placement.ratio, '--delay-orbit': index * 30 + 'ms',
    '--delay-reveal': index * 55 + 'ms',
    '--stack-x': (index - 2.5) * 5 + 'px',
    '--stack-angle': (index - 2.5) * 8 + 'deg',
  };
}
