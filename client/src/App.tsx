import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import POS from "@/pages/POS";
import Inventory from "@/pages/Inventory";
import Orders from "@/pages/Orders";
import Purchasing from "@/pages/Purchasing";

function Router() {
  return (
    <Switch>
      <Route path="/" component={POS} />
      <Route path="/products" component={Inventory} />
      <Route path="/purchasing" component={Purchasing} />
      <Route path="/orders" component={Orders} />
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
