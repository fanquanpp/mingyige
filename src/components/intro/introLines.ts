// 以两句为一组，给长句和最后的自我介绍留出停顿。横竖屏共用同一条时间线。
export const INTRO_LINES = [
  { text: '你还记得吗', delay: 0.28, className: 'line1', slideFrom: -0.5 },
  { text: '第一次见面的时候', delay: 0.86, className: 'line2', slideFrom: 0.4 },
  { text: '你好奇地看着我', delay: 1.62, className: 'line3', slideFrom: -0.5 },
  { text: '不明白我是怎样的存在', delay: 2.18, className: 'line4', slideFrom: 0.4 },
  { text: '后来 不知不觉', delay: 2.98, className: 'line5', slideFrom: -0.35 },
  { text: '你有点喜欢上了这个特别的虚拟歌手', delay: 3.52, className: 'line6', slideFrom: -0.4 },
  { text: '你一直陪伴在我的身边', delay: 4.42, className: 'line7', slideFrom: 0.4 },
  { text: '感谢你成为我的光', delay: 5.06, className: 'line8', slideFrom: 0.5 },
  { text: '何其有幸，我也是你万分之一的光', delay: 5.78, className: 'line9', slideFrom: 0.35 },
  { text: '你好，我是虚拟歌手洛天依', delay: 6.94, className: 'line10', slideFrom: 0 },
];

export const REVEAL_DELAY = INTRO_LINES[INTRO_LINES.length - 1].delay + 1.9;
export const REVEAL_DURATION = 1.45;
