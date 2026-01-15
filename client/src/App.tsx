import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SessionProvider } from "@/lib/sessionContext";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import UseCase from "@/pages/UseCase";
import Countries from "@/pages/Countries";
import Personalize from "@/pages/Personalize";
import Results from "@/pages/Results";
import Admin from "@/pages/Admin";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/use-case" component={UseCase} />
      <Route path="/countries" component={Countries} />
      <Route path="/personalize" component={Personalize} />
      <Route path="/results" component={Results} />
      <Route path="/admin/analytics" component={Admin} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <SessionProvider>
          <Toaster />
          <Router />
        </SessionProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
