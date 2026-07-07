'use client';

import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { ENTITIES } from '@/data/entities';
import { CREDENTIALS } from '@/data/credentials';
import { USERS } from '@/data/users';
import type { Entity, Credential, User } from '@/lib/schemas';

// ── State ────────────────────────────────────────────────────────────────────
type State = {
  entities: Entity[];
  credentials: Credential[];
  users: User[];
};

const DEFAULT_STATE: State = {
  entities: ENTITIES,
  credentials: CREDENTIALS,
  users: USERS,
};

// ── Actions ──────────────────────────────────────────────────────────────────
type Action =
  | { type: 'ADD_ENTITY'; payload: Entity }
  | { type: 'ADD_CREDENTIAL'; payload: Credential }
  | { type: 'ADD_CREDENTIALS'; payload: Credential[] }
  | { type: 'INVITE_USER'; payload: User };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'ADD_ENTITY':
      return { ...state, entities: [...state.entities, action.payload] };
    case 'ADD_CREDENTIAL':
      return { ...state, credentials: [...state.credentials, action.payload] };
    case 'ADD_CREDENTIALS':
      return { ...state, credentials: [...state.credentials, ...action.payload] };
    case 'INVITE_USER':
      return { ...state, users: [...state.users, action.payload] };
  }
}

// ── Persistence ──────────────────────────────────────────────────────────────
const STORAGE_KEY = 'finndesk-directory';

function loadState(): State {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as State) : DEFAULT_STATE;
  } catch {
    return DEFAULT_STATE;
  }
}

// ── Context ──────────────────────────────────────────────────────────────────
const StoreContext = createContext<{
  state: State;
  dispatch: React.Dispatch<Action>;
} | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  return (
    <StoreContext.Provider value={{ state, dispatch }}>
      {children}
    </StoreContext.Provider>
  );
}

function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be called inside <StoreProvider>');
  return ctx;
}

// ── Public hook (same API as the old Zustand hook) ───────────────────────────
export function useDirectoryStore() {
  const { state, dispatch } = useStore();
  return {
    entities: state.entities,
    credentials: state.credentials,
    users: state.users,
    addEntity: (e: Entity) => dispatch({ type: 'ADD_ENTITY', payload: e }),
    addCredential: (c: Credential) => dispatch({ type: 'ADD_CREDENTIAL', payload: c }),
    addCredentials: (cs: Credential[]) => dispatch({ type: 'ADD_CREDENTIALS', payload: cs }),
    inviteUser: (u: User) => dispatch({ type: 'INVITE_USER', payload: u }),
  };
}
