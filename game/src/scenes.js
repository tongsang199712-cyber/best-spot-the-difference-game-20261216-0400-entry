// Lantern Market — the six market scenes and their 57 hidden differences.
// Positions are scene-local (600x520); draw.js renders each difference by
// consulting this table, so panels A and B differ only where a diff says so.

function diff(id, x, y, r, kind, label, foundText) {
  return { id, x, y, r, kind, label, foundText };
}

export const SCENES = [
  {
    id: 's1',
    name: 'Lantern Stall',
    difficulty: 1,
    timeLimit: 135,
    blurb: 'Five lanterns, one sleepy vendor.',
    diffs: [
      diff('s1-1', 300, 92, 34, 'recolor', 'top lantern colour', 'the top lantern turned teal'),
      diff('s1-2', 86, 388, 34, 'count', 'crate stack', 'a crate went missing'),
      diff('s1-3', 238, 262, 34, 'remove', 'vendor hat', "the vendor lost his hat"),
      diff('s1-4', 404, 58, 34, 'remove', 'string-light bulb', 'a string-light bulb went dark'),
      diff('s1-5', 512, 178, 34, 'glyph', 'banner mark', 'the banner mark became a star'),
      diff('s1-6', 492, 452, 34, 'add', 'paper scrap', 'a paper scrap appeared'),
      diff('s1-7', 540, 70, 34, 'resize', 'moon', 'the moon shrank'),
      diff('s1-8', 168, 216, 30, 'recolor', 'side lantern', 'a side lantern turned green'),
      diff('s1-9', 150, 362, 30, 'recolor', 'counter cup', 'the counter cup turned teal'),
    ],
  },
  {
    id: 's2',
    name: 'Dumpling Cart',
    difficulty: 2,
    timeLimit: 145,
    blurb: 'Steam, bamboo and one proud cat.',
    diffs: [
      diff('s2-1', 196, 240, 34, 'count', 'steamer tiers', 'a steamer tier vanished'),
      diff('s2-2', 452, 356, 34, 'move', 'cat tail', "the cat's tail curled the other way"),
      diff('s2-3', 512, 168, 34, 'pattern', 'menu dots', 'a menu dot disappeared'),
      diff('s2-4', 330, 150, 34, 'remove', 'hanging ladle', 'the ladle is gone'),
      diff('s2-5', 300, 330, 34, 'recolor', 'counter bowl', 'the bowl turned green'),
      diff('s2-6', 196, 120, 34, 'remove', 'steam curl', 'a curl of steam faded'),
      diff('s2-7', 430, 430, 34, 'add', 'stool stripe', 'the stool grew a stripe'),
      diff('s2-8', 389, 294, 30, 'count', 'dumpling tray', 'a dumpling vanished'),
      diff('s2-9', 540, 262, 30, 'recolor', 'side lantern', 'the side lantern turned teal'),
    ],
  },
  {
    id: 's3',
    name: 'Tea & Sweets Stand',
    difficulty: 3,
    timeLimit: 165,
    blurb: 'Candy jars and a very serious scale.',
    diffs: [
      diff('s3-1', 300, 84, 34, 'count', 'awning scallops', 'the awning lost a scallop'),
      diff('s3-2', 300, 286, 34, 'move', 'teapot spout', 'the teapot spout drooped'),
      diff('s3-3', 130, 300, 34, 'recolor', 'candy jar', 'the sweets turned orange'),
      diff('s3-4', 470, 210, 34, 'remove', 'price tag', 'the price tag fell off'),
      diff('s3-5', 452, 330, 34, 'add', 'scale weight', 'a weight landed on the scale'),
      diff('s3-6', 368, 392, 34, 'count', 'cup row', 'an extra cup joined the row'),
      diff('s3-7', 84, 150, 34, 'recolor', 'window light', 'a window went cold'),
      diff('s3-8', 196, 252, 30, 'resize', 'jar lid knob', 'the jar knob grew'),
      diff('s3-9', 438, 436, 30, 'recolor', 'potted flower', 'a potted flower turned white'),
      diff('s3-10', 512, 268, 30, 'recolor', 'pink lantern', 'the pink lantern turned amber'),
    ],
  },
  {
    id: 's4',
    name: 'Goldfish & Toys Booth',
    difficulty: 3,
    timeLimit: 175,
    blurb: 'Pinwheels, balloons and busy fish.',
    diffs: [
      diff('s4-1', 290, 295, 34, 'count', 'bowl fish', 'a goldfish slipped away'),
      diff('s4-2', 500, 120, 34, 'recolor', 'pinwheel blade', 'a pinwheel blade turned yellow'),
      diff('s4-3', 96, 140, 34, 'remove', 'green balloon', 'the green balloon floated off'),
      diff('s4-4', 460, 285, 34, 'remove', 'bear bow', 'the bear lost its bow'),
      diff('s4-5', 290, 365, 34, 'move', 'water line', 'the water level sank'),
      diff('s4-6', 150, 400, 34, 'add', 'star sticker', 'a star sticker appeared'),
      diff('s4-7', 120, 250, 30, 'pattern', 'pinwheel blades', 'the pinwheel lost a blade'),
      diff('s4-8', 210, 356, 30, 'recolor', 'toy ball', 'the toy ball turned teal'),
      diff('s4-9', 392, 180, 30, 'recolor', 'side fish', 'a side fish turned gold'),
    ],
  },
  {
    id: 's5',
    name: 'Flower & Fan Shop',
    difficulty: 4,
    timeLimit: 185,
    blurb: 'Tulips, fans and quiet paper scrolls.',
    diffs: [
      diff('s5-1', 110, 300, 32, 'count', 'bucket tulips', 'a tulip went missing'),
      diff('s5-2', 300, 220, 32, 'pattern', 'fan dots', 'the fan lost a row of dots'),
      diff('s5-3', 440, 360, 32, 'recolor', 'vase stripe', 'the vase stripe turned silver'),
      diff('s5-4', 520, 150, 32, 'glyph', 'scroll mark', 'a scroll mark changed shape'),
      diff('s5-5', 505, 285, 32, 'add', 'white flower', 'a white flower bloomed'),
      diff('s5-6', 300, 300, 32, 'remove', 'fan tassel', 'the fan tassel fell'),
      diff('s5-7', 196, 180, 32, 'move', 'shelf vase', 'the little vase slid over'),
      diff('s5-8', 300, 450, 32, 'remove', 'ground petal', 'a fallen petal vanished'),
      diff('s5-9', 110, 180, 30, 'recolor', 'wall fan', 'a wall fan turned rose'),
      diff('s5-10', 190, 386, 30, 'recolor', 'counter cup', 'the counter cup turned pink'),
    ],
  },
  {
    id: 's6',
    name: 'River Bridge Festival',
    difficulty: 5,
    timeLimit: 195,
    blurb: 'Fireworks over the river. Watch the water.',
    diffs: [
      diff('s6-1', 110, 100, 30, 'pattern', 'firework burst', 'the firework lost two sparks'),
      diff('s6-2', 200, 430, 30, 'remove', 'lantern reflection', 'a lantern reflection went out'),
      diff('s6-3', 292, 272, 30, 'count', 'railing post', 'a railing post is missing'),
      diff('s6-4', 322, 338, 30, 'recolor', 'crowd coat', 'a coat turned plum'),
      diff('s6-5', 520, 420, 30, 'resize', 'moon reflection', 'the moonlight streak shortened'),
      diff('s6-6', 452, 380, 30, 'add', 'sail patch', 'the sail gained a patch'),
      diff('s6-7', 410, 240, 30, 'recolor', 'bridge lamp', 'a bridge lamp turned rose'),
      diff('s6-8', 530, 80, 30, 'count', 'star cluster', 'a star blinked out'),
      diff('s6-9', 162, 372, 30, 'recolor', 'left sail', 'the left sail turned rose'),
      diff('s6-10', 250, 70, 30, 'count', 'teal firework', 'the teal firework lost two sparks'),
    ],
  },
];

export const TOTAL_DIFFS = SCENES.reduce((sum, s) => sum + s.diffs.length, 0);

export function sceneByIndex(index) {
  return SCENES[index];
}

export function diffById(scene, id) {
  return scene.diffs.find((d) => d.id === id) || null;
}
