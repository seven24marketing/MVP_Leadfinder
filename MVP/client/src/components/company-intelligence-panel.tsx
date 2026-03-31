import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { 
  TrendingUp, 
  Calendar, 
  ExternalLink, 
  Users, 
  Building2, 
  Target, 
  Clock,
  AlertCircle,
  Briefcase,
  Globe,
  ChevronRight,
  RefreshCw
} from "lucide-react";
import { cn } from "@/lib/utils";

interface CompanyIntelligenceProps {
  companyId: string;
  companyName: string;
}

interface NewsArticle {
  title: string;
  summary: string;
  url: string;
  publishDate: string;
  source: string;
  relevanceScore: number;
  category: 'funding' | 'partnership' | 'product' | 'executive' | 'expansion' | 'other';
}

interface ExecutiveUpdate {
  contactId: string;
  contactName: string;
  title: string;
  updates: ExecutiveNews[];
}

interface ExecutiveNews {
  type: 'hire' | 'promotion' | 'speaking' | 'interview' | 'award' | 'linkedin';
  title: string;
  description: string;
  date: string;
  source: string;
  url?: string;
}

interface CompanyMetrics {
  employeeGrowth: string;
  fundingStatus: string;
  recentHires: number;
  techStack: string[];
  marketPosition: string;
}

interface TimingSuggestion {
  type: 'funding_opportunity' | 'growth_opportunity' | 'trend_alignment' | 'competitive_pressure';
  title: string;
  description: string;
  urgency: 'low' | 'medium' | 'high';
  timeframe: string;
  reasoning: string;
}

interface CompanyIntelligence {
  companyId: string;
  companyName: string;
  recentNews: NewsArticle[];
  executiveUpdates: ExecutiveUpdate[];
  companyMetrics: CompanyMetrics;
  industryTrends: Array<{
    trend: string;
    impact: string;
    relevance: 'high' | 'medium' | 'low';
  }>;
  timingSuggestions: TimingSuggestion[];
  lastUpdated: string;
}

