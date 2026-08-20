import React, { createContext, useContext, useState, ReactNode } from 'react';

type Env = 'LIVE' | 'DEMO';
const EnvContext = createContext<{ env: Env; setEnv: (e: Env) => void }>({ env: 'DEMO', setEnv: () => {} });

export const EnvProvider = ({ children }: { children: ReactNode }) => {
    const [env, setEnv] = useState<Env>('DEMO');
    return <EnvContext.Provider value={{ env, setEnv }}>{children}</EnvContext.Provider>;
};

export const useEnv = () => useContext(EnvContext);
