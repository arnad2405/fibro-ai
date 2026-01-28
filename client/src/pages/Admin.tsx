import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useQuery } from "@tanstack/react-query";
import { 
  BarChart3, 
  Users, 
  Globe, 
  MessageCircle, 
  TrendingDown,
  Eye,
  MousePointer,
  ArrowRight,
  Lock,
} from "lucide-react";

interface AnalyticsData {
  totalSessions: number;
  totalEvents: number;
  countryBreakdown: Record<string, number>;
  otherCountriesRequested: Array<{ country: string; count: number }>;
  useCaseBreakdown: Record<string, number>;
  pageViews: Record<string, number>;
  dropOffRates: Record<string, number>;
  chatStats: {
    opened: number;
    messagesSent: number;
  };
}

export default function Admin() {
  const [, navigate] = useLocation();
  const [password, setPassword] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [error, setError] = useState("");

  const storedToken = localStorage.getItem("adminToken");
  
  const { data: analytics, isLoading } = useQuery<AnalyticsData>({
    queryKey: ["/api/analytics"],
    queryFn: async () => {
      const token = storedToken || password;
      const response = await fetch("/api/analytics", {
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      });
      if (!response.ok) throw new Error("Failed to fetch");
      return response.json();
    },
    enabled: authenticated || !!storedToken,
  });
  
  useEffect(() => {
    if (storedToken && !authenticated) {
      setAuthenticated(true);
    }
  }, [storedToken, authenticated]);

  const handleLogin = async () => {
    try {
      const response = await fetch("/api/analytics", {
        headers: {
          "Authorization": `Bearer ${password}`,
        },
      });
      
      if (response.ok) {
        setAuthenticated(true);
        setError("");
        localStorage.setItem("adminToken", password);
      } else {
        setError("Incorrect password");
      }
    } catch {
      setError("Failed to authenticate");
    }
  };

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Lock className="h-6 w-6 text-primary" />
            </div>
            <CardTitle>Admin Access</CardTitle>
            <CardDescription>Enter password to view analytics</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                placeholder="Enter admin password"
                data-testid="input-admin-password"
              />
              {error && <p className="text-sm text-destructive">{error}</p>}
            </div>
            <Button onClick={handleLogin} className="w-full" data-testid="button-admin-login">
              Access Analytics
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading analytics...</div>
      </div>
    );
  }

  const data = analytics || {
    totalSessions: 0,
    totalEvents: 0,
    countryBreakdown: {},
    otherCountriesRequested: [],
    useCaseBreakdown: {},
    pageViews: {},
    dropOffRates: {},
    chatStats: { opened: 0, messagesSent: 0 },
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <a href="/" className="text-xl font-semibold text-foreground" style={{ fontFamily: 'Inter, system-ui, sans-serif', letterSpacing: '-0.02em' }} data-testid="link-logo">
              Fibro<span className="text-teal-400">.ai</span>
            </a>
            <Badge variant="secondary">Admin</Badge>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2" data-testid="text-admin-title">
            Analytics Dashboard
          </h1>
          <p className="text-muted-foreground">
            Track user behavior and identify opportunities for new corridors
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Sessions</p>
                  <p className="text-3xl font-bold" data-testid="stat-total-sessions">
                    {data.totalSessions}
                  </p>
                </div>
                <Users className="h-8 w-8 text-primary opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Events</p>
                  <p className="text-3xl font-bold" data-testid="stat-total-events">
                    {data.totalEvents}
                  </p>
                </div>
                <MousePointer className="h-8 w-8 text-accent opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Chat Opened</p>
                  <p className="text-3xl font-bold" data-testid="stat-chat-opened">
                    {data.chatStats.opened}
                  </p>
                </div>
                <MessageCircle className="h-8 w-8 text-chart-3 opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Messages Sent</p>
                  <p className="text-3xl font-bold" data-testid="stat-messages-sent">
                    {data.chatStats.messagesSent}
                  </p>
                </div>
                <BarChart3 className="h-8 w-8 text-chart-4 opacity-50" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="countries" className="space-y-6">
          <TabsList>
            <TabsTrigger value="countries">Countries</TabsTrigger>
            <TabsTrigger value="funnel">User Funnel</TabsTrigger>
            <TabsTrigger value="pages">Page Views</TabsTrigger>
          </TabsList>

          <TabsContent value="countries">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="h-5 w-5" />
                    Primary Country Selection
                  </CardTitle>
                  <CardDescription>
                    Breakdown of users by primary corridor country
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {Object.entries(data.countryBreakdown).length > 0 ? (
                      Object.entries(data.countryBreakdown)
                        .sort((a, b) => b[1] - a[1])
                        .map(([country, count]) => (
                          <div key={country} className="flex items-center justify-between">
                            <span className="font-medium">{country}</span>
                            <div className="flex items-center gap-2">
                              <div 
                                className="h-2 bg-primary rounded-full"
                                style={{ 
                                  width: `${Math.max(20, (count / Math.max(...Object.values(data.countryBreakdown))) * 100)}px` 
                                }}
                              />
                              <Badge variant="secondary">{count}</Badge>
                            </div>
                          </div>
                        ))
                    ) : (
                      <p className="text-muted-foreground text-sm">No data yet</p>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingDown className="h-5 w-5" />
                    Top "Other" Countries Requested
                  </CardTitle>
                  <CardDescription>
                    Identify demand for new corridor countries
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {data.otherCountriesRequested.length > 0 ? (
                      data.otherCountriesRequested
                        .slice(0, 10)
                        .map(({ country, count }, idx) => (
                          <div key={country} className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="text-muted-foreground text-sm w-4">{idx + 1}.</span>
                              <span className="font-medium">{country}</span>
                            </div>
                            <Badge variant="outline">{count} requests</Badge>
                          </div>
                        ))
                    ) : (
                      <p className="text-muted-foreground text-sm">No "other" country requests yet</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="funnel">
            <Card>
              <CardHeader>
                <CardTitle>User Journey Funnel</CardTitle>
                <CardDescription>
                  Track completion rates through the user flow
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {["Home", "Use Case", "Countries", "Personalize/Skip", "Results"].map((step, idx) => {
                    const views = data.pageViews[step.toLowerCase().replace("/skip", "")] || 0;
                    const maxViews = Math.max(...Object.values(data.pageViews), 1);
                    const percentage = Math.round((views / maxViews) * 100);
                    
                    return (
                      <div key={step} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium">
                              {idx + 1}
                            </span>
                            <span className="font-medium">{step}</span>
                          </div>
                          <span className="text-sm text-muted-foreground">{views} views</span>
                        </div>
                        <div className="h-3 bg-muted rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-primary transition-all duration-500"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        {idx < 4 && (
                          <div className="flex justify-center py-1">
                            <ArrowRight className="h-4 w-4 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="pages">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  Page Views Breakdown
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(data.pageViews).length > 0 ? (
                    Object.entries(data.pageViews)
                      .sort((a, b) => b[1] - a[1])
                      .map(([page, views]) => (
                        <div key={page} className="flex items-center justify-between">
                          <span className="font-medium capitalize">{page}</span>
                          <Badge variant="secondary">{views} views</Badge>
                        </div>
                      ))
                  ) : (
                    <p className="text-muted-foreground text-sm">No page view data yet</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
