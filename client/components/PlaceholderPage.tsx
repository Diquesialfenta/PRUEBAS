import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Construction, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

interface PlaceholderPageProps {
  title: string;
  description: string;
  suggestions?: string[];
}

export default function PlaceholderPage({ title, description, suggestions }: PlaceholderPageProps) {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-2xl mx-auto text-center">
        <Card>
          <CardHeader className="space-y-6">
            <div className="flex justify-center">
              <div className="p-4 bg-muted rounded-full">
                <Construction className="h-12 w-12 text-muted-foreground" />
              </div>
            </div>
            <div>
              <CardTitle className="text-2xl mb-2">{title}</CardTitle>
              <CardDescription className="text-lg">
                {description}
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {suggestions && suggestions.length > 0 && (
              <div className="text-left">
                <h3 className="font-medium mb-3">This page will include:</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {suggestions.map((suggestion, index) => (
                    <li key={index} className="flex items-start">
                      <span className="mr-2">•</span>
                      <span>{suggestion}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link to="/">
                <Button variant="outline" className="w-full sm:w-auto">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Home
                </Button>
              </Link>
              <Button 
                variant="default"
                onClick={() => {
                  alert("Continue prompting the AI to build this page! Just describe what you need and the AI will implement it.");
                }}
                className="w-full sm:w-auto"
              >
                Request Implementation
              </Button>
            </div>

            <p className="text-xs text-muted-foreground">
              💡 Want this page built? Continue prompting to describe what features you'd like implemented!
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
