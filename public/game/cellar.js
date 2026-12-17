import {
  T,
  PI,
  box,
  group,
  oval,
  cylinder,
  put,
  gold,
  wood,
  plank,
  red,
  pine,
  dark,
  fur,
  lamp,
  halo,
  batch,
} from './shapes.js';
import { lighting } from './world.js';
import { parcel } from './props.js';

export function cellarScene(plan) {
  const scene = new T.Scene();
  scene.background = new T.Color(0x191828);
  lighting(scene, true);
  const room = group(scene);
  const brick = [0x743932, 0x844237, 0x964d3b, 0x78352a];
  box(room, 0x523e3a, 0, -0.121, 0, 12, 0.238, 10);
  for (let i = 0; i < 13; i++) box(room, 0x715446, 0, -0.069, -4.622 + 0.768 * i, 11.91, 0.133, 0.741);
  for (let j = 0; j < 12; j++) {
    for (let i = 0; i < 13; i++)
      box(
        room,
        brick[(i * 7 + j) % 4],
        i - 6 + 0.48 * (j % 2),
        0.229 + j * 0.462,
        -4.971,
        0.984,
        0.448,
        0.24,
      );
    for (const s of [-1, 1]) box(room, brick[j % 4], s * 6, 0.228 + j * 0.462, 0, 0.238, 0.454, 10);
  }
  for (const x of [-5.83, -1.682, 2.086, 5.83]) box(room, wood, x, 2.421, -4.713, 0.259, 4.914, 0.264);
  box(room, wood, 0, 4.376, -4.71, 12.045, 0.282, 0.34);
  for (const y of [3.382, 3.829]) {
    cylinder(room, 0x31535c, 2.166, y, -4.474, 0.116, 0.116, 7.513, 12).rotation.z = PI / 2;
    for (const x of [-0.73, 1.41, 3.44, 5.38])
      cylinder(room, gold, x, y, -4.47, 0.144, 0.144, 0.146, 12).rotation.z = PI / 2;
  }
  const stairs = group(room, -3.26, 0, -1.57);
  for (let i = 0; i < 10; i++) {
    box(stairs, wood, 0, 0.159 * i, -0.31 * i, 2.499, 0.32 * i + 0.1, 0.35);
    box(stairs, plank, 0, 0.32 * i + 0.105, -0.31 * i, 2.55, 0.107, 0.362);
    for (const s of [-1, 1])
      if (i % 3 === 0) box(stairs, wood, s * 1.212, 0.32 * i + 0.65, -0.31 * i, 0.094, 1.218, 0.094);
  }
  for (const s of [-1, 1])
    box(stairs, plank, s * 1.212, 2.657, -1.396, 0.157, 0.146, 4.24).rotation.x = 0.801;
  box(stairs, lamp, 0, 3.94, -3.23, 2.491, 2.087, 0.155);
  halo(stairs, 0, 3.361, -3.1, 4, 0.683);
  const light = put(scene, new T.PointLight(0xffac3e, 14, 8), -3.27, 2.83, -3.3);
  for (const [x, z, a] of [
    [0.59, -2.695, PI / 2],
    [-5.207, 0.962, PI / 2],
    [3.794, -3.773, 0],
  ]) {
    const shelves = group(room, x, 0, z);
    shelves.rotation.y = a;
    for (const s of [-1, 1])
      for (const t of [-1, 1]) box(shelves, 0x1d3945, 1.363 * s, 1.571, 0.476 * t, 0.125, 3.137, 0.114);
    for (let i = 0; i < 4; i++) {
      box(shelves, plank, 0, 0.196 + i * 0.921, 0, 2.937, 0.137, 1.168);
      if (i === 3) continue;
      for (const s of [-1, 1]) {
        if ((i + s + 3) % 3 === 0) {
          const present = parcel(shelves, s > 0 ? pine : red);
          present.position.set(0.655 * s, 0.613 + i * 0.921, 0);
          present.scale.setScalar(0.847);
        } else {
          box(
            shelves,
            i % 2 ? 0xaa6238 : 0xbe8545,
            0.635 * s,
            0.606 + i * 0.921,
            0.031,
            1.037,
            0.696,
            0.914,
            0.049,
          );
          box(shelves, fur, 0.635 * s, 0.618 + i * 0.921, 0.046, 0.166, 0.697, 0.916);
        }
      }
    }
  }
  for (const x of [-3.26, -2.18]) {
    box(room, plank, x, 0.519, 2.62, 0.988, 1.016, 1.039);
    for (const s of [-1, 1])
      box(room, wood, x, 0.521, 3.152, 0.094, 1.243, 0.074).rotation.z = s * 0.783;
  }
  for (let i = 0; i < 4; i++) {
    const x = -0.474 + i * 0.426;
    box(room, [pine, red, gold, 0x185294][i], x, 0.167, 1.465, 0.381, 0.314, 0.296, 0.054);
    for (const k of [-0.12, 0.12]) oval(room, dark, x + k, 0.098, 1.62, 0.088);
  }
  put(scene, new T.PointLight(0xffce7b, 9, 8), 3, 2.369, 1.444);
  batch(room);
  return {
    scene,
    ...plan,
    update(dt, t) {
      light.intensity = 12 + 0.875 * Math.sin(t * 4);
    },
  };
}
