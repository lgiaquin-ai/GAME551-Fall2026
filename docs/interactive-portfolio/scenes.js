// Both room videos share these object positions in a 1920 × 1080 world.
export const SCENES = {
  day: {
    // The projection extends slightly beyond the curved glass outline.
    crt: [[1271,493],[1490,513],[1487,687],[1268,667]],
    crtGlass: `M1291 503.1 C1316 497.8 1428 506 1475 518
      C1487 520.8 1486 537.8 1485.7 565 C1485.6 592 1483.5 631 1481.2 653
      C1480.9 677.5 1480.6 678.9 1452 676.8 C1412 676.8 1320 663.7 1289 654.9
      C1276 650.9 1274.7 617 1275.7 584 C1275.3 550.3 1274.4 505.8 1291 503.1 Z`,
    tapes: [[1267,725],[1451,751],[1447,994],[1262,962]],
    clock: [[554,540],[603,538],[603,558],[554,560]],
    record: {
      // The fixed rim follows the painted outline. The rotating texture is centered on the spindle.
      rim: 'translate(1677 675.6) rotate(2.9) scale(79.2 18.4)',
      texture: 'translate(1671.8 673.1) rotate(2.9) scale(.158 .037)',
      tonearm: `M1692 688.5 Q1691 683 1693.6 680 L1714 677.8 L1731 676.9
        Q1754 675.3 1785 668.2 L1788 673.1 Q1755 681.8 1725 684
        L1719 688.9 L1695 691 Z`
    },
    artwork: 'assets/images/room-poster.jpg',
  }
};
