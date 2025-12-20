import * as Yup from 'yup';

import type { IImmichServerInfo, IUser } from '../types/index.js';

export const ImmichServerInfo = (user: IUser) =>
  Yup.object<IImmichServerInfo>().shape({
    immichServerUrl: Yup.string()
      .url('Invalid URL!')
      .when((_, schema) =>
        user.immichServerUrl
          ? schema.nullable()
          : schema.required(
              'Immich server URL is required when user does not have one!',
            ),
      ),
    immichApiKey: Yup.string().when((_, schema) =>
      user.immichApiKey
        ? schema.nullable()
        : schema.required(
            'Immich API key is required when user does not have one!',
          ),
    ),
  });
