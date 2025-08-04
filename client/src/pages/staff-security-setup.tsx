import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Shield, Lock, AlertCircle, CheckCircle2 } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';

// Predefined security questions for consistency
const SECURITY_QUESTIONS = [
  "What was the name of your first pet?",
  "In what city were you born?",
  "What was your childhood nickname?",
  "What is your mother's maiden name?",
  "What was the name of your first school?",
  "What was the make of your first car?",
  "What is your favorite book?",
  "What street did you grow up on?",
  "What was your favorite food as a child?",
  "What is the name of your favorite teacher?",
  "What was your favorite movie as a child?",
  "What is the middle name of your oldest sibling?"
];

const StaffSecuritySetup: React.FC = () => {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState(1);
  
  const [securityData, setSecurityData] = useState({
    question1: '',
    answer1: '',
    question2: '',
    answer2: ''
  });

  const handleNext = () => {
    if (!securityData.question1 || !securityData.answer1.trim()) {
      toast({
        title: "Missing Information",
        description: "Please select a security question and provide an answer.",
        variant: "destructive"
      });
      return;
    }
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    if (!securityData.question2 || !securityData.answer2.trim()) {
      toast({
        title: "Missing Information",
        description: "Please complete both security questions.",
        variant: "destructive"
      });
      setIsLoading(false);
      return;
    }

    if (securityData.question1 === securityData.question2) {
      toast({
        title: "Duplicate Questions",
        description: "Please choose different security questions.",
        variant: "destructive"
      });
      setIsLoading(false);
      return;
    }

    try {
      const token = localStorage.getItem('staff_token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await fetch('/api/staff/setup-security', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          securityQuestion1: securityData.question1,
          securityAnswer1: securityData.answer1.trim(),
          securityQuestion2: securityData.question2,
          securityAnswer2: securityData.answer2.trim()
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to setup security questions');
      }

      const data = await response.json();
      
      toast({
        title: "Security Setup Complete",
        description: "Your security questions have been configured successfully.",
      });

      // Update local storage to mark security as set up
      const staffUser = JSON.parse(localStorage.getItem('staff_user') || '{}');
      staffUser.hasSetupSecurity = true;
      localStorage.setItem('staff_user', JSON.stringify(staffUser));

      // Redirect to appropriate dashboard based on role
      const user = data.staff;
      if (user.role === 'Account Manager' || user.department === 'Account Management') {
        setLocation('/account-manager-dashboard');
      } else if (user.role === 'Social Media Manager' || user.department === 'Social Media') {
        setLocation('/social-media-dashboard');
      } else if (user.role === 'Video Production' || user.department === 'Video Production') {
        setLocation('/video-production-dashboard');
      } else if (user.role === 'Creative Design Manager' || user.role === 'Creative Designer' || user.department === 'Creative Design') {
        setLocation('/creative-design-dashboard');
      } else {
        setLocation('/social-media-dashboard'); // Default dashboard
      }

    } catch (error: any) {
      console.error('Security setup error:', error);
      toast({
        title: 'Setup Failed',
        description: error.message || 'Unable to complete security setup',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-lg border-0">
        <CardHeader className="text-center space-y-4 pb-6">
          <div className="flex items-center justify-center space-x-2">
            <Shield className="w-8 h-8" style={{ color: '#F5C72E' }} />
            <span className="text-2xl font-bold" style={{ color: '#333132' }}>
              Security Setup
            </span>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-gray-600">
              {step === 1 ? 'Step 1 of 2: First Security Question' : 'Step 2 of 2: Second Security Question'}
            </p>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="h-2 rounded-full transition-all duration-300"
                style={{ 
                  backgroundColor: '#F5C72E',
                  width: step === 1 ? '50%' : '100%'
                }}
              />
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-blue-600 mt-0.5" />
              <div className="text-sm text-blue-800">
                <p className="font-medium mb-1">First-Time Security Setup</p>
                <p>Please set up two security questions to protect your account. Choose questions only you know the answers to.</p>
              </div>
            </div>
          </div>

          {step === 1 ? (
            <div className="space-y-4">
              <div>
                <Label htmlFor="question1" className="text-sm font-medium text-gray-700">
                  Select First Security Question
                </Label>
                <Select value={securityData.question1} onValueChange={(value) => 
                  setSecurityData(prev => ({ ...prev, question1: value }))
                }>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a security question..." />
                  </SelectTrigger>
                  <SelectContent>
                    {SECURITY_QUESTIONS.map((question, index) => (
                      <SelectItem key={index} value={question}>
                        {question}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="answer1" className="text-sm font-medium text-gray-700">
                  Your Answer
                </Label>
                <Input
                  id="answer1"
                  type="text"
                  value={securityData.answer1}
                  onChange={(e) => setSecurityData(prev => ({ ...prev, answer1: e.target.value }))}
                  placeholder="Enter your answer..."
                  className="mt-1"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Remember this answer - it's case-sensitive and will be required for account recovery.
                </p>
              </div>

              <Button 
                onClick={handleNext}
                className="w-full"
                style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                disabled={!securityData.question1 || !securityData.answer1.trim()}
              >
                Continue to Second Question
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center gap-2 text-sm text-green-800">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>First question configured successfully</span>
                </div>
              </div>

              <div>
                <Label htmlFor="question2" className="text-sm font-medium text-gray-700">
                  Select Second Security Question
                </Label>
                <Select value={securityData.question2} onValueChange={(value) => 
                  setSecurityData(prev => ({ ...prev, question2: value }))
                }>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a different security question..." />
                  </SelectTrigger>
                  <SelectContent>
                    {SECURITY_QUESTIONS
                      .filter(q => q !== securityData.question1)
                      .map((question, index) => (
                        <SelectItem key={index} value={question}>
                          {question}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="answer2" className="text-sm font-medium text-gray-700">
                  Your Answer
                </Label>
                <Input
                  id="answer2"
                  type="text"
                  value={securityData.answer2}
                  onChange={(e) => setSecurityData(prev => ({ ...prev, answer2: e.target.value }))}
                  placeholder="Enter your answer..."
                  className="mt-1"
                />
              </div>

              <div className="flex gap-2">
                <Button 
                  type="button"
                  variant="outline"
                  onClick={() => setStep(1)}
                  className="flex-1"
                >
                  Back
                </Button>
                <Button 
                  type="submit"
                  className="flex-1"
                  style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                  disabled={isLoading || !securityData.question2 || !securityData.answer2.trim()}
                >
                  {isLoading ? (
                    <>
                      <Lock className="w-4 h-4 animate-spin mr-2" />
                      Setting Up...
                    </>
                  ) : (
                    <>
                      <Shield className="w-4 h-4 mr-2" />
                      Complete Setup
                    </>
                  )}
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default StaffSecuritySetup;