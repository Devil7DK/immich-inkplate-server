import { createContext, useContext } from 'react';

import type { IUser } from '../../../common';

interface AuthContextType {
  user: IUser | null;
  setUser: (user: IUser | null) => void;
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  setUser: () => {},
});

export const useAuth = () => useContext(AuthContext);
