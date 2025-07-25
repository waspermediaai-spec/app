import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, User, Crown, ArrowRight, CheckCircle, ArrowLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { useLocation } from 'wouter';

// Available time slots for Impact plan consultations
const availableSlots = [
  { date: '2025-07-25', time: '09:00', available: true },
  { date: '2025-07-25', time: '11:00', available: true },
  { date: '2025-07-25', time: '15:00', available: true },
  { date: '2025-07-26', time: '10:00', available: true },
  { date: '2025-07-26', time: '14:00', available: true },
  { date: '2025-07-26', time: '16:00', available: false },
  { date: '2025-07-28', time: '09:30', available: true },
  { date: '2025-07-28', time: '13:30', available: true },
  { date: '2025-07-28', time: '15:30', available: true },
  { date: '2025-07-29', time: '10:00', available: true },
  { date: '2025-07-29', time: '14:30', available: true },
  { date: '2025-07-30', time: '11:00', available: true },
];

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-IE', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
};

type BookingStep = 'calendar' | 'discovery' | 'confirmation';

export default function CalendarBookingImpact() {
  const [currentStep, setCurrentStep] = useState<BookingStep>('calendar');
  const [selectedSlot, setSelectedSlot] = useState<{date: string, time: string} | null>(null);
  const [isBooking, setIsBooking] = useState(false);
  const [customerDetails, setCustomerDetails] = useState({
    name: '',
    email: '',
    company: '',
    jobTitle: '',
    phone: '',
    website: ''
  });
  const [discoveryAnswers, setDiscoveryAnswers] = useState({
    currentRevenue: '',
    marketingBudget: '',
    teamSize: '',
    primaryChallenges: '',
    currentMarketing: '',
    successMetrics: '',
    timeline: '',
    competitorConcerns: ''
  });
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const handleSlotSelection = () => {
    if (!selectedSlot || !customerDetails.name || !customerDetails.email) {
      toast({
        title: "Missing Information",
        description: "Please select a time slot and fill in your contact details.",
        variant: "destructive",
      });
      return;
    }
    setCurrentStep('discovery');
  };

  const handleDiscoverySubmit = async () => {
    const requiredFields = ['currentRevenue', 'marketingBudget', 'primaryChallenges', 'successMetrics'];
    const missingFields = requiredFields.filter(field => !discoveryAnswers[field as keyof typeof discoveryAnswers]);
    
    if (missingFields.length > 0) {
      toast({
        title: "Please Complete All Required Fields",
        description: "Some discovery questions are required to proceed.",
        variant: "destructive",
      });
      return;
    }

    setIsBooking(true);
    try {
      await apiRequest('POST', '/api/calendar-booking-impact', {
        slot: selectedSlot,
        customer: customerDetails,
        discovery: discoveryAnswers,
        plan: 'impact'
      });

      setCurrentStep('confirmation');
      
      toast({
        title: "Impact Plan Discovery Call Booked!",
        description: `Your consultation is scheduled. You'll receive a calendar invite and discovery call details shortly.`,
      });
    } catch (error) {
      toast({
        title: "Booking Failed",
        description: "Unable to book appointment. Please try again or contact support.",
        variant: "destructive",
      });
    } finally {
      setIsBooking(false);
    }
  };

  // Group slots by date
  const slotsByDate = availableSlots.reduce((acc, slot) => {
    if (!acc[slot.date]) acc[slot.date] = [];
    acc[slot.date].push(slot);
    return acc;
  }, {} as Record<string, typeof availableSlots>);

  if (currentStep === 'confirmation') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-wasper-gold/10 to-wasper-gold/20 py-12 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <div className="w-20 h-20 bg-gradient-to-r from-wasper-gold to-wasper-gold/80 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="h-10 w-10 text-wasper-dark" />
          </div>
          <h1 className="text-3xl font-bold text-wasper-dark mb-4">Impact Plan Discovery Call Confirmed!</h1>
          <p className="text-lg text-wasper-dark/80 mb-8">
            Your consultation is scheduled for {selectedSlot && formatDate(selectedSlot.date)} at {selectedSlot?.time}
          </p>
          
          <Card className="text-left mb-8">
            <CardHeader>
              <CardTitle>What Happens Next?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-wasper-gold rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  <span className="text-wasper-dark text-sm font-bold">1</span>
                </div>
                <div>
                  <h3 className="font-medium">Calendar Invite Sent</h3>
                  <p className="text-sm text-wasper-dark/80">You'll receive a calendar invitation within 5 minutes</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-wasper-gold rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  <span className="text-wasper-dark text-sm font-bold">2</span>
                </div>
                <div>
                  <h3 className="font-medium">Discovery Call Preparation</h3>
                  <p className="text-sm text-wasper-dark/80">Our team will review your responses and prepare a customized strategy</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-wasper-gold rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  <span className="text-wasper-dark text-sm font-bold">3</span>
                </div>
                <div>
                  <h3 className="font-medium">Strategic Consultation</h3>
                  <p className="text-sm text-wasper-dark/80">1-hour deep-dive session with our Impact plan specialists</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Button 
            onClick={() => window.location.href = '/'}
            className="bg-wasper-gold hover:bg-wasper-gold/80 text-wasper-dark"
          >
            Return to Home
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-wasper-gold/10 to-wasper-gold/20 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Back Button */}
        <div className="mb-8">
          <Button
            variant="outline"
            onClick={() => navigate('/')}
            className="flex items-center gap-2 hover:bg-wasper-gold/20 border-wasper-gold/30"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Button>
        </div>

        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-r from-wasper-gold to-wasper-gold/80 rounded-full flex items-center justify-center mx-auto mb-4">
            <Crown className="h-8 w-8 text-wasper-dark" />
          </div>
          <h1 className="text-3xl font-bold text-wasper-dark mb-2">Impact Plan Discovery Call</h1>
          <p className="text-lg text-wasper-dark/80">Schedule your enterprise-level marketing strategy consultation</p>
          
          {/* Progress Steps */}
          <div className="flex justify-center items-center mt-8 space-x-4">
            <div className={`flex items-center space-x-2 ${currentStep === 'calendar' ? 'text-wasper-gold' : (currentStep === 'discovery' || currentStep === 'confirmation') ? 'text-gray-400' : 'text-wasper-gold'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep === 'calendar' ? 'bg-wasper-gold text-wasper-dark' : (currentStep === 'discovery' || currentStep === 'confirmation') ? 'bg-gray-300 text-wasper-dark/80' : 'bg-wasper-gold text-wasper-dark'}`}>
                1
              </div>
              <span className="font-medium">Calendar</span>
            </div>
            <ArrowRight className="h-4 w-4 text-gray-400" />
            <div className={`flex items-center space-x-2 ${currentStep === 'discovery' ? 'text-wasper-gold' : currentStep === 'calendar' ? 'text-gray-400' : 'text-wasper-gold'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep === 'discovery' ? 'bg-wasper-gold text-wasper-dark' : currentStep === 'calendar' ? 'bg-gray-300 text-wasper-dark/80' : 'bg-wasper-gold text-wasper-dark'}`}>
                2
              </div>
              <span className="font-medium">Discovery</span>
            </div>
            <ArrowRight className="h-4 w-4 text-gray-400" />
            <div className={`flex items-center space-x-2 ${currentStep === 'confirmation' ? 'text-wasper-gold' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep === 'confirmation' ? 'bg-wasper-gold text-wasper-dark' : 'bg-gray-300 text-wasper-dark/80'}`}>
                3
              </div>
              <span className="font-medium">Confirmation</span>
            </div>
          </div>
        </div>

        {currentStep === 'calendar' && (
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Calendar Selection */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-wasper-gold" />
                  Available Time Slots
                </CardTitle>
                <CardDescription>
                  Select your preferred date and time for the Impact plan consultation
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {Object.entries(slotsByDate).map(([date, slots]) => (
                  <div key={date}>
                    <h3 className="font-medium text-wasper-dark mb-2">{formatDate(date)}</h3>
                    <div className="grid grid-cols-3 gap-2">
                      {slots.map((slot) => (
                        <Button
                          key={`${slot.date}-${slot.time}`}
                          variant={selectedSlot?.date === slot.date && selectedSlot?.time === slot.time ? "default" : "outline"}
                          disabled={!slot.available}
                          onClick={() => setSelectedSlot({date: slot.date, time: slot.time})}
                          className={`text-sm ${
                            selectedSlot?.date === slot.date && selectedSlot?.time === slot.time 
                              ? "bg-wasper-gold hover:bg-wasper-gold/80" 
                              : ""
                          }`}
                        >
                          {slot.time}
                          {!slot.available && <Badge variant="secondary" className="ml-1 text-xs">Booked</Badge>}
                        </Button>
                      ))}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Contact Details */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5 text-wasper-gold" />
                  Your Details
                </CardTitle>
                <CardDescription>
                  Tell us about yourself and your business
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-wasper-dark mb-1">
                      Full Name *
                    </label>
                    <input
                      id="name"
                      type="text"
                      value={customerDetails.name}
                      onChange={(e) => setCustomerDetails(prev => ({...prev, name: e.target.value}))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-wasper-gold"
                      placeholder="Your full name"
                    />
                  </div>
                  <div>
                    <label htmlFor="jobTitle" className="block text-sm font-medium text-wasper-dark mb-1">
                      Job Title
                    </label>
                    <input
                      id="jobTitle"
                      type="text"
                      value={customerDetails.jobTitle}
                      onChange={(e) => setCustomerDetails(prev => ({...prev, jobTitle: e.target.value}))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-wasper-gold"
                      placeholder="CEO, Marketing Director, etc."
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-wasper-dark mb-1">
                    Email Address *
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={customerDetails.email}
                    onChange={(e) => setCustomerDetails(prev => ({...prev, email: e.target.value}))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-wasper-gold"
                    placeholder="your@email.com"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="company" className="block text-sm font-medium text-wasper-dark mb-1">
                      Company Name
                    </label>
                    <input
                      id="company"
                      type="text"
                      value={customerDetails.company}
                      onChange={(e) => setCustomerDetails(prev => ({...prev, company: e.target.value}))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-wasper-gold"
                      placeholder="Your company name"
                    />
                  </div>
                  <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-wasper-dark mb-1">
                      Phone Number
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      value={customerDetails.phone}
                      onChange={(e) => setCustomerDetails(prev => ({...prev, phone: e.target.value}))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-wasper-gold"
                      placeholder="+353 XX XXX XXXX"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="website" className="block text-sm font-medium text-wasper-dark mb-1">
                    Website URL
                  </label>
                  <input
                    id="website"
                    type="url"
                    value={customerDetails.website}
                    onChange={(e) => setCustomerDetails(prev => ({...prev, website: e.target.value}))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-wasper-gold"
                    placeholder="https://yourcompany.com"
                  />
                </div>

                {selectedSlot && (
                  <div className="bg-wasper-gold/10 border border-wasper-gold/30 rounded-md p-3">
                    <p className="text-sm font-medium text-wasper-dark">Selected Appointment:</p>
                    <p className="text-sm text-wasper-dark/80">
                      {formatDate(selectedSlot.date)} at {selectedSlot.time}
                    </p>
                  </div>
                )}

                <Button 
                  onClick={handleSlotSelection}
                  disabled={!selectedSlot || !customerDetails.name || !customerDetails.email}
                  className="w-full bg-wasper-gold hover:bg-wasper-gold/80 text-wasper-dark"
                >
                  Continue to Discovery Questions
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {currentStep === 'discovery' && (
          <div className="max-w-4xl mx-auto">
            <Card>
              <CardHeader>
                <CardTitle>Discovery Questions</CardTitle>
                <CardDescription>
                  Help us understand your business so we can provide the most valuable consultation
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="revenue" className="block text-sm font-medium text-wasper-dark mb-1">
                      Current Annual Revenue *
                    </label>
                    <select
                      id="revenue"
                      value={discoveryAnswers.currentRevenue}
                      onChange={(e) => setDiscoveryAnswers(prev => ({...prev, currentRevenue: e.target.value}))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-wasper-gold"
                    >
                      <option value="">Select range</option>
                      <option value="under-1m">Under €1M</option>
                      <option value="1-5m">€1M - €5M</option>
                      <option value="5-10m">€5M - €10M</option>
                      <option value="10-50m">€10M - €50M</option>
                      <option value="over-50m">Over €50M</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="budget" className="block text-sm font-medium text-wasper-dark mb-1">
                      Monthly Marketing Budget *
                    </label>
                    <select
                      id="budget"
                      value={discoveryAnswers.marketingBudget}
                      onChange={(e) => setDiscoveryAnswers(prev => ({...prev, marketingBudget: e.target.value}))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-wasper-gold"
                    >
                      <option value="">Select range</option>
                      <option value="under-5k">Under €5,000</option>
                      <option value="5-10k">€5,000 - €10,000</option>
                      <option value="10-25k">€10,000 - €25,000</option>
                      <option value="25-50k">€25,000 - €50,000</option>
                      <option value="over-50k">Over €50,000</option>
                    </select>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="teamSize" className="block text-sm font-medium text-wasper-dark mb-1">
                      Marketing Team Size
                    </label>
                    <select
                      id="teamSize"
                      value={discoveryAnswers.teamSize}
                      onChange={(e) => setDiscoveryAnswers(prev => ({...prev, teamSize: e.target.value}))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-wasper-gold"
                    >
                      <option value="">Select size</option>
                      <option value="none">No dedicated marketing team</option>
                      <option value="1-2">1-2 people</option>
                      <option value="3-5">3-5 people</option>
                      <option value="6-10">6-10 people</option>
                      <option value="over-10">More than 10 people</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="timeline" className="block text-sm font-medium text-wasper-dark mb-1">
                      Implementation Timeline
                    </label>
                    <select
                      id="timeline"
                      value={discoveryAnswers.timeline}
                      onChange={(e) => setDiscoveryAnswers(prev => ({...prev, timeline: e.target.value}))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-wasper-gold"
                    >
                      <option value="">Select timeline</option>
                      <option value="immediate">Start immediately</option>
                      <option value="1-month">Within 1 month</option>
                      <option value="3-months">Within 3 months</option>
                      <option value="6-months">Within 6 months</option>
                      <option value="exploring">Just exploring options</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="challenges" className="block text-sm font-medium text-wasper-dark mb-1">
                    Primary Marketing Challenges *
                  </label>
                  <textarea
                    id="challenges"
                    value={discoveryAnswers.primaryChallenges}
                    onChange={(e) => setDiscoveryAnswers(prev => ({...prev, primaryChallenges: e.target.value}))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-wasper-gold"
                    rows={3}
                    placeholder="What are your biggest marketing challenges right now?"
                  />
                </div>

                <div>
                  <label htmlFor="currentMarketing" className="block text-sm font-medium text-wasper-dark mb-1">
                    Current Marketing Activities
                  </label>
                  <textarea
                    id="currentMarketing"
                    value={discoveryAnswers.currentMarketing}
                    onChange={(e) => setDiscoveryAnswers(prev => ({...prev, currentMarketing: e.target.value}))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-wasper-gold"
                    rows={3}
                    placeholder="What marketing activities are you currently doing?"
                  />
                </div>

                <div>
                  <label htmlFor="metrics" className="block text-sm font-medium text-wasper-dark mb-1">
                    Success Metrics *
                  </label>
                  <textarea
                    id="metrics"
                    value={discoveryAnswers.successMetrics}
                    onChange={(e) => setDiscoveryAnswers(prev => ({...prev, successMetrics: e.target.value}))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-wasper-gold"
                    rows={3}
                    placeholder="How do you measure marketing success? What are your key goals?"
                  />
                </div>

                <div>
                  <label htmlFor="competitors" className="block text-sm font-medium text-wasper-dark mb-1">
                    Competitor Concerns
                  </label>
                  <textarea
                    id="competitors"
                    value={discoveryAnswers.competitorConcerns}
                    onChange={(e) => setDiscoveryAnswers(prev => ({...prev, competitorConcerns: e.target.value}))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-wasper-gold"
                    rows={3}
                    placeholder="Who are your main competitors and what marketing advantages do they have?"
                  />
                </div>

                <Button 
                  onClick={handleDiscoverySubmit}
                  disabled={isBooking}
                  className="w-full bg-wasper-gold hover:bg-wasper-gold/80 text-wasper-dark"
                >
                  {isBooking ? "Submitting..." : "Submit & Confirm Appointment"}
                </Button>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}