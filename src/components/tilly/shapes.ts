// The things Tilly can turn into. `outline` is the line her body becomes: it starts
// where her head goes (top edge, facing right) and runs anticlockwise back to it.
// `detail` fills the inside, one part after another.
export type ShapeName = "website" | "webapp" | "mobile" | "software" | "design" | "support";
export type Part = [tag: string, attrs: Record<string, string | number>];

const PANEL = '#262a30', MUTE = '#4a5058', LIME = '#8bcf1a', SOFT = '#c9ced4';
const box = (x: number, y: number, width: number, height: number, fill = PANEL, rx = 7): Part => ['rect', { x, y, width, height, rx, fill }];
const bar = (x: number, y: number, w: number, fill = MUTE, h = 7): Part => box(x, y, w, h, fill, h / 2);
const dot = (cx: number, cy: number, r: number, fill = MUTE): Part => ['circle', { cx, cy, r, fill }];
// drawn: a stroke that draws itself in
const line = (d: string, stroke = MUTE, w = 3): Part => ['path', { d, stroke, 'stroke-width': w, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'data-draw': 1 }];
const window_ = 'M345 76H156Q136 76 136 96V274Q136 294 156 294H444Q464 294 464 274V96Q464 76 444 76H385';

export const SHAPES: Record<ShapeName, { outline: string; detail: Part[] }> = {
  website: {
    outline: window_,
    detail: [
      dot(160, 98, 4.5, LIME), dot(175, 98, 4.5), dot(190, 98, 4.5), bar(212, 93, 96, PANEL, 11),
      line('M146 114H454', MUTE, 2),
      box(156, 126, 288, 76), bar(174, 144, 132, '#fff', 11), bar(174, 163, 92, SOFT, 6), box(174, 177, 56, 15, LIME, 8),
      box(156, 214, 90, 62), box(255, 214, 90, 62), box(354, 214, 90, 62),
      bar(168, 254, 52), bar(267, 254, 52), bar(366, 254, 52),
    ],
  },
  webapp: {
    outline: window_,
    detail: [
      box(150, 90, 62, 190), dot(166, 108, 5, LIME), bar(177, 105, 22), bar(160, 128, 40), bar(160, 146, 34), bar(160, 164, 42),
      box(224, 90, 70, 46), box(302, 90, 70, 46), box(380, 90, 70, 46),
      bar(236, 102, 30, SOFT), bar(236, 117, 44, LIME, 10), bar(314, 102, 30, SOFT), bar(314, 117, 36, '#fff', 10), bar(392, 102, 30, SOFT), bar(392, 117, 40, '#fff', 10),
      box(224, 146, 226, 134),
      line('M250 266V232', MUTE, 18), line('M284 266V214', MUTE, 18), line('M318 266V224', MUTE, 18), line('M352 266V192', MUTE, 18), line('M386 266V202', MUTE, 18), line('M420 266V168', LIME, 18),
      box(326, 240, 136, 38, '#fff', 10), dot(345, 259, 8, LIME), bar(360, 250, 80, '#141619', 6), bar(360, 263, 56, SOFT, 5),
    ],
  },
  mobile: {
    outline: 'M318 56H262Q232 56 232 86V284Q232 314 262 314H338Q368 314 368 284V86Q368 56 338 56H334',
    detail: [
      bar(280, 70, 40, MUTE, 9), bar(248, 94, 58, '#fff', 11), dot(346, 100, 9, LIME),
      box(246, 118, 108, 42), box(253, 125, 28, 28, MUTE, 6), bar(289, 129, 48, SOFT, 6), bar(289, 143, 30),
      box(246, 168, 108, 42), box(253, 175, 28, 28, MUTE, 6), bar(289, 179, 40, SOFT, 6), bar(289, 193, 34),
      box(246, 218, 108, 42), box(253, 225, 28, 28, MUTE, 6), bar(289, 229, 52, SOFT, 6), bar(289, 243, 26),
      box(246, 272, 108, 28, LIME, 14), bar(277, 283, 46, '#141619', 6),
    ],
  },
  software: {
    outline: 'M330 66C322 65 311 64 300 64C236 64 192 80 192 100V270C192 290 236 308 300 308S408 290 408 270V100C408 84 380 72 352 68',
    detail: [
      line('M192 100C192 120 236 136 300 136S408 120 408 100', MUTE, 3),
      line('M192 158C192 178 236 194 300 194S408 178 408 158', MUTE, 3),
      line('M192 216C192 236 236 252 300 252S408 236 408 216', MUTE, 3),
      dot(222, 156, 6, LIME), dot(222, 214, 6, LIME), dot(222, 272, 6, LIME),
      bar(242, 162, 70, SOFT), bar(242, 220, 96, SOFT), bar(242, 278, 56, SOFT),
      line('M408 128H470V96', LIME, 2.5), dot(470, 90, 9, LIME), line('M192 190H130V232', LIME, 2.5), dot(130, 240, 9, LIME),
    ],
  },
  design: {
    outline: 'M322 74H268Q254 74 254 90V112L216 188Q209 201 218 213L290 306Q300 318 310 306L382 213Q391 201 384 188L346 112V90Q346 74 336 74H334',
    detail: [
      line('M256 116H344', MUTE, 3), line('M300 306V222', SOFT, 3), ['circle', { cx: 300, cy: 204, r: 15, fill: 'none', stroke: SOFT, 'stroke-width': 3 }],
      line('M118 262C142 158 176 150 196 110', LIME, 3.5), line('M150 150L204 170', MUTE, 2), box(144, 144, 12, 12, '#fff', 2), box(198, 164, 12, 12, '#fff', 2), dot(118, 262, 7, '#fff'), dot(196, 110, 7, '#fff'),
      box(416, 118, 52, 52, LIME, 12), dot(442, 206, 26, '#fff'), box(416, 248, 52, 30, MUTE, 8),
    ],
  },
  support: {
    outline: 'M322 66L300 62C272 80 238 92 204 96Q194 98 194 110V176C194 240 236 284 294 310Q300 313 306 310C364 284 406 240 406 176V110Q406 98 396 96C378 94 360 88 344 82',
    detail: [
      ['circle', { cx: 300, cy: 178, r: 62, fill: PANEL }], line('M270 180L292 202L334 158', LIME, 15),
      bar(262, 256, 76, MUTE, 8), bar(278, 271, 44, MUTE, 8),
    ],
  },
};