export default function CompanyIntelligencePanel({ companyId, companyName }: CompanyIntelligenceProps) {
  const { data: intelligence, refetch, isLoading } = useQuery<CompanyIntelligence>({
    queryKey: ["/api/companies", companyId, "intelligence"],
    enabled: !!companyId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'funding': return <TrendingUp className="w-4 h-4" />;
      case 'partnership': return <Building2 className="w-4 h-4" />;
      case 'product': return <Target className="w-4 h-4" />;
      case 'executive': return <Users className="w-4 h-4" />;
      case 'expansion': return <Globe className="w-4 h-4" />;
      default: return <Briefcase className="w-4 h-4" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'funding': return 'bg-success text-white';
      case 'partnership': return 'bg-primary text-white';
      case 'product': return 'bg-warning text-white';
      case 'executive': return 'bg-secondary text-white';
      case 'expansion': return 'bg-blue-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'high': return 'border-red-500 bg-red-50';
      case 'medium': return 'border-yellow-500 bg-yellow-50';
      case 'low': return 'border-green-500 bg-green-50';
      default: return 'border-gray-300 bg-gray-50';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <RefreshCw className="w-6 h-6 animate-spin text-primary" />
        <span className="ml-2">Gathering company intelligence...</span>
      </div>
    );
  }

  if (!intelligence) {
    return (
      <div className="p-6 text-center">
        <p className="text-gray-500">No intelligence data available</p>
        <Button onClick={() => refetch()} className="mt-2">
          Refresh
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Company Intelligence</h2>
          <p className="text-sm text-gray-600">
            Last updated: {new Date(intelligence.lastUpdated).toLocaleString()}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()}>
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Quick Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-green-600" />
              <div>
                <p className="text-sm text-gray-600">Employee Growth</p>
                <p className="text-lg font-semibold">{intelligence.companyMetrics.employeeGrowth}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Users className="w-5 h-5 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">Recent Hires</p>
                <p className="text-lg font-semibold">{intelligence.companyMetrics.recentHires}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Building2 className="w-5 h-5 text-purple-600" />
              <div>
                <p className="text-sm text-gray-600">Market Position</p>
                <p className="text-lg font-semibold">{intelligence.companyMetrics.marketPosition}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Timing Opportunities */}
      {intelligence.timingSuggestions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Clock className="w-5 h-5" />
              <span>Optimal Timing Opportunities</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {intelligence.timingSuggestions.map((suggestion, index) => (
                <div 
                  key={index}
                  className={cn("border rounded-lg p-4", getUrgencyColor(suggestion.urgency))}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h4 className="font-semibold">{suggestion.title}</h4>
                        <Badge variant={suggestion.urgency === 'high' ? 'destructive' : 'secondary'}>
                          {suggestion.urgency} urgency
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-700 mb-2">{suggestion.description}</p>
                      <p className="text-xs text-gray-600">{suggestion.reasoning}</p>
                    </div>
                    <div className="text-right text-sm text-gray-600">
                      {suggestion.timeframe}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Intelligence Tabs */}
      <Tabs defaultValue="news" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="news">Recent News</TabsTrigger>
          <TabsTrigger value="executives">Executive Updates</TabsTrigger>
          <TabsTrigger value="trends">Industry Trends</TabsTrigger>
          <TabsTrigger value="tech">Tech Stack</TabsTrigger>
        </TabsList>

        <TabsContent value="news">
          <Card>
            <CardHeader>
              <CardTitle>Recent Company News</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-96">
                <div className="space-y-4">
                  {intelligence.recentNews.map((article, index) => (
                    <div key={index} className="border-b pb-4 last:border-b-0">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          {getCategoryIcon(article.category)}
                          <Badge className={getCategoryColor(article.category)}>
                            {article.category}
                          </Badge>
                          <span className="text-sm text-gray-600">{article.source}</span>
                        </div>
                        <div className="text-sm text-gray-500">{article.publishDate}</div>
                      </div>
                      <h4 className="font-semibold mb-2">{article.title}</h4>
                      <p className="text-sm text-gray-700 mb-2">{article.summary}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className="text-xs text-gray-500">
                            Relevance: {article.relevanceScore}/10
                          </span>
                        </div>
                        <Button variant="ghost" size="sm" asChild>
                          <a href={article.url} target="_blank" rel="noopener noreferrer">
                            Read More <ExternalLink className="w-3 h-3 ml-1" />
                          </a>
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="executives">
          <Card>
            <CardHeader>
              <CardTitle>Decision Maker Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-96">
                <div className="space-y-6">
                  {intelligence.executiveUpdates.map((executive, index) => (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h4 className="font-semibold">{executive.contactName}</h4>
                          <p className="text-sm text-gray-600">{executive.title}</p>
                        </div>
                        <Badge variant="outline">
                          {executive.updates.length} updates
                        </Badge>
                      </div>
                      
                      <div className="space-y-3">
                        {executive.updates.map((update, updateIndex) => (
                          <div key={updateIndex} className="flex items-start space-x-3">
                            <div className="w-2 h-2 rounded-full bg-primary mt-2"></div>
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <h5 className="text-sm font-medium">{update.title}</h5>
                                <span className="text-xs text-gray-500">{update.date}</span>
                              </div>
                              <p className="text-sm text-gray-700 mt-1">{update.description}</p>
                              <div className="flex items-center space-x-2 mt-2">
                                <Badge variant="outline" className="text-xs">
                                  {update.type}
                                </Badge>
                                <span className="text-xs text-gray-500">{update.source}</span>
                                {update.url && (
                                  <Button variant="ghost" size="sm" asChild className="h-6 px-2">
                                    <a href={update.url} target="_blank" rel="noopener noreferrer">
                                      <ExternalLink className="w-3 h-3" />
                                    </a>
                                  </Button>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trends">
          <Card>
            <CardHeader>
              <CardTitle>Industry Trends & Opportunities</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {intelligence.industryTrends.map((trend, index) => (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold">{trend.trend}</h4>
                      <Badge variant={trend.relevance === 'high' ? 'default' : 'secondary'}>
                        {trend.relevance} relevance
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-700">{trend.impact}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tech">
          <Card>
            <CardHeader>
              <CardTitle>Technology Stack</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">Current Technologies</h4>
                  <div className="flex flex-wrap gap-2">
                    {intelligence.companyMetrics.techStack.map((tech, index) => (
                      <Badge key={index} variant="outline">
                        {tech}
                      </Badge>
                    ))}
                  </div>
                </div>
                
                <Separator />
                
                <div>
                  <h4 className="font-semibold mb-2">Funding Status</h4>
                  <p className="text-sm text-gray-700">{intelligence.companyMetrics.fundingStatus}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}