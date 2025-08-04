import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Shield, Lock, Key, CheckCircle, AlertTriangle } from "lucide-react";

export default function AdminSecureSetup() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [setupComplete, setSetupComplete] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    firstName: '',
    lastName: '',
    username: '',
    password: '',
    confirmPassword: '',
    securityQuestion1: '',
    securityAnswer1: '',
    securityQuestion2: '',
    securityAnswer2: ''
  });

  const [securityQuestions, setSecurityQuestions] = useState([
    "What was the name of your first pet?",
    "What city were you born in?",
    "What was your mother's maiden name?",
    "What is the name of your favorite teacher?",
    "What was the make of your first car?",
    "What street did you grow up on?",
    "What is your favorite book?",
    "What was the name of your elementary school?"
  ]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    if (!formData.email || !formData.firstName || !formData.lastName || !formData.username || !formData.password) {
      toast({
        title: "Missing Fields",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return false;
    }

    if (formData.password !== formData.confirmPassword) {
      toast({
        title: "Password Mismatch",
        description: "Passwords do not match",
        variant: "destructive"
      });
      return false;
    }

    if (formData.password.length < 8) {
      toast({
        title: "Weak Password",
        description: "Password must be at least 8 characters long",
        variant: "destructive"
      });
      return false;
    }

    if (!formData.securityQuestion1 || !formData.securityAnswer1 || !formData.securityQuestion2 || !formData.securityAnswer2) {
      toast({
        title: "Security Questions Required",
        description: "Please answer both security questions",
        variant: "destructive"
      });
      return false;
    }

    if (formData.securityQuestion1 === formData.securityQuestion2) {
      toast({
        title: "Duplicate Questions",
        description: "Please select different security questions",
        variant: "destructive"
      });
      return false;
    }

    return true;
  };

  const handleSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      await apiRequest('POST', '/api/admin/setup-initial-admin', {
        email: formData.email,
        firstName: formData.firstName,
        lastName: formData.lastName,
        username: formData.username,
        password: formData.password,
        securityQuestion1: formData.securityQuestion1,
        securityAnswer1: formData.securityAnswer1,
        securityQuestion2: formData.securityQuestion2,
        securityAnswer2: formData.securityAnswer2
      });

      setSetupComplete(true);
      toast({
        title: "Setup Complete!",
        description: "Secure admin account created successfully. Check your email for login instructions.",
      });
    } catch (error: any) {
      toast({
        title: "Setup Failed",
        description: error.message || "Failed to create admin account",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (setupComplete) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black flex items-center justify-center p-4">
        <Card className="w-full max-w-lg">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <CardTitle className="text-2xl text-green-600">Setup Complete!</CardTitle>
            <CardDescription>
              Your secure admin account has been created successfully.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h3 className="font-semibold text-green-800 mb-2">Next Steps:</h3>
              <ul className="text-green-700 space-y-1 text-sm">
                <li>• Check your email for login instructions</li>
                <li>• Use the secure admin login page</li>
                <li>• Change your temporary password on first login</li>
                <li>• Review security settings in your dashboard</li>
              </ul>
            </div>
            <Button 
              onClick={() => window.location.href = '/admin-login'}
              className="w-full bg-[#F5C72E] hover:bg-[#E6B829] text-black"
            >
              Go to Admin Login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
            <Shield className="w-8 h-8 text-blue-600" />
          </div>
          <CardTitle className="text-3xl">Secure Admin Setup</CardTitle>
          <CardDescription>
            Create your secure admin account with enhanced security features
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <div className="flex items-start">
              <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5 mr-3 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-yellow-800">Security Notice</h3>
                <p className="text-yellow-700 text-sm mt-1">
                  This setup creates a secure admin account with enhanced authentication, 
                  password reset capabilities, and activity logging. Keep your credentials safe.
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSetupSubmit} className="space-y-6">
            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="firstName">First Name *</Label>
                <Input
                  id="firstName"
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => handleInputChange('firstName', e.target.value)}
                  required
                  data-testid="input-first-name"
                />
              </div>
              <div>
                <Label htmlFor="lastName">Last Name *</Label>
                <Input
                  id="lastName"
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => handleInputChange('lastName', e.target.value)}
                  required
                  data-testid="input-last-name"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="email">Email Address *</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                required
                data-testid="input-email"
              />
            </div>

            <div>
              <Label htmlFor="username">Username *</Label>
              <Input
                id="username"
                type="text"
                value={formData.username}
                onChange={(e) => handleInputChange('username', e.target.value)}
                required
                data-testid="input-username"
              />
            </div>

            {/* Password Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="password">Password *</Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
                  required
                  minLength={8}
                  data-testid="input-password"
                />
                <p className="text-xs text-gray-500 mt-1">Minimum 8 characters</p>
              </div>
              <div>
                <Label htmlFor="confirmPassword">Confirm Password *</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                  required
                  data-testid="input-confirm-password"
                />
              </div>
            </div>

            {/* Security Questions */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Key className="w-5 h-5 text-blue-600" />
                <h3 className="font-semibold">Security Questions</h3>
              </div>
              
              <div>
                <Label htmlFor="securityQuestion1">Security Question 1 *</Label>
                <Select value={formData.securityQuestion1} onValueChange={(value) => handleInputChange('securityQuestion1', value)}>
                  <SelectTrigger data-testid="select-security-question-1">
                    <SelectValue placeholder="Select a security question" />
                  </SelectTrigger>
                  <SelectContent>
                    {securityQuestions.map((question, index) => (
                      <SelectItem key={index} value={question}>
                        {question}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="securityAnswer1">Answer 1 *</Label>
                <Input
                  id="securityAnswer1"
                  type="text"
                  value={formData.securityAnswer1}
                  onChange={(e) => handleInputChange('securityAnswer1', e.target.value)}
                  required
                  data-testid="input-security-answer-1"
                />
              </div>

              <div>
                <Label htmlFor="securityQuestion2">Security Question 2 *</Label>
                <Select value={formData.securityQuestion2} onValueChange={(value) => handleInputChange('securityQuestion2', value)}>
                  <SelectTrigger data-testid="select-security-question-2">
                    <SelectValue placeholder="Select a different security question" />
                  </SelectTrigger>
                  <SelectContent>
                    {securityQuestions
                      .filter(q => q !== formData.securityQuestion1)
                      .map((question, index) => (
                        <SelectItem key={index} value={question}>
                          {question}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="securityAnswer2">Answer 2 *</Label>
                <Input
                  id="securityAnswer2"
                  type="text"
                  value={formData.securityAnswer2}
                  onChange={(e) => handleInputChange('securityAnswer2', e.target.value)}
                  required
                  data-testid="input-security-answer-2"
                />
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full bg-[#F5C72E] hover:bg-[#E6B829] text-black"
              disabled={isLoading}
              data-testid="button-create-admin"
            >
              {isLoading && <div className="animate-spin w-4 h-4 border-2 border-current border-t-transparent rounded-full mr-2" />}
              Create Secure Admin Account
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}