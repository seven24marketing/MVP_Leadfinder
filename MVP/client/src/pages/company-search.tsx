import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { type Company, type Contact, type SearchFilters, type User } from "@shared/schema";
import Sidebar from "@/components/sidebar";
import CompanyCard from "@/components/company-card";
import ContactCard from "@/components/contact-card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Search, Download, RefreshCw, Target, Bot, Info, BarChart3 } from "lucide-react";
import CompanyIntelligencePanel from "@/components/company-intelligence-panel";

export default function CompanySearch() {
  const { toast } = useToast();
  const [filters, setFilters] = useState<SearchFilters>({
    query: "",
    industry: "all",
    companySize: "all",
    location: "all",
    revenue: "all",
    fundingStage: "all",
    businessModel: "all",
    technologies: "all",
    leadScore: "all",
  });
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(null);
  const [showIntelligencePanel, setShowIntelligencePanel] = useState(false);

  // Fetch user data
  const { data: user } = useQuery<User>({
    queryKey: ["/api/user"],
  });

  // Search companies
  const { data: companies = [], isLoading: companiesLoading, refetch: refetchCompanies } = useQuery<Company[]>({
    queryKey: ["/api/companies/search", filters],
    enabled: true,
  });

  // Get selected company
  const { data: selectedCompany } = useQuery<Company>({
    queryKey: ["/api/companies", selectedCompanyId],
    enabled: !!selectedCompanyId,
  });

  // Get contacts for selected company
  const { data: contacts = [], refetch: refetchContacts } = useQuery<Contact[]>({
    queryKey: ["/api/companies", selectedCompanyId, "contacts"],
    enabled: !!selectedCompanyId,
  });

  // AI analyze single contact
  const analyzeContactMutation = useMutation({
    mutationFn: async (contactId: string) => {
      const response = await apiRequest("POST", `/api/contacts/${contactId}/analyze`);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Analysis Complete",
        description: "AI has successfully analyzed the contact",
      });
      refetchContacts();
    },
    onError: (error) => {
      toast({
        title: "Analysis Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // AI analyze all contacts for company
  const batchAnalyzeMutation = useMutation({
    mutationFn: async (companyId: string) => {
      const response = await apiRequest("POST", `/api/companies/${companyId}/analyze-contacts`);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Batch Analysis Complete",
        description: data.message,
      });
      refetchContacts();
    },
    onError: (error) => {
      toast({
        title: "Batch Analysis Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Export contacts
  const exportContactsMutation = useMutation({
    mutationFn: async (companyId: string) => {
      const response = await apiRequest("GET", `/api/companies/${companyId}/export`);
      return response.blob();
    },
    onSuccess: (blob, companyId) => {
      const company = companies.find(c => c.id === companyId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `${company?.name || 'company'}_contacts.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      toast({
        title: "Export Complete",
        description: "Contacts have been exported to CSV",
      });
    },
    onError: (error) => {
      toast({
        title: "Export Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSearch = () => {
    refetchCompanies();
  };

  const handleFilterChange = (key: keyof SearchFilters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const getLeadScoreBadgeColor = (score: number) => {
    if (score >= 80) return "bg-success text-white";
    if (score >= 60) return "bg-warning text-white";
    return "bg-secondary text-white";
  };

  const getLeadScoreLabel = (score: number) => {
    if (score >= 80) return "High Match";
    if (score >= 60) return "Medium Match";
    return "Low Match";
  };

  return (
    <div className="min-h-screen flex bg-gray-50">
      <Sidebar />
      
      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Company Search</h1>
              <p className="text-gray-600">Find and identify decision makers at target companies</p>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="bg-gray-100 px-3 py-1 rounded-full">
                <span className="text-sm text-gray-600">AI Credits: </span>
                <span className="text-sm font-semibold text-gray-900">{user?.credits || 0}</span>
              </div>
              
              <Button onClick={() => refetchCompanies()}>
                <Target className="w-4 h-4 mr-2" />
                New Search
              </Button>
            </div>
          </div>
        </header>

        {/* Search and Filters */}
        <div className="bg-white border-b border-gray-200 p-6">
          <div className="max-w-7xl mx-auto">
            {/* Search Bar */}
            <div className="flex items-center space-x-4 mb-6">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input 
                  type="text" 
                  placeholder="Search companies by name, industry, or location..."
                  className="pl-10 py-3"
                  value={filters.query}
                  onChange={(e) => handleFilterChange("query", e.target.value)}
                />
              </div>
              <Button onClick={handleSearch} disabled={companiesLoading}>
                {companiesLoading ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Search className="w-4 h-4 mr-2" />
                )}
                Search
              </Button>
            </div>

            {/* Filters */}
            <div className="space-y-4">
              {/* Primary Filters Row */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Industry</label>
                  <Select value={filters.industry} onValueChange={(value) => handleFilterChange("industry", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Industries" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Industries</SelectItem>
                      <SelectItem value="Software Development">Software Development</SelectItem>
                      <SelectItem value="Data Analytics">Data Analytics</SelectItem>
                      <SelectItem value="Cloud Infrastructure">Cloud Infrastructure</SelectItem>
                      <SelectItem value="Finance">Finance</SelectItem>
                      <SelectItem value="Healthcare">Healthcare</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Company Size</label>
                  <Select value={filters.companySize} onValueChange={(value) => handleFilterChange("companySize", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Sizes" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Sizes</SelectItem>
                      <SelectItem value="1-10">1-10 employees</SelectItem>
                      <SelectItem value="11-50">11-50 employees</SelectItem>
                      <SelectItem value="51-100">51-100 employees</SelectItem>
                      <SelectItem value="50-100">50-100 employees</SelectItem>
                      <SelectItem value="75-100">75-100 employees</SelectItem>
                      <SelectItem value="100-150">100-150 employees</SelectItem>
                      <SelectItem value="150-200">150-200 employees</SelectItem>
                      <SelectItem value="200+">200+ employees</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                  <Select value={filters.location} onValueChange={(value) => handleFilterChange("location", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Locations" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Locations</SelectItem>
                      <SelectItem value="CA">California</SelectItem>
                      <SelectItem value="TX">Texas</SelectItem>
                      <SelectItem value="NY">New York</SelectItem>
                      <SelectItem value="WA">Washington</SelectItem>
                      <SelectItem value="MA">Massachusetts</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Revenue Range</label>
                  <Select value={filters.revenue} onValueChange={(value) => handleFilterChange("revenue", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Revenue" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Revenue</SelectItem>
                      <SelectItem value="$1M - $5M">$1M - $5M</SelectItem>
                      <SelectItem value="$5M - $10M">$5M - $10M</SelectItem>
                      <SelectItem value="$10M - $20M">$10M - $20M</SelectItem>
                      <SelectItem value="$10M - $50M">$10M - $50M</SelectItem>
                      <SelectItem value="$20M - $50M">$20M - $50M</SelectItem>
                      <SelectItem value="$50M - $100M">$50M - $100M</SelectItem>
                      <SelectItem value="$100M+">$100M+</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Secondary Filters Row */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Funding Stage</label>
                  <Select value={filters.fundingStage} onValueChange={(value) => handleFilterChange("fundingStage", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Stages" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Stages</SelectItem>
                      <SelectItem value="Pre-Seed">Pre-Seed</SelectItem>
                      <SelectItem value="Seed">Seed</SelectItem>
                      <SelectItem value="Series A">Series A</SelectItem>
                      <SelectItem value="Series B">Series B</SelectItem>
                      <SelectItem value="Series C">Series C</SelectItem>
                      <SelectItem value="Series D+">Series D+</SelectItem>
                      <SelectItem value="IPO">IPO</SelectItem>
                      <SelectItem value="Private">Private</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Business Model</label>
                  <Select value={filters.businessModel} onValueChange={(value) => handleFilterChange("businessModel", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Models" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Models</SelectItem>
                      <SelectItem value="B2B SaaS">B2B SaaS</SelectItem>
                      <SelectItem value="B2B Analytics">B2B Analytics</SelectItem>
                      <SelectItem value="B2B Infrastructure">B2B Infrastructure</SelectItem>
                      <SelectItem value="B2B FinTech">B2B FinTech</SelectItem>
                      <SelectItem value="B2B Healthcare">B2B Healthcare</SelectItem>
                      <SelectItem value="B2C">B2C</SelectItem>
                      <SelectItem value="Marketplace">Marketplace</SelectItem>
                      <SelectItem value="Enterprise">Enterprise</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Technologies</label>
                  <Select value={filters.technologies} onValueChange={(value) => handleFilterChange("technologies", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Technologies" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Technologies</SelectItem>
                      <SelectItem value="React">React</SelectItem>
                      <SelectItem value="Node.js">Node.js</SelectItem>
                      <SelectItem value="Python">Python</SelectItem>
                      <SelectItem value="Java">Java</SelectItem>
                      <SelectItem value="AWS">AWS</SelectItem>
                      <SelectItem value="Kubernetes">Kubernetes</SelectItem>
                      <SelectItem value="PostgreSQL">PostgreSQL</SelectItem>
                      <SelectItem value="MongoDB">MongoDB</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Lead Score</label>
                  <Select value={filters.leadScore} onValueChange={(value) => handleFilterChange("leadScore", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Scores" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Scores</SelectItem>
                      <SelectItem value="High (80-100)">High (80-100)</SelectItem>
                      <SelectItem value="Medium (60-79)">Medium (60-79)</SelectItem>
                      <SelectItem value="Low (0-59)">Low (0-59)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Filter Actions */}
              <div className="flex items-center space-x-2 pt-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setFilters({
                    query: "",
                    industry: "all",
                    companySize: "all",
                    location: "all",
                    revenue: "all",
                    fundingStage: "all",
                    businessModel: "all",
                    technologies: "all",
                    leadScore: "all",
                  })}
                >
                  Clear Filters
                </Button>
                <div className="text-sm text-gray-500">
                  {companies.length} companies match your criteria
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Results Area */}
        <div className="flex-1 overflow-hidden flex">
          {/* Results List */}
          <div className="w-1/2 border-r border-gray-200 bg-white overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">Search Results</h2>
                  <p className="text-sm text-gray-600">{companies.length} companies found</p>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Button variant="ghost" size="sm" onClick={() => refetchCompanies()}>
                    <RefreshCw className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {companiesLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  <span className="ml-2 text-gray-600">Loading companies...</span>
                </div>
              ) : (
                <div className="space-y-4">
                  {companies.map((company) => (
                    <CompanyCard
                      key={company.id}
                      company={company}
                      selected={selectedCompanyId === company.id}
                      onClick={() => setSelectedCompanyId(company.id)}
                      contactCount={selectedCompanyId === company.id ? contacts.length : 0}
                    />
                  ))}
                  
                  {companies.length === 0 && (
                    <div className="text-center py-12">
                      <p className="text-gray-500">No companies found matching your criteria</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Company Details Panel */}
          <div className="w-1/2 bg-gray-50 overflow-y-auto">
            {selectedCompany ? (
              <div className="p-6">
                {/* Company Header */}
                <Card className="mb-6">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h2 className="text-2xl font-bold text-gray-900">{selectedCompany.name}</h2>
                        <p className="text-gray-600">{selectedCompany.tagline}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant={showIntelligencePanel ? "default" : "outline"}
                          size="sm"
                          onClick={() => setShowIntelligencePanel(!showIntelligencePanel)}
                        >
                          <BarChart3 className="w-4 h-4 mr-1" />
                          Intelligence
                        </Button>
                        <Badge className={getLeadScoreBadgeColor(selectedCompany.leadScore)}>
                          Lead Score: {selectedCompany.leadScore}
                        </Badge>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Industry:</span>
                        <span className="ml-2 text-gray-900">{selectedCompany.industry}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Employees:</span>
                        <span className="ml-2 text-gray-900">{selectedCompany.employeeCount}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Location:</span>
                        <span className="ml-2 text-gray-900">{selectedCompany.location}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Founded:</span>
                        <span className="ml-2 text-gray-900">{selectedCompany.founded}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Company Intelligence Panel */}
                {showIntelligencePanel && (
                  <div className="mb-6">
                    <CompanyIntelligencePanel 
                      companyId={selectedCompany.id}
                      companyName={selectedCompany.name}
                    />
                  </div>
                )}

                {/* Decision Makers Section */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>Decision Makers</CardTitle>
                      <div className="flex items-center space-x-2">
                        <Button 
                          size="sm"
                          onClick={() => batchAnalyzeMutation.mutate(selectedCompany.id)}
                          disabled={batchAnalyzeMutation.isPending}
                        >
                          {batchAnalyzeMutation.isPending ? (
                            <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                          ) : (
                            <Bot className="w-4 h-4 mr-1" />
                          )}
                          AI Analyze
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => exportContactsMutation.mutate(selectedCompany.id)}
                          disabled={exportContactsMutation.isPending}
                        >
                          {exportContactsMutation.isPending ? (
                            <Loader2 className="w-4 h-4" />
                          ) : (
                            <Download className="w-4 h-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent>
                    <div className="space-y-4">
                      {contacts.map((contact) => (
                        <ContactCard
                          key={contact.id}
                          contact={contact}
                          onAnalyze={() => analyzeContactMutation.mutate(contact.id)}
                          isAnalyzing={analyzeContactMutation.isPending}
                        />
                      ))}
                      
                      {contacts.length === 0 && (
                        <div className="text-center py-8">
                          <p className="text-gray-500">No contacts found for this company</p>
                        </div>
                      )}
                    </div>

                    {contacts.length > 0 && (
                      <div className="mt-6 pt-4 border-t border-gray-200">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">{contacts.length} contacts found</span>
                          <div className="flex items-center space-x-2">
                            <Button 
                              variant="outline"
                              onClick={() => exportContactsMutation.mutate(selectedCompany.id)}
                              disabled={exportContactsMutation.isPending}
                            >
                              {exportContactsMutation.isPending ? (
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              ) : (
                                <>
                                  <Download className="w-4 h-4 mr-2" />
                                  Export CSV
                                </>
                              )}
                            </Button>
                            <Button>
                              <Target className="w-4 h-4 mr-2" />
                              Add to Campaign
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <Target className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">Select a company to view details</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
