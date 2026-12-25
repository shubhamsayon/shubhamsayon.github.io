// Entry point for assets/js/3d.bundle.js: the home page's three frames, the hobbies, the campus, the skill building and the journey scenes.
import './frames3d.js';
import './hobbies3d.js';
import './campus3d.js';
import './skills3d.js';
import { THREE, chapter, lights } from './scenes3d.js';
window.Scenes3D = { THREE, chapter, lights };
