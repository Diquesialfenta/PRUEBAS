import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { MessageCircle, Send, X, Headphones } from "lucide-react";

const salesContacts = [
  {
    name: "WhatsApp Support",
    icon: MessageCircle,
    href: "https://wa.me/13479448770",
    description: "Quick response via WhatsApp",
    color: "bg-green-600 hover:bg-green-700"
  },
  {
    name: "Telegram Support", 
    icon: Send,
    href: "https://t.me/lordstrade_support",
    description: "Join our Telegram support",
    color: "bg-blue-600 hover:bg-blue-700"
  }
];

export default function FloatingSalesWidget() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            size="lg"
            className="h-14 w-14 rounded-full bg-gradient-gold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
          >
            {isOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Headphones className="h-6 w-6" />
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent 
          side="top" 
          align="end" 
          className="w-80 p-0 mr-4 mb-2"
        >
          <div className="p-4">
            <div className="mb-4">
              <h3 className="font-semibold text-lg">Sales Support</h3>
              <p className="text-sm text-muted-foreground">
                Need help? Our team is here to assist you 24/7
              </p>
            </div>
            
            <div className="space-y-3">
              {salesContacts.map((contact) => {
                const Icon = contact.icon;
                return (
                  <a
                    key={contact.name}
                    href={contact.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block"
                    onClick={() => setIsOpen(false)}
                  >
                    <Button
                      variant="outline"
                      className={`w-full justify-start space-x-3 h-12 ${contact.color} border-0 text-white hover:text-white`}
                    >
                      <Icon className="h-5 w-5" />
                      <div className="text-left">
                        <div className="font-medium">{contact.name}</div>
                        <div className="text-xs opacity-90">{contact.description}</div>
                      </div>
                    </Button>
                  </a>
                );
              })}
            </div>

            <div className="mt-4 p-3 bg-muted rounded-lg">
              <p className="text-xs text-muted-foreground text-center">
                💡 <strong>Security Tip:</strong> Always verify account details before making any payment. Use our recommended intermediaries for safe transactions.
              </p>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
