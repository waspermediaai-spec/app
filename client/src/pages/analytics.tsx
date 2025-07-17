import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Users, MessageSquare, TrendingUp, Clock } from "lucide-react";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";

interface Analytics {
  totalSessions: number;
  totalMessages: number;
  popularPersonas: Array<{ persona: string; count: number }>;
  sessionsToday: number;
}

export default function Analytics() {
  const { data: analytics, isLoading } = useQuery<Analytics>({
    queryKey: ["/api/analytics"],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="pt-16">
          <div className="max-w-4xl mx-auto p-6">
            <h1 className="text-3xl font-bold text-wasper-dark mb-8">Chat Analytics</h1>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <Card key={i} className="p-6 animate-pulse">
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-8 bg-gray-200 rounded"></div>
                </Card>
              ))}
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const formatPersonaName = (persona: string) => {
    return persona.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-16">
        <div className="max-w-4xl mx-auto p-6">
          <h1 className="text-3xl font-bold text-wasper-dark mb-8">Chat Analytics Dashboard</h1>
      
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Sessions</p>
              <p className="text-2xl font-bold text-wasper-dark">{analytics?.totalSessions || 0}</p>
            </div>
            <Users className="text-wasper-gold w-8 h-8" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Messages</p>
              <p className="text-2xl font-bold text-wasper-dark">{analytics?.totalMessages || 0}</p>
            </div>
            <MessageSquare className="text-wasper-gold w-8 h-8" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Sessions Today</p>
              <p className="text-2xl font-bold text-wasper-dark">{analytics?.sessionsToday || 0}</p>
            </div>
            <Clock className="text-wasper-gold w-8 h-8" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Avg Messages/Session</p>
              <p className="text-2xl font-bold text-wasper-dark">
                {analytics?.totalSessions 
                  ? Math.round((analytics.totalMessages / analytics.totalSessions) * 10) / 10
                  : 0
                }
              </p>
            </div>
            <TrendingUp className="text-wasper-gold w-8 h-8" />
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <h2 className="text-xl font-semibold text-wasper-dark mb-4">Popular Marketing Personas</h2>
        {analytics?.popularPersonas && analytics.popularPersonas.length > 0 ? (
          <div className="space-y-3">
            {analytics.popularPersonas.map((persona, index) => (
              <div key={persona.persona} className="flex items-center justify-between">
                <div className="flex items-center">
                  <span className="w-6 h-6 bg-wasper-gold text-white rounded-full flex items-center justify-center text-sm font-medium mr-3">
                    {index + 1}
                  </span>
                  <span className="font-medium">{formatPersonaName(persona.persona)}</span>
                </div>
                <div className="flex items-center">
                  <div className="w-32 bg-gray-200 rounded-full h-2 mr-3">
                    <div 
                      className="bg-wasper-gold h-2 rounded-full" 
                      style={{ 
                        width: `${(persona.count / (analytics.popularPersonas[0]?.count || 1)) * 100}%` 
                      }}
                    ></div>
                  </div>
                  <span className="text-sm text-gray-600 w-8">{persona.count}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">No persona usage data yet. Start chatting to see insights!</p>
        )}
      </Card>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-500">
              Data updates automatically every 30 seconds • Privacy-friendly analytics
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}