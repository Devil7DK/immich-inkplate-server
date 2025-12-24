import * as Yup from 'yup';

import type { IImmichServerInfo } from '../types/index.js';

export const ImmichServerInfo = Yup.object<IImmichServerInfo>().shape({
  immichServerUrl: Yup.string()
    .url('Invalid URL!')
    .required('URL is required!'),
  immichApiKey: Yup.string().required('API key is required!'),
});
