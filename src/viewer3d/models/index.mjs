// Years with a procedural model. A year is listed only once its model file exists.
export const modelYears = [1850, 1870, 1985, 2000, 2005, 2026, 2040, 2100];
export const loadModel = year => import(`./${year}.mjs`);
