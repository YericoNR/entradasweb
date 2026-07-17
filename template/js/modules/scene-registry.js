import { renderScene01 } from "../scenes/scene-01.js";
import { renderScene02 } from "../scenes/scene-02.js";
import { renderScene03 } from "../scenes/scene-03.js";
import { renderScene04 } from "../scenes/scene-04.js";
import { renderScene05 } from "../scenes/scene-05.js";
import { renderScene06 } from "../scenes/scene-06.js";
import { renderScene07 } from "../scenes/scene-07.js";
import { renderScene08 } from "../scenes/scene-08.js";
import { renderScene09 } from "../scenes/scene-09.js";
import { renderScene10 } from "../scenes/scene-10.js";
import { renderScene11 } from "../scenes/scene-11.js";

export class SceneRegistry {
  constructor(config, audioController) {
    this.config = config;
    this.audioController = audioController;
  }

  render() {
    const context = {
      config: this.config,
      audioController: this.audioController,
    };

    return [
      renderScene01(context),
      renderScene02(context),
      renderScene03(context),
      renderScene04(context),
      renderScene05(context),
      renderScene06(context),
      renderScene07(context),
      renderScene08(context),
      renderScene09(context),
      renderScene10(context),
      renderScene11(context),
    ].join("");
  }
}
