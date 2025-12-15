import { Jimp, JimpMime } from 'jimp';

export const processImage = async (
  imageBuffer: string | Buffer | ArrayBuffer,
): Promise<Buffer> => {
  const image = await Jimp.read(imageBuffer);

  image.cover({ w: 600, h: 448 });

  const bmpBuffer = await image.getBuffer(JimpMime.bmp);

  return bmpBuffer;
};
