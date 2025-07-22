import { Brain } from "lucide-react";
import { useLocation } from "wouter";
import { FaInstagram, FaLinkedin, FaFacebook } from "react-icons/fa";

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
            <p className="text-wasper-dark mb-6">
              AI-powered marketing solutions for modern businesses.
            </p>
            
            {/* Social Media Icons */}
            <div className="flex space-x-4">
              <a
                href="https://instagram.com/waspermedia"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-white rounded-lg flex items-center justify-center hover:bg-wasper-dark transition-colors"
                aria-label="Follow us on Instagram"
              >
                <FaInstagram className="text-wasper-gold w-5 h-5" />
              </a>
              <a
                href="https://linkedin.com/company/waspermedia"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-white rounded-lg flex items-center justify-center hover:bg-wasper-dark transition-colors"
                aria-label="Follow us on LinkedIn"
              >
                <FaLinkedin className="text-wasper-gold w-5 h-5" />
              </a>
              <a
                href="https://facebook.com/waspermedia"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-white rounded-lg flex items-center justify-center hover:bg-wasper-dark transition-colors"
                aria-label="Follow us on Facebook"
              >
                <FaFacebook className="text-wasper-gold w-5 h-5" />
              </a>
            </div>
          </div>
          
          <div>
            <h3 className="font-semibold text-wasper-dark mb-4">Services</h3>
            <ul className="space-y-2">
              <li><a href="https://waspermedia.ie/media" target="_blank" rel="noopener noreferrer" className="text-wasper-dark hover:underline">Media</a></li>
              <li><a href="https://waspermedia.ie/creative" target="_blank" rel="noopener noreferrer" className="text-wasper-dark hover:underline">Creative</a></li>
              <li><a href="https://waspermedia.ie/digital" target="_blank" rel="noopener noreferrer" className="text-wasper-dark hover:underline">Digital</a></li>
              <li><a href="https://waspermedia.ie/ppc-agency-dublin" target="_blank" rel="noopener noreferrer" className="text-wasper-dark hover:underline">Pay Per Click</a></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold text-wasper-dark mb-4">Company</h3>
            <ul className="space-y-2">
              <li><a href="https://waspermedia.ie/" target="_blank" rel="noopener noreferrer" className="text-wasper-dark hover:underline">About Us</a></li>
              <li><a href="https://waspermedia.ie/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-wasper-dark hover:underline">Privacy Policy</a></li>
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
          <p className="text-wasper-dark">© 2025 Wasper.ai. All rights reserved. A Wasper Media Company</p>
        </div>
      </div>
    </footer>
  );
}
