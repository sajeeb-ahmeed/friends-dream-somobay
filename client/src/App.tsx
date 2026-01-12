import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { Sidebar } from "@/components/Sidebar";

// Pages
import Dashboard from "@/pages/Dashboard";
import Members from "@/pages/Members";
import Loans from "@/pages/Loans";
import Savings from "@/pages/Savings";
import Transactions from "@/pages/Transactions";
import Shares from "@/pages/Shares";
import Notices from "@/pages/Notices";

// Placeholder for settings
const Settings = () => (
  <div className="p-8">
    <h2 className="text-2xl font-bold mb-4">সেটিংস</h2>
    <p className="text-muted-foreground">সিস্টেম কনফিগারেশন শীঘ্রই আসছে...</p>
  </div>
);

function Router() {
  return (
    <div className="flex min-h-screen bg-background font-sans text-foreground">
      <Sidebar />
      <main className="flex-1 overflow-y-auto h-screen bg-secondary/20">
        <Switch>
          <Route path="/" component={Dashboard} />
          <Route path="/members" component={Members} />
          <Route path="/loans" component={Loans} />
          <Route path="/savings" component={Savings} />
          <Route path="/transactions" component={Transactions} />
          <Route path="/shares" component={Shares} />
          <Route path="/notices" component={Notices} />
          <Route path="/settings" component={Settings} />
          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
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
