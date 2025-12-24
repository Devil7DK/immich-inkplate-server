#! /usr/bin/env node

import {
  AssetMediaSize,
  downloadAsset,
  getAlbumInfo,
  init,
  viewAsset,
} from '@immich/sdk';
import { Command } from 'commander';
import { configDotenv } from 'dotenv';
import { createWriteStream, existsSync, mkdirSync, writeFileSync } from 'fs';
import { join } from 'path';
import { Writable } from 'stream';

import { logger } from './logger.js';
import { processImage } from './utils/index.js';

const program = new Command();

program
  .description('Immich Inkplate Album Downloader CLI')
  .option('-e, --env-file <path>', 'Path to environment file', '.env')
  .option('--raw', 'Download raw images without processing', false)
  .option('--server-url <url>', 'Immich server URL', '')
  .option('--api-key <key>', 'Immich API key', '')
  .option('--album-id <id>', 'Immich Album ID to download images from', '')
  .option(
    '-s, --sequential-names',
    'Use sequential names for downloaded files',
    false,
  )
  .option('-o, --order <order>', "Order of assets: 'asc' or 'desc'", 'desc')
  .argument('<outputDir>', 'Output directory for processed BMP images')
  .parse(process.argv);

const options = program.opts();
const [outputDir] = program.args;

const envFilePath = options.envFile || '.env';
configDotenv({ path: envFilePath });

const serverUrl = options.serverUrl || process.env.IMMICH_SERVER_URL || '';
const apiKey = options.apiKey || process.env.IMMICH_API_KEY || '';
const albumId = options.albumId || process.env.IMMICH_ALBUM_ID || '';
const downloadRaw = options.raw || false;
const sequentialNames = options.sequentialNames || false;
const order = options.order || process.env.ALBUM_ORDER || 'desc';

async function main() {
  if (!outputDir) {
    logger.error('Output directory is required.');
    process.exit(1);
  }

  if (!serverUrl || !apiKey || !albumId) {
    logger.error(
      'Server URL, API key, and Album ID are required. Please provide them via command line options or environment variables.',
    );
    process.exit(1);
  }

  if (!existsSync(outputDir)) {
    mkdirSync(outputDir, { recursive: true });
  }

  init({
    baseUrl: `${serverUrl}/api`,
    apiKey,
  });

  const album = await getAlbumInfo({ id: albumId });

  if (!album) {
    logger.error(`Album not found with ID: ${albumId}`);
    process.exit(1);
  }

  const assets =
    order === 'desc' ? album.assets : album.assets.slice().reverse();

  const maxLength = assets.length.toString().length;

  for (let i = 0; i < assets.length; i++) {
    const asset = assets[i]!;

    try {
      const assetBlob = await (downloadRaw
        ? downloadAsset({ id: asset.id })
        : viewAsset({ id: asset.id, size: AssetMediaSize.Preview }));

      if (downloadRaw) {
        const filePath = join(outputDir, asset.originalFileName);

        const assetStream = await assetBlob.stream();

        // Stream the asset to file
        const writeStream = Writable.toWeb(createWriteStream(filePath));

        await assetStream.pipeTo(writeStream);

        logger.info(`Downloaded raw asset: ${filePath}`);
      } else {
        const assetBuffer = await assetBlob.arrayBuffer();
        const processedBuffer = await processImage(assetBuffer);

        const outputFileName = sequentialNames
          ? `${String(i + 1).padStart(maxLength, '0')}.bmp`
          : `${asset.originalFileName.substring(
              0,
              asset.originalFileName.lastIndexOf('.'),
            )}.bmp`;
        const outputFilePath = join(outputDir, outputFileName);
        writeFileSync(outputFilePath, Buffer.from(processedBuffer));
        logger.info(`Processed and saved asset: ${outputFilePath}`);
      }
    } catch (err) {
      logger.error(`Error processing asset ${asset.id}:`, err);
    }
  }
}

main().catch((err) => {
  logger.error('Error in CLI processing:', err);
  process.exit(1);
});
