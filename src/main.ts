/** Browser entry point. */

import { bootstrap } from './app.ts';
import { HAS_DOM } from './utils.ts';

if (HAS_DOM) {
  document.addEventListener('DOMContentLoaded', bootstrap);
}
