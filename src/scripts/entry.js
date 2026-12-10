/**
 * Every effect is a small ES module in ./fx that enhances markup already on
 * the page. An element opts in with data-fx="name" (space-separated for
 * several); each module exports mount(el, { reduced }) and may return a
 * cleanup function. Without JavaScript every section renders at rest.
 */
const modules = import.meta.glob('./fx/*.js');
const loaders = Object.fromEntries(
  Object.entries(modules).map(([path, load]) => [path.replace('./fx/', '').replace('.js', ''), load]),
);
import { boot } from './boot.js';
boot(loaders);
