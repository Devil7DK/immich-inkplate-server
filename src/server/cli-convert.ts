#! /usr/bin/env node

import { Command } from 'commander';
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'fs';
import { join } from 'path';

import { logger } from './logger.js';
import { processImage } from './utils/index.js';

const program = new Command();

program
  .description('Immich Inkplate Image Processor CLI')
  .option('-r, --recursive', 'Process directories recursively', true)
  .argument('<inputDir>', 'Input directory containing images')
  .argument('<outputDir>', 'Output directory for processed BMP images')
  .parse(process.argv);

const options = program.opts();
const [inputDir, outputDir] = program.args;

async function main() {
  if (!inputDir || !outputDir) {
    logger.error('Input and output directories are required.');
    process.exit(1);
  }

  if (!existsSync(inputDir)) {
    logger.error(`Input directory does not exist: ${inputDir}`);
    process.exit(1);
  }

  if (!existsSync(outputDir)) {
    mkdirSync(outputDir, { recursive: true });
  }

  const files = readdirSync(inputDir, {
    recursive: options.recursive,
  }) as string[];

  if (!files || !Array.isArray(files) || files.length === 0) {
    logger.error(`No files found in input directory: ${inputDir}`);
    process.exit(1);
  }

  for (const file of files) {
    if (
      file.toLowerCase().endsWith('.jpg') ||
      file.toLowerCase().endsWith('.jpeg') ||
      file.toLowerCase().endsWith('.png')
    ) {
      const inputFilePath = join(inputDir, file);
      const outputFilePath = join(
        outputDir,
        `${file.substring(0, file.lastIndexOf('.'))}.bmp`,
      );

      try {
        const processedBuffer = await processImage(inputFilePath);

        writeFileSync(outputFilePath, processedBuffer);
        logger.info(`Processed and saved: ${outputFilePath}`);
      } catch (err) {
        logger.error(`Error processing file ${inputFilePath}:`, err);
      }
    }
  }
}

main().catch((err) => {
  logger.error('Error in CLI processing:', err);
  process.exit(1);
});
