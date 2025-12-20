import { AssetMediaSize, getAllAlbums, viewAsset } from '@immich/sdk';
import { Router } from 'express';

import {
  type IDropdownItemWithIcon,
  ImmichServerInfo,
} from '../../common/index.js';
import { logger } from '../logger.js';
import { authorized, validate } from '../middlewares/index.js';
import { getImmichOpts } from '../utils/index.js';

export const Immich = Router();

Immich.get(
  '/albums',
  authorized,
  validate({ query: ImmichServerInfo }),
  async (req, res) => {
    const user = req.user!;

    const immichServerUrl = req.query.immichServerUrl || user.immichServerUrl;
    const immichApiKey = req.query.immichApiKey || user.immichApiKey;

    if (!immichServerUrl || !immichApiKey) {
      return res.status(400).json({
        message: 'Immich server URL and API key are required!',
      });
    }

    const immichOpts = getImmichOpts({ immichServerUrl, immichApiKey });

    const albums = await getAllAlbums({}, immichOpts);

    const items: IDropdownItemWithIcon[] = [];

    for (const album of albums) {
      let icon = '';

      if (album.albumThumbnailAssetId) {
        try {
          const thumbnail = await viewAsset(
            { id: album.albumThumbnailAssetId, size: AssetMediaSize.Thumbnail },
            immichOpts,
          );

          const buffer = Buffer.from(await thumbnail.arrayBuffer());
          const base64 = buffer.toString('base64');

          icon = `data:image/webp;base64,${base64}`;
        } catch (error) {
          logger.warn('Failed to fetch album cover:', error);
        }
      }

      items.push({
        label: album.albumName,
        value: album.id,
        icon,
      });
    }

    res.json({
      data: items,
      message: 'Successfully fetched albums!',
    });
  },
);
