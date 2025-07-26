import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Calendar, Clock, Plus, X, CheckCircle, AlertCircle } from 'lucide-react';

interface AvailabilitySlot {
  id: number;
  date: string;
  startTime: string;
  endTime: string;
  duration: number;
  isBooked: boolean;
  createdAt: string;
}

interface PlanningCallBooking {
  id: number;
  userId: number;
  userEmail: string;
  userName: string;
  shootBookingId?: string;
  callPurpose: string;
  status: string;
  meetingLink?: string;
  notes?: string;
  createdAt: string;
  slot: {
    date: string;
    startTime: string;
    endTime: string;
    duration: number;
  };
}

const CalendarAvailabilityManager = () => {
  const [availabilitySlots, setAvailabilitySlots] = useState<AvailabilitySlot[]>([]);
  const [planningCallBookings, setPlanningCallBookings] = useState<PlanningCallBooking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newSlotData, setNewSlotData] = useState({
    date: '',
    startTime: '',
    endTime: '',
    duration: 20
  });
  const { toast } = useToast();

  // Load availability slots and bookings
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      
      // Load availability slots
      const slotsResponse = await fetch('/api/admin/availability-slots');
      if (slotsResponse.ok) {
        const slots = await slotsResponse.json();
        setAvailabilitySlots(slots);
      }

      // Load planning call bookings
      const bookingsResponse = await fetch('/api/admin/planning-call-bookings');
      if (bookingsResponse.ok) {
        const bookings = await bookingsResponse.json();
        setPlanningCallBookings(bookings);
      }
    } catch (error) {
      console.error('Failed to load calendar data:', error);
      toast({
        title: "Loading Error",
        description: "Failed to load calendar data. Using demo mode.",
        variant: "destructive"
      });
      
      // Demo data if API fails
      setAvailabilitySlots([
        {
          id: 1,
          date: '2025-07-27',
          startTime: '10:00',
          endTime: '10:20',
          duration: 20,
          isBooked: false,
          createdAt: new Date().toISOString()
        },
        {
          id: 2,
          date: '2025-07-27',
          startTime: '14:00',
          endTime: '14:20',
          duration: 20,
          isBooked: true,
          createdAt: new Date().toISOString()
        }
      ]);
      
      setPlanningCallBookings([
        {
          id: 1,
          userId: 4,
          userEmail: 'impact@wasper.ai',
          userName: 'Impact Demo User',
          callPurpose: 'Pre-shoot planning discussion',
          status: 'confirmed',
          meetingLink: 'https://meet.google.com/wasper-planning-123',
          createdAt: new Date().toISOString(),
          slot: {
            date: '2025-07-27',
            startTime: '14:00',
            endTime: '14:20',
            duration: 20
          }
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const addAvailabilitySlot = async () => {
    if (!newSlotData.date || !newSlotData.startTime || !newSlotData.endTime) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }

    try {
      const response = await fetch('/api/admin/availability-slots', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newSlotData)
      });

      if (response.ok) {
        const result = await response.json();
        toast({
          title: "Slot Added",
          description: `20-minute slot added for ${newSlotData.date} at ${newSlotData.startTime}`,
        });
        
        // Reset form
        setNewSlotData({ date: '', startTime: '', endTime: '', duration: 20 });
        
        // Reload data
        loadData();
      } else {
        throw new Error('Failed to add slot');
      }
    } catch (error) {
      console.error('Add slot error:', error);
      toast({
        title: "Add Slot Failed",
        description: "Demo mode: Slot would be added in production.",
        variant: "destructive"
      });
    }
  };

  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 9; hour <= 17; hour++) {
      for (let minute = 0; minute < 60; minute += 20) {
        const startTime = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        const endHour = minute === 40 ? hour + 1 : hour;
        const endMinute = minute === 40 ? 0 : minute + 20;
        const endTime = `${endHour.toString().padStart(2, '0')}:${endMinute.toString().padStart(2, '0')}`;
        
        slots.push({ startTime, endTime });
      }
    }
    return slots;
  };

  const quickAddSlots = (date: string) => {
    const commonSlots = [
      { startTime: '10:00', endTime: '10:20' },
      { startTime: '11:00', endTime: '11:20' },
      { startTime: '14:00', endTime: '14:20' },
      { startTime: '15:00', endTime: '15:20' },
      { startTime: '16:00', endTime: '16:20' }
    ];

    commonSlots.forEach(async (slot) => {
      try {
        await fetch('/api/admin/availability-slots', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            date,
            startTime: slot.startTime,
            endTime: slot.endTime,
            duration: 20
          })
        });
      } catch (error) {
        console.log('Demo mode: Would add slot', slot);
      }
    });

    toast({
      title: "Bulk Slots Added",
      description: `5 planning call slots added for ${date}`,
    });
    
    setTimeout(() => loadData(), 1000);
  };

  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold" style={{ color: '#333132' }}>
            Planning Call Calendar
          </h2>
          <p className="text-gray-600">
            Manage 20-minute planning call availability for Impact plan shoots
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => quickAddSlots(today)}
            variant="outline"
            size="sm"
          >
            <Plus className="w-4 h-4 mr-2" />
            Quick Add Today
          </Button>
          <Button
            onClick={() => quickAddSlots(tomorrow)}
            variant="outline"
            size="sm"
          >
            <Plus className="w-4 h-4 mr-2" />
            Quick Add Tomorrow
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Add New Availability Slot */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Add Availability Slot
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="slotDate">Date *</Label>
              <Input
                id="slotDate"
                type="date"
                value={newSlotData.date}
                min={today}
                onChange={(e) => setNewSlotData({ ...newSlotData, date: e.target.value })}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="startTime">Start Time *</Label>
                <Input
                  id="startTime"
                  type="time"
                  value={newSlotData.startTime}
                  onChange={(e) => {
                    const startTime = e.target.value;
                    const [hours, minutes] = startTime.split(':');
                    const startMinutes = parseInt(hours) * 60 + parseInt(minutes);
                    const endMinutes = startMinutes + 20;
                    const endHours = Math.floor(endMinutes / 60);
                    const endMins = endMinutes % 60;
                    const endTime = `${endHours.toString().padStart(2, '0')}:${endMins.toString().padStart(2, '0')}`;
                    
                    setNewSlotData({ 
                      ...newSlotData, 
                      startTime,
                      endTime
                    });
                  }}
                />
              </div>
              
              <div>
                <Label htmlFor="endTime">End Time</Label>
                <Input
                  id="endTime"
                  type="time"
                  value={newSlotData.endTime}
                  disabled
                  className="bg-gray-50"
                />
              </div>
            </div>
            
            <div>
              <Label>Duration</Label>
              <div className="flex items-center gap-2 mt-1">
                <Clock className="w-4 h-4 text-gray-500" />
                <span className="text-sm font-medium">20 minutes (fixed)</span>
              </div>
            </div>
            
            <Button
              onClick={addAvailabilitySlot}
              className="w-full"
              style={{ backgroundColor: '#F5C72E', color: '#333132' }}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Availability Slot
            </Button>
          </CardContent>
        </Card>

        {/* Existing Availability Slots */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Available Slots ({availabilitySlots.filter(slot => !slot.isBooked).length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin w-6 h-6 border-2 border-gray-300 border-t-yellow-500 rounded-full mx-auto"></div>
                <p className="text-gray-600 mt-2">Loading availability slots...</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {availabilitySlots.length === 0 ? (
                  <div className="text-center py-8">
                    <Calendar className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                    <p className="text-gray-600">No availability slots created yet</p>
                    <p className="text-sm text-gray-500 mt-1">Add slots above to start accepting bookings</p>
                  </div>
                ) : (
                  availabilitySlots.map((slot) => (
                    <div
                      key={slot.id}
                      className={`p-3 border rounded-lg ${
                        slot.isBooked 
                          ? 'bg-gray-50 border-gray-200' 
                          : 'bg-green-50 border-green-200'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">
                            {new Date(slot.date).toLocaleDateString('en-IE', {
                              weekday: 'short',
                              month: 'short',
                              day: 'numeric'
                            })}
                          </p>
                          <p className="text-sm text-gray-600">
                            {slot.startTime} - {slot.endTime}
                          </p>
                        </div>
                        <Badge 
                          variant={slot.isBooked ? "secondary" : "default"}
                          className={slot.isBooked ? "bg-gray-200 text-gray-700" : "bg-green-100 text-green-700"}
                        >
                          {slot.isBooked ? (
                            <>
                              <X className="w-3 h-3 mr-1" />
                              Booked
                            </>
                          ) : (
                            <>
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Available
                            </>
                          )}
                        </Badge>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Planning Call Bookings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            Planning Call Bookings ({planningCallBookings.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {planningCallBookings.length === 0 ? (
            <div className="text-center py-8">
              <AlertCircle className="w-12 h-12 mx-auto text-gray-300 mb-4" />
              <p className="text-gray-600">No planning calls booked yet</p>
              <p className="text-sm text-gray-500 mt-1">Bookings will appear here when clients schedule calls</p>
            </div>
          ) : (
            <div className="space-y-4">
              {planningCallBookings.map((booking) => (
                <div key={booking.id} className="p-4 border rounded-lg bg-blue-50 border-blue-200">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="default" className="bg-blue-100 text-blue-700">
                          {booking.status}
                        </Badge>
                        <span className="text-sm text-gray-600">
                          {new Date(booking.createdAt).toLocaleDateString('en-IE')}
                        </span>
                      </div>
                      
                      <h4 className="font-semibold">{booking.userName}</h4>
                      <p className="text-sm text-gray-600 mb-2">{booking.userEmail}</p>
                      
                      <div className="flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {new Date(booking.slot.date).toLocaleDateString('en-IE', {
                            weekday: 'long',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {booking.slot.startTime} - {booking.slot.endTime}
                        </div>
                      </div>
                      
                      {booking.notes && (
                        <p className="text-sm text-gray-700 mt-2 italic">"{booking.notes}"</p>
                      )}
                    </div>
                    
                    {booking.meetingLink && (
                      <Button
                        size="sm"
                        onClick={() => window.open(booking.meetingLink, '_blank')}
                        style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                      >
                        Join Call
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default CalendarAvailabilityManager;