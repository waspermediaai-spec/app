import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { X, ChevronDown, ChevronUp, Cookie } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";

interface CookiePreferences {
  necessary: boolean;
  functional: boolean;
  analytics: boolean;
  marketing: boolean;
}

export default function CookieConsent() {
  const [isVisible, setIsVisible] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [showCookieIcon, setShowCookieIcon] = useState(false);
  const [preferences, setPreferences] = useState<CookiePreferences>({
    necessary: true, // Always true, can't be changed
    functional: false,
    analytics: false,
    marketing: false,
  });

  useEffect(() => {
    // Check if user has already made a choice
    const consent = localStorage.getItem('wasper-cookie-consent');
    if (!consent) {
      setIsVisible(true);
      setShowCookieIcon(false);
    } else {
      setIsVisible(false);
      setShowCookieIcon(true);
    }
  }, []);

  const savePreferences = (prefs: CookiePreferences) => {
    localStorage.setItem('wasper-cookie-consent', JSON.stringify(prefs));
    localStorage.setItem('wasper-cookie-consent-date', new Date().toISOString());
    setIsVisible(false);
    setShowCookieIcon(true);
  };

  const acceptAll = () => {
    const allAccepted: CookiePreferences = {
      necessary: true,
      functional: true,
      analytics: true,
      marketing: true,
    };
    savePreferences(allAccepted);
  };

  const rejectAll = () => {
    const onlyNecessary: CookiePreferences = {
      necessary: true,
      functional: false,
      analytics: false,
      marketing: false,
    };
    savePreferences(onlyNecessary);
  };

  const saveCustomPreferences = () => {
    savePreferences(preferences);
  };

  return (
    <>
      {/* Cookie Consent Modal */}
      {isVisible && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end justify-center p-4">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-lg shadow-xl">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-xl font-bold text-wasper-dark">
                  Cookie Consent Preferences
                </h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={rejectAll}
                  className="p-1"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>

              <div className="space-y-4">
                <p className="text-sm text-gray-700">
                  We use cookies to help you navigate efficiently and perform certain functions. 
                  You will find detailed information about all cookies under each consent category below.
                </p>

                <p className="text-sm text-gray-700">
                  The cookies that are categorized as "Necessary" are stored on your browser as they are 
                  essential for enabling the basic functionalities of the site.
                </p>

                <div className="flex items-center space-x-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowDetails(!showDetails)}
                    className="p-0 h-auto font-normal text-blue-600 hover:text-blue-800"
                  >
                    {showDetails ? "Show less" : "Show more"}
                    {showDetails ? (
                      <ChevronUp className="w-4 h-4 ml-1" />
                    ) : (
                      <ChevronDown className="w-4 h-4 ml-1" />
                    )}
                  </Button>
                </div>

                {showDetails && (
                  <div className="space-y-4 border-t pt-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className="font-medium text-sm">Necessary</span>
                          <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                            Always Active
                          </span>
                        </div>
                      </div>
                      <p className="text-xs text-gray-600">
                        Necessary cookies are required to enable the basic features of this site, 
                        such as providing secure log-in or adjusting your consent preferences. 
                        These cookies do not store any personally identifiable data.
                      </p>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            checked={preferences.functional}
                            onCheckedChange={(checked) => 
                              setPreferences(prev => ({ ...prev, functional: Boolean(checked) }))
                            }
                          />
                          <span className="font-medium text-sm">Functional</span>
                        </div>
                      </div>
                      <p className="text-xs text-gray-600">
                        Functional cookies help perform certain functionalities like sharing the content 
                        of the website on social media platforms, collecting feedback, and other third-party features.
                      </p>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            checked={preferences.analytics}
                            onCheckedChange={(checked) => 
                              setPreferences(prev => ({ ...prev, analytics: Boolean(checked) }))
                            }
                          />
                          <span className="font-medium text-sm">Analytics</span>
                        </div>
                      </div>
                      <p className="text-xs text-gray-600">
                        Analytical cookies are used to understand how visitors interact with the website. 
                        These cookies help provide information on metrics such as the number of visitors, 
                        bounce rate, traffic source, etc.
                      </p>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            checked={preferences.marketing}
                            onCheckedChange={(checked) => 
                              setPreferences(prev => ({ ...prev, marketing: Boolean(checked) }))
                            }
                          />
                          <span className="font-medium text-sm">Marketing</span>
                        </div>
                      </div>
                      <p className="text-xs text-gray-600">
                        Marketing cookies are used to provide visitors with relevant ads and marketing campaigns. 
                        These cookies track visitors across websites and collect information to provide customized ads.
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t">
                  <Button
                    onClick={rejectAll}
                    variant="outline"
                    className="flex-1"
                  >
                    Reject All
                  </Button>
                  
                  {showDetails && (
                    <Button
                      onClick={saveCustomPreferences}
                      variant="outline"
                      className="flex-1 bg-blue-600 text-white hover:bg-blue-700"
                    >
                      Save My Preferences
                    </Button>
                  )}
                  
                  <Button
                    onClick={acceptAll}
                    className="flex-1 bg-wasper-gold hover:bg-wasper-gold text-wasper-dark"
                  >
                    Accept All
                  </Button>
                </div>

                <p className="text-xs text-gray-500 text-center">
                  For more information about our privacy practices, please visit our{" "}
                  <a 
                    href="https://waspermedia.ie/privacy-policy" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    Privacy Policy
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cookie Icon - appears after consent given */}
      {showCookieIcon && (
        <button
          onClick={() => setIsVisible(true)}
          className="fixed bottom-4 left-4 z-40 bg-wasper-gold text-wasper-dark p-3 rounded-full shadow-lg hover:bg-wasper-gold transition-colors"
          title="Cookie preferences"
        >
          <Cookie className="w-5 h-5" />
        </button>
      )}
    </>
  );
}