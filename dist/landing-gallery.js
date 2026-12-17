// Flat covers at 1920 design width, spaced 8px apart.
export const landingGalleryGeometry = Object.freeze({width:354.45594618055556,pitch:369,radius:20});
// Project the two card edges using the test site's desktop dimensions.
function edgeX(slot) {
  const d = Math.abs(slot), outer = Math.max(0, d - 2.55);
  return slot * (.124 + .0012 * d * d + .03 * outer * outer / Math.max(1, d));
}
export function galleryCard(slot, heightRatio = 1) {
  const a = edgeX(slot - .48), b = edgeX(slot + .48);
  const edgeHeight = x => 132.48 * heightRatio * (1 + 7.88 * x * x * (.55 + .9 * Math.abs(x)));
  const left = edgeHeight(a), right = edgeHeight(b);
  return {x:960*(a+b), width:1920*(b-a), height:(left+right)/2, left, right};
}
export const landingGames = [
  {
    "name": "砸墙越狱",
    "image": "4ca01d5c-0a7e-44f1-8c45-fd7fdac94714.png"
  },
  {
    "name": "金字塔建造模拟器",
    "image": "6ba64514-6c7c-4b5c-85b2-1acccf072c7f.png"
  },
  {
    "name": "养鸡养出一座厂",
    "image": "cfa1c863-3ddc-447b-aa4f-2fa4ccf85329.png"
  },
  {
    "name": "一口吃掉整个超市",
    "image": "b21bad37-d4d4-44c4-b87c-94885bcdac7e.png"
  },
  {
    "name": "今日有鱼",
    "image": "907d71dc-5248-4f2c-8d8d-0821a33c7744.png"
  },
  {
    "name": "热梗格斗",
    "image": "fae40fd4-c1ac-4719-8e5c-bd8c1a6821f9.png"
  },
  {
    "name": "地铁规划师！Metro Engineer！",
    "image": "47d3a36d-15e8-4a6a-97bc-4ce7f5229cbd.png"
  }
];
