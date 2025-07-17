import { Brain } from "lucide-react";
import { useLocation } from "wouter";

export default function Footer() {
  const [location, navigate] = useLocation();
  return (
    <footer className="bg-wasper-gold py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-4 gap-8">
          <div className="md:col-span-1">
            <div 
              className="flex items-center mb-4 cursor-pointer hover:opacity-80 transition-opacity"
              onClick={() => navigate("/")}
            >
              <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center mr-3">
                <Brain className="text-wasper-gold w-4 h-4" />
              </div>
              <span className="text-xl font-bold text-wasper-dark">Wasper.ai</span>
            </div>
            <p className="text-wasper-dark">
              AI-powered marketing solutions for modern businesses.
            </p>
          </div>
          
          <div>
            <h3 className="font-semibold text-wasper-dark mb-4">Services</h3>
            <ul className="space-y-2">
              <li><a href="https://waspermedia.ie/brand-strategy" target="_blank" rel="noopener noreferrer" className="text-wasper-dark hover:underline">Brand Strategy</a></li>
              <li><a href="https://waspermedia.ie/campaign-management" target="_blank" rel="noopener noreferrer" className="text-wasper-dark hover:underline">Campaign Management</a></li>
              <li><a href="https://waspermedia.ie/content-creation" target="_blank" rel="noopener noreferrer" className="text-wasper-dark hover:underline">Content Creation</a></li>
              <li><a href="https://waspermedia.ie/analytics" target="_blank" rel="noopener noreferrer" className="text-wasper-dark hover:underline">Analytics</a></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold text-wasper-dark mb-4">Company</h3>
            <ul className="space-y-2">
              <li><a href="https://waspermedia.ie/about" target="_blank" rel="noopener noreferrer" className="text-wasper-dark hover:underline">About Us</a></li>
              <li><a href="https://waspermedia.ie/careers" target="_blank" rel="noopener noreferrer" className="text-wasper-dark hover:underline">Careers</a></li>
              <li><a href="https://waspermedia.ie/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-wasper-dark hover:underline">Privacy Policy</a></li>
              <li><a href="https://waspermedia.ie/terms-of-service" target="_blank" rel="noopener noreferrer" className="text-wasper-dark hover:underline">Terms of Service</a></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold text-wasper-dark mb-4">Contact</h3>
            <ul className="space-y-2">
              <li className="text-wasper-dark">ai@waspermedia.ie</li>
              <li className="text-wasper-dark">+353-1-9109326</li>
              <li className="text-wasper-dark">Ely House, Nutgrove Avenue</li>
              <li className="text-wasper-dark">Rathfarnham, D14 YX78</li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-wasper-dark mt-12 pt-8 text-center">
          <p className="text-wasper-dark">© 2025 Wasper.ai. All rights reserved. A product of Wasper Media Ltd.</p>
        </div>
      </div>
    </footer>
  );
}
