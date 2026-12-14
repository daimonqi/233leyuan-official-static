// Flat covers at 1920 design width, spaced 8px apart.
export const landingGalleryGeometry = Object.freeze({width:354.45594618055556,pitch:369,radius:20});
const frames = [[0,275],[288,285],[585.5,294],[945,409]];
export function galleryCard(slot) {
  const p = Math.abs(slot), i = Math.min(2,Math.floor(p));
  const t = Math.min(1,p-i);
  const [x,width] = frames[i].map((v,k)=>v+(frames[i+1][k]-v)*t);
  const cx = Math.sign(slot)*(x+Math.max(0,p-3)*417);
  // Sample only the two edges. Each cover is a single perspective plane.
  const edge = dx => 150 + 200 * Math.pow(Math.min(1.2,Math.abs(cx+dx)/960),2);
  const left=edge(-width/2), right=edge(width/2);
  return {x:cx,width,height:(left+right)/2,left,right};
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
