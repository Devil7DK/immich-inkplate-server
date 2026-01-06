import { createJimp } from '@jimp/core';
import { defaultFormats, defaultPlugins, JimpMime } from 'jimp';

import { webp } from './JimpWebp';

const Jimp = createJimp({
  formats: [...defaultFormats, webp],
  plugins: defaultPlugins,
});

export const processImage = async (
  imageBuffer: string | Buffer | ArrayBuffer,
  width = 600,
  height = 448,
): Promise<Buffer> => {
  const image = await Jimp.read(imageBuffer);

  image.cover({ w: width, h: height });

  const bmpBuffer = await image.getBuffer(JimpMime.bmp);

  return bmpBuffer;
};
