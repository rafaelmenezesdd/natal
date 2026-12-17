import {
  T,
  PI,
  group,
  box,
  oval,
  cylinder,
  ring,
  star,
  put,
  halo,
  lamp,
  wood,
  plank,
  fur,
  gold,
  pine,
  dark,
  red,
  batch,
} from './shapes.js';
import { nursery } from './house.js';
import { cellarScene } from './cellar.js';
import { lighting, inside } from './world.js';
import { roomPlan, lift, lobbyExit } from './dispatch.js';
import { fir } from './props.js';
import { signBook } from './architecture.js';

export function cityRoom(variant, style) {
  const plan = roomPlan(variant);
  if (variant === 'bedroom') return nursery(plan, style, lighting);
  if (variant === 'cellar') return cellarScene(plan);
  if (variant !== 'lobby') return inside(style, variant, plan);
  const scene = new T.Scene();
  const signs = signBook();
  scene.background = new T.Color(0x192438);
  lighting(scene, true);
  const hall = group(scene);
  for (let i = 0; i < 12; i++)
    for (let j = 0; j < 10; j++)
      box(hall, (i + j) % 2 ? 0xb6a78e : 0xf0d7b2, i - 5.5, -0.117, j - 4.5, 0.995, 0.233, 0.995);
  box(hall, 0x244344, 0, 3, -5, 12, 6, 0.241);
  for (const s of [-1, 1]) {
    box(hall, 0x25444a, s * 6, 3, 0, 0.24, 6, 10);
    box(hall, gold, s * 5.82, 1.514, 0, 0.13, 0.087, 10);
    for (let i = -2; i <= 2; i++) box(hall, wood, s * 5.794, 2.5, i * 2, 0.215, 5, 0.127);
    const chair = group(hall, s * 4.996, 0, 1.457);
    box(chair, 0x843e43, 0, 0.471, 0, 1.245, 0.769, 2.818, 0.173);
    box(chair, 0x843e43, s * 0.51, 1.145, 0, 0.364, 1.157, 2.814, 0.171);
    for (const side of [-1, 1]) box(chair, 0xb75843, 0, 0.775, side * 1.311, 1.197, 0.893, 0.319, 0.129);
  }
  for (const x of [-5.63, -4.472, -1.031, 1.998, 4.799, 5.63]) {
    box(hall, plank, x, 2.63, -4.79, 0.241, 5.244, 0.32);
    box(hall, gold, x, 2.627, -4.61, 0.057, 5.243, 0.042);
  }
  box(hall, gold, 0, 4.497, -4.745, 12, 0.132, 0.213);
  box(hall, red, 0, 0.011, -1, 8.94, 0.022, 3.322);
  for (const s of [-1, 1]) box(hall, gold, 0, 0.025, -1 + s * 1.516, 8.763, 0.022, 0.041);
  const elevator = group(hall, lift[0], 0, -4.661);
  box(elevator, gold, 0, 1.832, 0, 3.134, 3.714, 0.183);
  box(elevator, 0x112640, 0, 1.748, 0.121, 2.891, 3.473, 0.161);
  for (const s of [-1, 1]) {
    box(elevator, 0x7794aa, s * 0.697, 1.706, 0.247, 1.354, 3.391, 0.159);
    box(elevator, 0x94a9bb, s * 0.718, 1.706, 0.34, 0.716, 3.391, 0.047);
    box(elevator, gold, s * 0.59, 1.64, 0.376, 0.075, 3.286, 0.059);
    box(elevator, dark, s * 0.697, 1.32, 0.391, 1.366, 0.084, 0.073);
  }
  box(elevator, gold, 1.864, 1.423, 0.213, 0.481, 0.867, 0.192, 0.067);
  oval(elevator, lamp, 1.866, 1.487, 0.347, 0.136);
  signs.sign(elevator, 'ELEVADOR', 0, 4.052, 0.233, 3.188, 0.591, 'street');
  const exit = group(hall, lobbyExit[0], 0, -4.59);
  box(exit, wood, 0, 1.792, -0.136, 2.312, 3.601, 0.331, 0.081);
  box(exit, red, 0, 1.746, 0.069, 2.039, 3.446, 0.182, 0.062);
  ring(exit, pine, 0, 2.262, 0.208, 0.44, 0.114);
  star(exit, gold, 0, 2.259, 0.288, 0.222);
  oval(exit, gold, 0.68, 1.232, 0.209, 0.132);
  signs.sign(exit, 'SAÍDA', 0, 4.014, 0.163, 2.083, 0.582, 'street');
  fir(hall, 0.639, -3.753, 3.673, true, true);
  put(scene, new T.PointLight(0xffae58, 9, 7), 0.7, 2, -2.6);
  for (const s of [-1, 1]) {
    cylinder(hall, lamp, s * 4.49, 3.529, -4.54, 0.116, 0.284, 0.451);
    halo(hall, s * 4.49, 3.522, -4.191, 1.91, 0.8);
  }
  signs.finish(scene);
  batch(hall);
  return { scene, ...plan, update() {} };
}
