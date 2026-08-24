'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from './types';
import { SEEDED_USERS } from './seedData';

interface AuthContextType {
  currentUser: User;
  allUsers: User[];
  setCurrentUser: (user: User) => void;
  switchUser: (userId: string) => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [allUsers, setAllUsers] = useState<User[]>(SEEDED_USERS);
  const [currentUser, setCurrentUser] = useState<User>(SEEDED_USERS[0]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    // Fetch users from DB
    async function fetchUsers() {
      try {
        const res = await fetch('/api/users');
        const data = await res.json();
        if (data.success && data.users?.length > 0) {
          setAllUsers(data.users);
          // Check localStorage for saved user
          const savedUserId = localStorage.getItem('ajaia_current_user_id');
          if (savedUserId) {
            const found = data.users.find((u: User) => u.id === savedUserId);
            if (found) {
              setCurrentUser(found);
              setIsLoading(false);
              return;
            }
          }
          // Default to Prince Gupta
          setCurrentUser(data.users[0]);
        }
      } catch (err) {
        console.error('Failed to load users:', err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchUsers();
  }, []);

  const switchUser = (userId: string) => {
    const found = allUsers.find((u) => u.id === userId);
    if (found) {
      setCurrentUser(found);
      localStorage.setItem('ajaia_current_user_id', found.id);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        allUsers,
        setCurrentUser,
        switchUser,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
