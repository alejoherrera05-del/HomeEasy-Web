const loadPorted = () => import("./ported/index.js").then(({ portedProducts }) => portedProducts);
const loadProcedural = () => import("./procedural/index.js").then(({ proceduralProducts }) => proceduralProducts);

export const productModelLoaders = {
  "sheer-elegance": loadPorted,
  "onda-serena": loadPorted,
  "panel-japones": loadPorted,
  "vertesse": loadProcedural,
  "enrollable-blackout": loadProcedural,
  "romana": loadProcedural,
  "vertical": loadProcedural,
  "viewtex": loadProcedural,
};
