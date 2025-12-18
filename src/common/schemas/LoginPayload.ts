import * as Yup from 'yup';

import type { ILoginPayload } from '../../common/types/index.js';

export const LoginPayload = Yup.object<ILoginPayload>().shape({
  email: Yup.string().email('Invalid email!').required('Email is required!'),
  password: Yup.string().required('Password is required!'),
});
