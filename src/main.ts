import Phaser from 'phaser';
import './style.css';
import { AbbeyScene } from './game/AbbeyScene';
import { bindHudAndDebugPanel } from './ui/HudController';

const abbeyScene = new AbbeyScene();

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: window.innerWidth,
  height: window.innerHeight,
  backgroundColor: '#0e1016',
  pixelArt: true,
  antialias: false,
  roundPixels: true,
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  scene: [abbeyScene]
};

const game = new Phaser.Game(config);

game.events.once('ready', () => {
  if (!abbeyScene.sys.isActive()) {
    abbeyScene.events.once(Phaser.Scenes.Events.CREATE, () => bindHudAndDebugPanel(abbeyScene));
    return;
  }
  bindHudAndDebugPanel(abbeyScene);
});
