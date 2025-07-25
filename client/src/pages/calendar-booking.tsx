import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, User, ArrowLeft, Home } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { useLocation } from 'wouter';

// Available time slots - can be configured to pull from backend/calendar API
const availableSlots = [
  { date: '2025-07-25', time: '10:00', available: true },
  { date: '2025-07-25', time: '14:00', available: true },
  { date: '2025-07-25', time: '16:00', available: false },
  { date: '2025-07-26', time: '09:00', available: true },
  { date: '2025-07-26', time: '11:00', available: true },
  { date: '2025-07-26', time: '15:00', available: true },
  { date: '2025-07-28', time: '10:00', available: true },
  { date: '2025-07-28', time: '13:00', available: true },
  { date: '2025-07-28', time: '16:30', available: true },
  { date: '2025-07-29', time: '09:30', available: true },
  { date: '2025-07-29', time: '14:00', available: true },
  { date: '2025-07-30', time: '10:00', available: true },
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

export default function CalendarBooking() {
  const [selectedSlot, setSelectedSlot] = useState<{date: string, time: string} | null>(null);
  const [isBooking, setIsBooking] = useState(false);
  const [customerDetails, setCustomerDetails] = useState({
    name: '',
    email: '',
    company: '',
    message: ''
  });
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const handleBooking = async () => {
    if (!selectedSlot || !customerDetails.name || !customerDetails.email) {
      toast({
        title: "Missing Information",
        description: "Please select a time slot and fill in your contact details.",
        variant: "destructive",
      });
      return;
    }

    setIsBooking(true);
    try {
      await apiRequest('POST', '/api/calendar-booking', {
        slot: selectedSlot,
        customer: customerDetails,
        plan: 'growth'
      });

      toast({
        title: "Appointment Booked!",
        description: `Your Growth plan consultation is scheduled for ${formatDate(selectedSlot.date)} at ${selectedSlot.time}. You'll receive a calendar invite shortly.`,
      });

      // Reset form
      setSelectedSlot(null);
      setCustomerDetails({ name: '', email: '', company: '', message: '' });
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-wasper-gold/10 to-wasper-gold/20 py-12 px-4">
      <div className="max-w-4xl mx-auto">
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
            <Calendar className="h-8 w-8 text-wasper-dark" />
          </div>
          <h1 className="text-3xl font-bold text-wasper-dark mb-2">Book Your Growth Plan Consultation</h1>
          <p className="text-lg text-wasper-dark/80">Schedule a personalized strategy session with our marketing experts</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Calendar Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-wasper-gold" />
                Available Time Slots
              </CardTitle>
              <CardDescription>
                Select your preferred date and time for the consultation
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
                            ? "bg-wasper-gold hover:bg-wasper-gold/80 text-wasper-dark" 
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
                Tell us about your business so we can prepare for your consultation
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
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
                <label htmlFor="message" className="block text-sm font-medium text-wasper-dark mb-1">
                  Message (Optional)
                </label>
                <textarea
                  id="message"
                  value={customerDetails.message}
                  onChange={(e) => setCustomerDetails(prev => ({...prev, message: e.target.value}))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-wasper-gold"
                  rows={3}
                  placeholder="Tell us about your marketing goals and challenges..."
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
                onClick={handleBooking}
                disabled={isBooking || !selectedSlot}
                className="w-full bg-wasper-gold hover:bg-wasper-gold/80 text-wasper-dark"
              >
                {isBooking ? "Booking..." : "Confirm Appointment"}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* What to Expect */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>What to Expect in Your Consultation</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-wasper-gold/20 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-wasper-dark font-bold">1</span>
                </div>
                <h3 className="font-medium mb-2 text-wasper-dark">Business Analysis</h3>
                <p className="text-sm text-wasper-dark/80">We'll analyze your current marketing efforts and identify growth opportunities</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-wasper-gold/20 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-wasper-dark font-bold">2</span>
                </div>
                <h3 className="font-medium mb-2 text-wasper-dark">Strategy Development</h3>
                <p className="text-sm text-wasper-dark/80">Create a customized Growth plan tailored to your business goals and budget</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-wasper-gold/20 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-wasper-dark font-bold">3</span>
                </div>
                <h3 className="font-medium mb-2 text-wasper-dark">Implementation Plan</h3>
                <p className="text-sm text-wasper-dark/80">Get a clear roadmap with actionable steps and timeline for your marketing growth</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}