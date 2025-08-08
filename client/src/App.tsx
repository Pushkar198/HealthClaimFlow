import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useSimpleAuth } from "@/hooks/useSimpleAuth";
import SimpleLanding from "@/pages/simple-landing";
import SimpleAdminDashboard from "@/pages/simple-admin-dashboard";
import CustomerClaim from "@/pages/customer-claim";
import HospitalClaim from "@/pages/hospital-claim";
import NotFound from "@/pages/not-found";

function Router() {
  const { isAuthenticated, isLoading, isAdmin } = useSimpleAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Switch>
      {/* Public routes */}
      <Route path="/customer-claim" component={CustomerClaim} />
      <Route path="/hospital-claim" component={HospitalClaim} />
      
      {/* Main route */}
      {!isAuthenticated ? (
        <Route path="/" component={SimpleLanding} />
      ) : isAdmin ? (
        <Route path="/" component={SimpleAdminDashboard} />
      ) : (
        <Route path="/" component={SimpleLanding} />
      )}
      
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
