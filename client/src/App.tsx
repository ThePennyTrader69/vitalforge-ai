import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { PWAInstallPrompt } from "./components/PWAInstallPrompt";
import Home from "./pages/Home";
import Intake from "./pages/Intake";
import Generating from "./pages/Generating";
import PlanDashboard from "./pages/PlanDashboard";
import Dashboard from "./pages/Dashboard";
import Chat from "./pages/Chat";
import WeeklyAdjust from "./pages/WeeklyAdjust";
import PdfExport from "./pages/PdfExport";
import Pricing from "./pages/Pricing";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import Success from "./pages/Success";

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/pricing"} component={Pricing} />
      <Route path={"/privacy"} component={Privacy} />
      <Route path={"/terms"} component={Terms} />
      <Route path={"/success"} component={Success} />
      <Route path={"/intake"} component={Intake} />
      <Route path={"/generating/:planId"} component={Generating} />
      <Route path={"/dashboard"} component={Dashboard} />
      <Route path={"/dashboard/plan/:planId"} component={PlanDashboard} />
      <Route path={"/chat"} component={Chat} />
      <Route path={"/chat/:planId"} component={Chat} />
      <Route path={"/adjust/:planId"} component={WeeklyAdjust} />
      <Route path={"/pdf/:planId"} component={PdfExport} />
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <PWAInstallPrompt />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
