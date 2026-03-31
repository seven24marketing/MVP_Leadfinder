import { type Company } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface CompanyCardProps {
  company: Company;
  selected: boolean;
  onClick: () => void;
  contactCount: number;
}

export default function CompanyCard({ company, selected, onClick, contactCount }: CompanyCardProps) {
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
    <Card 
      className={cn(
        "cursor-pointer hover:shadow-md transition-all",
        selected && "bg-blue-50 border-primary"
      )}
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <h3 className="font-semibold text-gray-900">{company.name}</h3>
              <Badge className={getLeadScoreBadgeColor(company.leadScore)}>
                {getLeadScoreLabel(company.leadScore)}
              </Badge>
            </div>
            <p className="text-sm text-gray-600 mb-2">{company.industry}</p>
            <p className="text-sm text-gray-500">{company.location} • {company.employeeCount} employees</p>
            
            <div className="flex items-center mt-3">
              <div className="flex items-center mr-4">
                <span className="text-xs text-gray-500">Lead Score:</span>
                <span className={cn(
                  "ml-1 font-medium",
                  company.leadScore >= 80 ? "text-success" :
                  company.leadScore >= 60 ? "text-warning" : "text-secondary"
                )}>
                  {company.leadScore}
                </span>
              </div>
              <div className="flex items-center">
                <span className="text-xs text-gray-500">Contacts:</span>
                <span className="ml-1 font-medium text-gray-900">{contactCount || 4}</span>
              </div>
            </div>
          </div>
          
          <div className="ml-4">
            <ChevronRight className="w-5 h-5 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
