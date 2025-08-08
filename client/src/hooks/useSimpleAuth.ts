import { useQuery } from "@tanstack/react-query";

interface SimpleUser {
  id: string;
  username: string;
  role: string;
  firstName: string;
  lastName: string;
  email: string;
}

export function useSimpleAuth() {
  const { data: user, isLoading, error } = useQuery<SimpleUser>({
    queryKey: ["/api/auth/user"],
    retry: false,
  });

  return {
    user,
    isLoading,
    isAuthenticated: !!user && !error,
    isAdmin: user?.role === 'admin',
    isAgent: user?.role === 'agent',
  };
}