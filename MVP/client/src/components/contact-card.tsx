import { type Contact } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { User, ExternalLink, Bot, Loader2 } from "lucide-react";

interface ContactCardProps {
  contact: Contact;
  onAnalyze: () => void;
  isAnalyzing: boolean;
}

export default function ContactCard({ contact, onAnalyze, isAnalyzing }: ContactCardProps) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start space-x-4">
          <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center">
            <User className="text-gray-600 w-6 h-6" />
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-1">
              <h4 className="font-semibold text-gray-900">{contact.name}</h4>
              <div className="flex items-center space-x-2">
                {contact.aiVerified ? (
                  <Badge className="bg-success text-white text-xs">AI Verified</Badge>
                ) : isAnalyzing ? (
                  <Badge variant="secondary" className="bg-warning text-white text-xs">Processing</Badge>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={onAnalyze}
                    disabled={isAnalyzing}
                  >
                    {isAnalyzing ? (
                      <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                    ) : (
                      <Bot className="w-3 h-3 mr-1" />
                    )}
                    Analyze
                  </Button>
                )}
                <Badge variant="secondary" className="text-xs">
                  {contact.matchScore}% Match
                </Badge>
              </div>
            </div>
            <p className="text-sm text-gray-600 mb-2">{contact.title}</p>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-gray-500">Email:</span>
                <span className="ml-1 text-gray-900">{contact.email}</span>
              </div>
              <div>
                <span className="text-gray-500">LinkedIn:</span>
                {contact.linkedinUrl ? (
                  <a 
                    href={contact.linkedinUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="ml-1 text-primary hover:underline inline-flex items-center"
                  >
                    View Profile
                    <ExternalLink className="w-3 h-3 ml-1" />
                  </a>
                ) : (
                  <span className="ml-1 text-gray-400">N/A</span>
                )}
              </div>
            </div>
            
            {/* AI Analysis */}
            {contact.aiAnalysis ? (
              <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                <div className="flex items-start space-x-2">
                  <Bot className="text-primary mt-0.5 w-4 h-4" />
                  <div className="text-sm">
                    <p className="text-gray-700">
                      <strong>AI Analysis:</strong> {contact.aiAnalysis}
                    </p>
                  </div>
                </div>
              </div>
            ) : isAnalyzing ? (
              <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <Loader2 className="animate-spin w-4 h-4 text-primary" />
                  <span className="text-sm text-gray-600">
                    AI analyzing contact profile and decision-making patterns...
                  </span>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
