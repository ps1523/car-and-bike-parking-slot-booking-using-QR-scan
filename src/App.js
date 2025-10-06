import React, { useState, useEffect } from 'react';
import { Car, Bike, MapPin, Clock, QrCode, CreditCard, CheckCircle, XCircle, Navigation, Building2, Film, PartyPopper, Trash2, Eye, AlertCircle, Shield, Zap, Award, Users, PhoneCall, Mail, Facebook, Twitter, Instagram, Linkedin, Menu, X, ArrowRight, Star, TrendingUp } from 'lucide-react';

const ParkingWebsite = () => {
  const [currentPage, setCurrentPage] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [bookings, setBookings] = useState([]);
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedArea, setSelectedArea] = useState('');
  const [selectedVenue, setSelectedVenue] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [qrCode, setQrCode] = useState('');
  const [showQR, setShowQR] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [scanInput, setScanInput] = useState('');

  const [bookingForm, setBookingForm] = useState({
    vehicleType: 'car',
    vehicleNumber: '',
    userName: '',
    phone: '',
    persons: 1,
    duration: 1,
    durationType: 'hours',
    email: ''
  });

  const cities = [
    { id: 1, name: 'Mumbai', areas: ['Andheri', 'Bandra', 'Juhu', 'Lower Parel'] },
    { id: 2, name: 'Delhi', areas: ['Connaught Place', 'Saket', 'Nehru Place', 'Karol Bagh'] },
    { id: 3, name: 'Bangalore', areas: ['Koramangala', 'Indiranagar', 'Whitefield', 'MG Road'] },
    { id: 4, name: 'Chennai', areas: ['T Nagar', 'Anna Nagar', 'Velachery', 'Adyar'] }
  ];

  const venues = [
    {
      id: 1,
      name: 'Phoenix Mall',
      type: 'mall',
      icon: Building2,
      totalSlots: { car: 120, bike: 80 },
      pricePerHour: { car: 50, bike: 20 },
      pricePerDay: { car: 400, bike: 150 },
      floors: ['Ground Floor', 'First Floor', 'Second Floor'],
      image: '🏢'
    },
    {
      id: 2,
      name: 'Inox Cinema',
      type: 'cinema',
      icon: Film,
      totalSlots: { car: 80, bike: 60 },
      pricePerHour: { car: 40, bike: 15 },
      pricePerDay: { car: 350, bike: 120 },
      floors: ['Ground Floor', 'Basement'],
      image: '🎬'
    },
    {
      id: 3,
      name: 'Grand Celebration Hall',
      type: 'marriage',
      icon: PartyPopper,
      totalSlots: { car: 200, bike: 150 },
      pricePerHour: { car: 30, bike: 10 },
      pricePerDay: { car: 250, bike: 80 },
      floors: ['Open Parking', 'Covered Area'],
      image: '💒'
    }
  ];

  const [parkingSlots, setParkingSlots] = useState({});

  useEffect(() => {
    const initialSlots = {};
    venues.forEach(venue => {
      initialSlots[venue.id] = generateSlots(venue);
    });
    setParkingSlots(initialSlots);
  }, []);

  const generateSlots = (venue) => {
    const slots = {};
    venue.floors.forEach((floor, floorIdx) => {
      slots[floor] = {
        car: Array.from({ length: venue.totalSlots.car / venue.floors.length }, (_, i) => ({
          id: `C${floorIdx}${String.fromCharCode(65 + Math.floor(i / 10))}${(i % 10) + 1}`,
          type: 'car',
          available: Math.random() > 0.3,
          floor: floor
        })),
        bike: Array.from({ length: venue.totalSlots.bike / venue.floors.length }, (_, i) => ({
          id: `B${floorIdx}${String.fromCharCode(65 + Math.floor(i / 10))}${(i % 10) + 1}`,
          type: 'bike',
          available: Math.random() > 0.2,
          floor: floor
        }))
      };
    });
    return slots;
  };

  const getAvailableSlots = (venueId, vehicleType) => {
    if (!parkingSlots[venueId]) return { available: 0, total: 0 };
    let available = 0;
    let total = 0;
    Object.values(parkingSlots[venueId]).forEach(floor => {
      const slots = floor[vehicleType] || [];
      total += slots.length;
      available += slots.filter(s => s.available).length;
    });
    return { available, total };
  };

  const calculatePrice = () => {
    if (!selectedVenue || !bookingForm.duration) return 0;
    const priceKey = bookingForm.durationType === 'hours' ? 'pricePerHour' : 'pricePerDay';
    return selectedVenue[priceKey][bookingForm.vehicleType] * bookingForm.duration;
  };

  const generateQRCode = () => {
    const code = `PSB${Date.now().toString().slice(-8)}${Math.random().toString(36).substr(2, 4).toUpperCase()}`;
    return code;
  };

  const handleBooking = () => {
    if (!selectedSlot || !bookingForm.vehicleNumber || !bookingForm.userName || !bookingForm.phone) {
      alert('Please fill all required fields');
      return;
    }

    const qr = generateQRCode();
    const newBooking = {
      id: Date.now(),
      qrCode: qr,
      ...bookingForm,
      city: selectedCity,
      area: selectedArea,
      venue: selectedVenue.name,
      slot: selectedSlot,
      price: calculatePrice(),
      bookingDate: new Date().toLocaleString(),
      status: 'active'
    };

    setBookings([newBooking, ...bookings]);
    setQrCode(qr);
    setShowQR(true);

    const updatedSlots = { ...parkingSlots };
    Object.keys(updatedSlots[selectedVenue.id]).forEach(floor => {
      const slotArray = updatedSlots[selectedVenue.id][floor][bookingForm.vehicleType];
      const slotIndex = slotArray.findIndex(s => s.id === selectedSlot.id);
      if (slotIndex !== -1) {
        slotArray[slotIndex].available = false;
      }
    });
    setParkingSlots(updatedSlots);
  };

  const handleQRScan = () => {
    const booking = bookings.find(b => b.qrCode === scanInput);
    if (booking) {
      alert(`✅ Valid Booking Found!\n\nSlot: ${booking.slot.id}\nVehicle: ${booking.vehicleNumber}\nName: ${booking.userName}\nFloor: ${booking.slot.floor}`);
    } else {
      alert('❌ Invalid QR Code');
    }
    setScanInput('');
  };

  const deleteBooking = (id) => {
    const booking = bookings.find(b => b.id === id);
    if (booking && window.confirm('Delete this booking?')) {
      const venue = venues.find(v => v.name === booking.venue);
      if (venue) {
        const updatedSlots = { ...parkingSlots };
        Object.keys(updatedSlots[venue.id]).forEach(floor => {
          const slotArray = updatedSlots[venue.id][floor][booking.vehicleType];
          const slotIndex = slotArray.findIndex(s => s.id === booking.slot.id);
          if (slotIndex !== -1) {
            slotArray[slotIndex].available = true;
          }
        });
        setParkingSlots(updatedSlots);
      }
      setBookings(bookings.filter(b => b.id !== id));
    }
  };

  const resetBooking = () => {
    setStep(1);
    setSelectedCity('');
    setSelectedArea('');
    setSelectedVenue(null);
    setSelectedSlot(null);
    setShowQR(false);
    setBookingForm({
      vehicleType: 'car',
      vehicleNumber: '',
      userName: '',
      phone: '',
      persons: 1,
      duration: 1,
      durationType: 'hours',
      email: ''
    });
  };

  // HOME PAGE
  const HomePage = () => (
    <div>
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute w-96 h-96 bg-white opacity-10 rounded-full -top-20 -left-20 animate-pulse"></div>
          <div className="absolute w-96 h-96 bg-white opacity-10 rounded-full -bottom-20 -right-20 animate-pulse delay-1000"></div>
        </div>
        
        <div className="relative z-10 text-center px-6 max-w-5xl mx-auto">
          <div className="text-8xl mb-8 animate-bounce">🅿️</div>
          <h1 className="text-6xl md:text-7xl font-bold text-white mb-6 leading-tight">
            Smart Parking<br/>Made Simple
          </h1>
          <p className="text-xl md:text-2xl text-white/90 mb-8 max-w-3xl mx-auto">
            Book your parking slot in seconds with QR code technology. Available at Malls, Cinemas, and Event Halls across India.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <button 
              onClick={() => setCurrentPage('booking')}
              className="px-8 py-4 bg-white text-indigo-600 rounded-full font-bold text-lg hover:bg-gray-100 transition transform hover:scale-105 shadow-2xl flex items-center gap-2"
            >
              Book Now <ArrowRight className="w-5 h-5" />
            </button>
            <button 
              onClick={() => setCurrentPage('about')}
              className="px-8 py-4 bg-transparent border-2 border-white text-white rounded-full font-bold text-lg hover:bg-white hover:text-indigo-600 transition"
            >
              Learn More
            </button>
          </div>
          
          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
              <div className="text-4xl mb-3">⚡</div>
              <h3 className="text-2xl font-bold text-white mb-2">Instant Booking</h3>
              <p className="text-white/80">Book in under 60 seconds</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
              <div className="text-4xl mb-3">📱</div>
              <h3 className="text-2xl font-bold text-white mb-2">QR Technology</h3>
              <p className="text-white/80">Google Lens compatible</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
              <div className="text-4xl mb-3">💰</div>
              <h3 className="text-2xl font-bold text-white mb-2">Best Prices</h3>
              <p className="text-white/80">Hourly & daily rates</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold text-gray-800 mb-4">Why Choose PSB?</h2>
            <p className="text-xl text-gray-600">The future of parking is here</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: '🎯', title: 'Real-Time Availability', desc: 'See available slots instantly' },
              { icon: '🔒', title: 'Secure Payment', desc: 'Safe & encrypted transactions' },
              { icon: '📍', title: 'Multi-Location', desc: 'Malls, cinemas & event halls' },
              { icon: '⏰', title: 'Flexible Duration', desc: 'Book by hour or day' },
              { icon: '🚗', title: 'Car & Bike Parking', desc: 'Support for all vehicles' },
              { icon: '📊', title: 'Smart Dashboard', desc: 'Manage all bookings easily' },
              { icon: '🎫', title: 'Digital QR Pass', desc: 'No paper tickets needed' },
              { icon: '💳', title: 'Easy Refunds', desc: 'Hassle-free cancellations' }
            ].map((feature, idx) => (
              <div key={idx} className="bg-white rounded-2xl p-6 shadow-xl hover:shadow-2xl transition transform hover:-translate-y-2">
                <div className="text-5xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="py-20 bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            <div>
              <TrendingUp className="w-12 h-12 mx-auto mb-4" />
              <div className="text-5xl font-bold mb-2">50K+</div>
              <p className="text-xl text-white/80">Active Users</p>
            </div>
            <div>
              <Building2 className="w-12 h-12 mx-auto mb-4" />
              <div className="text-5xl font-bold mb-2">200+</div>
              <p className="text-xl text-white/80">Partner Venues</p>
            </div>
            <div>
              <CheckCircle className="w-12 h-12 mx-auto mb-4" />
              <div className="text-5xl font-bold mb-2">1M+</div>
              <p className="text-xl text-white/80">Bookings Completed</p>
            </div>
            <div>
              <Star className="w-12 h-12 mx-auto mb-4" />
              <div className="text-5xl font-bold mb-2">4.8/5</div>
              <p className="text-xl text-white/80">User Rating</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold text-gray-800 mb-4">How It Works</h2>
            <p className="text-xl text-gray-600">Simple steps to hassle-free parking</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            {[
              { num: '1', icon: '📍', title: 'Choose Location', desc: 'Select your city and area' },
              { num: '2', icon: '🏢', title: 'Pick Venue', desc: 'Choose from available venues' },
              { num: '3', icon: '🅿️', title: 'Select Slot', desc: 'Pick your parking spot' },
              { num: '4', icon: '💳', title: 'Make Payment', desc: 'Secure online payment' },
              { num: '5', icon: '📱', title: 'Get QR Code', desc: 'Show at entrance & park' }
            ].map((step, idx) => (
              <div key={idx} className="relative">
                <div className="bg-gradient-to-br from-indigo-500 to-purple-500 rounded-2xl p-8 text-white text-center shadow-xl">
                  <div className="absolute -top-4 -right-4 w-12 h-12 bg-yellow-400 rounded-full flex items-center justify-center text-2xl font-bold text-gray-800">
                    {step.num}
                  </div>
                  <div className="text-5xl mb-4">{step.icon}</div>
                  <h3 className="text-xl font-bold mb-2">{step.title}</h3>
                  <p className="text-white/90">{step.desc}</p>
                </div>
                {idx < 4 && (
                  <div className="hidden md:block absolute top-1/2 -right-3 transform -translate-y-1/2 z-10">
                    <ArrowRight className="w-6 h-6 text-indigo-600" />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <button 
              onClick={() => setCurrentPage('booking')}
              className="px-10 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-full font-bold text-lg hover:shadow-2xl transition transform hover:scale-105"
            >
              Start Booking Now
            </button>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold text-gray-800 mb-4">What Our Users Say</h2>
            <p className="text-xl text-gray-600">Trusted by thousands across India</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { name: 'Rajesh Kumar', role: 'Mumbai', rating: 5, text: 'Amazing service! No more circling around looking for parking. The QR code system is brilliant.' },
              { name: 'Priya Sharma', role: 'Bangalore', rating: 5, text: 'Super convenient for mall visits. I always pre-book now. Saved me so much time and hassle!' },
              { name: 'Amit Patel', role: 'Delhi', rating: 5, text: 'Used it for a wedding function. Parking for 200 cars was seamless. Highly recommended!' }
            ].map((review, idx) => (
              <div key={idx} className="bg-white rounded-2xl p-8 shadow-xl">
                <div className="flex mb-4">
                  {[...Array(review.rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                  ))}
                </div>
                <p className="text-gray-700 mb-6 italic">"{review.text}"</p>
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-xl mr-4">
                    {review.name[0]}
                  </div>
                  <div>
                    <div className="font-bold text-gray-800">{review.name}</div>
                    <div className="text-gray-600 text-sm">{review.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );

  // ABOUT PAGE
  const AboutPage = () => (
    <div className="pt-20">
      <section className="py-20 bg-gradient-to-br from-indigo-100 to-purple-100">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto text-center">
            <div className="text-7xl mb-6">🅿️</div>
            <h1 className="text-5xl font-bold text-gray-800 mb-6">About PSB</h1>
            <p className="text-xl text-gray-700 leading-relaxed">
              Parking Slot Booking (PSB) is India's leading smart parking solution, revolutionizing how people find and book parking spaces. Founded in 2023, we've helped over 50,000 users across major Indian cities find convenient parking at malls, cinemas, and event venues.
            </p>
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold text-gray-800 mb-6">Our Mission</h2>
              <p className="text-lg text-gray-700 mb-4">
                To eliminate parking hassles in urban India by providing instant, technology-driven parking solutions that save time, reduce stress, and contribute to smarter cities.
              </p>
              <p className="text-lg text-gray-700">
                We believe parking should be the easiest part of your journey, not the hardest. That's why we've partnered with 200+ venues across India to bring you seamless parking experiences.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-8 text-white text-center">
                <div className="text-5xl mb-3">🎯</div>
                <div className="text-3xl font-bold mb-2">100%</div>
                <p>Digital Process</p>
              </div>
              <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-8 text-white text-center">
                <div className="text-5xl mb-3">⚡</div>
                <div className="text-3xl font-bold mb-2">60s</div>
                <p>Avg Booking Time</p>
              </div>
              <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl p-8 text-white text-center">
                <div className="text-5xl mb-3">🏆</div>
                <div className="text-3xl font-bold mb-2">4.8</div>
                <p>User Rating</p>
              </div>
              <div className="bg-gradient-to-br from-pink-500 to-pink-600 rounded-2xl p-8 text-white text-center">
                <div className="text-5xl mb-3">🌍</div>
                <div className="text-3xl font-bold mb-2">25+</div>
                <p>Cities Covered</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-6">
          <h2 className="text-4xl font-bold text-center text-gray-800 mb-12">Our Core Values</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white rounded-2xl p-8 shadow-xl text-center">
              <Shield className="w-16 h-16 text-indigo-600 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-800 mb-3">Trust & Security</h3>
              <p className="text-gray-600">Your data and payments are 100% secure with end-to-end encryption</p>
            </div>
            <div className="bg-white rounded-2xl p-8 shadow-xl text-center">
              <Zap className="w-16 h-16 text-indigo-600 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-800 mb-3">Innovation</h3>
              <p className="text-gray-600">Cutting-edge QR technology and real-time slot updates</p>
            </div>
            <div className="bg-white rounded-2xl p-8 shadow-xl text-center">
              <Users className="w-16 h-16 text-indigo-600 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-800 mb-3">Customer First</h3>
              <p className="text-gray-600">24/7 support and hassle-free booking experience</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );

  // BOOKING PAGE
  const BookingPage = () => (
    <div className="pt-20 min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* QR Scanner Modal */}
      {showScanner && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl">
            <div className="text-center mb-6">
              <div className="bg-indigo-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <QrCode className="w-10 h-10 text-indigo-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">Scan QR Code</h3>
              <p className="text-gray-600">Enter the code from Google Lens or QR scanner</p>
            </div>
            <input
              type="text"
              placeholder="Enter QR Code (e.g., PSB12345678ABCD)"
              value={scanInput}
              onChange={(e) => setScanInput(e.target.value.toUpperCase())}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl mb-4 focus:border-indigo-500 focus:outline-none text-center font-mono text-lg"
            />
            <div className="flex space-x-3">
              <button
                onClick={() => { setShowScanner(false); setScanInput(''); }}
                className="flex-1 px-6 py-3 bg-gray-200 text-gray-800 rounded-xl font-semibold hover:bg-gray-300 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleQRScan}
                className="flex-1 px-6 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition"
              >
                Verify
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QR Display Modal */}
      {showQR && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl">
            <div className="text-center">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-800 mb-2">Booking Confirmed! 🎉</h3>
              <p className="text-gray-600 mb-6">Show this QR code at the parking entrance</p>
              
              <div className="bg-gradient-to-br from-indigo-500 to-purple-500 p-8 rounded-2xl mb-6">
                <div className="bg-white p-6 rounded-xl">
                  <div className="text-6xl mb-4">📱</div>
                  <div className="font-mono text-2xl font-bold text-gray-800 tracking-wider break-all">
                    {qrCode}
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-4 mb-6 text-left">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Slot:</span>
                    <span className="font-semibold">{selectedSlot.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Floor:</span>
                    <span className="font-semibold">{selectedSlot.floor}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Vehicle:</span>
                    <span className="font-semibold">{bookingForm.vehicleNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Amount Paid:</span>
                    <span className="font-semibold text-green-600">₹{calculatePrice()}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={resetBooking}
                className="w-full px-6 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition"
              >
                Book Another Slot
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Booking Steps */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-xl p-8">
              {/* Progress Steps */}
              <div className="flex items-center justify-between mb-8">
                {[
                  { num: 1, label: 'Location' },
                  { num: 2, label: 'Venue' },
                  { num: 3, label: 'Slot' },
                  { num: 4, label: 'Details' },
                  { num: 5, label: 'Payment' }
                ].map((s, idx) => (
                  <React.Fragment key={s.num}>
                    <div className="flex flex-col items-center">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg transition ${
                        step >= s.num ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-500'
                      }`}>
                        {step > s.num ? '✓' : s.num}
                      </div>
                      <span className="text-xs mt-2 font-medium text-gray-600">{s.label}</span>
                    </div>
                    {idx < 4 && <div className={`flex-1 h-1 mx-2 ${step > s.num ? 'bg-indigo-600' : 'bg-gray-200'}`} />}
                  </React.Fragment>
                ))}
              </div>

              {/* Step 1: Select City & Area */}
              {step === 1 && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
                      <Navigation className="w-6 h-6 mr-2 text-indigo-600" />
                      Select Location
                    </h3>
                    <p className="text-gray-600 mb-6">Choose your city and area to find nearby parking</p>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">City</label>
                    <select
                      value={selectedCity}
                      onChange={(e) => { setSelectedCity(e.target.value); setSelectedArea(''); }}
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-indigo-500 focus:outline-none"
                    >
                      <option value="">Select City</option>
                      {cities.map(city => (
                        <option key={city.id} value={city.name}>{city.name}</option>
                      ))}
                    </select>
                  </div>

                  {selectedCity && (
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Area</label>
                      <select
                        value={selectedArea}
                        onChange={(e) => setSelectedArea(e.target.value)}
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-indigo-500 focus:outline-none"
                      >
                        <option value="">Select Area</option>
                        {cities.find(c => c.name === selectedCity)?.areas.map(area => (
                          <option key={area} value={area}>{area}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  <button
                    onClick={() => setStep(2)}
                    disabled={!selectedCity || !selectedArea}
                    className="w-full px-6 py-4 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition disabled:bg-gray-300 disabled:cursor-not-allowed"
                  >
                    Continue to Venues
                  </button>
                </div>
              )}

              {/* Step 2: Select Venue */}
              {step === 2 && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
                      <Building2 className="w-6 h-6 mr-2 text-indigo-600" />
                      Select Venue
                    </h3>
                    <p className="text-gray-600 mb-6">Choose from available parking venues in {selectedArea}, {selectedCity}</p>
                  </div>

                  <div className="space-y-4">
                    {venues.map(venue => {
                      const carSlots = getAvailableSlots(venue.id, 'car');
                      const bikeSlots = getAvailableSlots(venue.id, 'bike');
                      const VenueIcon = venue.icon;

                      return (
                        <div
                          key={venue.id}
                          onClick={() => setSelectedVenue(venue)}
                          className={`border-2 rounded-xl p-6 cursor-pointer transition hover:shadow-lg ${
                            selectedVenue?.id === venue.id ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 hover:border-indigo-300'
                          }`}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex items-start space-x-4">
                              <div className="text-5xl">{venue.image}</div>
                              <div>
                                <div className="flex items-center space-x-2 mb-2">
                                  <VenueIcon className="w-5 h-5 text-indigo-600" />
                                  <h4 className="text-xl font-bold text-gray-800">{venue.name}</h4>
                                </div>
                                <p className="text-gray-600 text-sm mb-3 capitalize">{venue.type} Parking</p>
                                
                                <div className="flex space-x-6 mb-3">
                                  <div>
                                    <div className="flex items-center space-x-2">
                                      <Car className="w-4 h-4 text-blue-600" />
                                      <span className="text-sm font-semibold text-gray-700">
                                        Cars: <span className={carSlots.available > 0 ? 'text-green-600' : 'text-red-600'}>
                                          {carSlots.available}/{carSlots.total}
                                        </span>
                                      </span>
                                    </div>
                                  </div>
                                  <div>
                                    <div className="flex items-center space-x-2">
                                      <Bike className="w-4 h-4 text-orange-600" />
                                      <span className="text-sm font-semibold text-gray-700">
                                        Bikes: <span className={bikeSlots.available > 0 ? 'text-green-600' : 'text-red-600'}>
                                          {bikeSlots.available}/{bikeSlots.total}
                                        </span>
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                <div className="flex items-center space-x-4 text-sm text-gray-600">
                                  <span>💰 ₹{venue.pricePerHour.car}/hr (Car)</span>
                                  <span>💰 ₹{venue.pricePerHour.bike}/hr (Bike)</span>
                                </div>
                              </div>
                            </div>
                            {selectedVenue?.id === venue.id && (
                              <CheckCircle className="w-6 h-6 text-indigo-600" />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex space-x-4">
                    <button
                      onClick={() => setStep(1)}
                      className="flex-1 px-6 py-4 bg-gray-200 text-gray-800 rounded-xl font-semibold hover:bg-gray-300 transition"
                    >
                      Back
                    </button>
                    <button
                      onClick={() => setStep(3)}
                      disabled={!selectedVenue}
                      className="flex-1 px-6 py-4 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition disabled:bg-gray-300 disabled:cursor-not-allowed"
                    >
                      Select Slot
                    </button>
                  </div>
                </div>
              )}

              {/* Step 3: Select Slot */}
              {step === 3 && selectedVenue && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-2 flex items-center">
                      <MapPin className="w-6 h-6 mr-2 text-indigo-600" />
                      Select Parking Slot
                    </h3>
                    <p className="text-gray-600 mb-4">{selectedVenue.name}</p>
                  </div>

                  <div className="flex space-x-4 mb-6">
                    <button
                      onClick={() => setBookingForm({...bookingForm, vehicleType: 'car'})}
                      className={`flex-1 px-6 py-3 rounded-xl font-semibold flex items-center justify-center space-x-2 transition ${
                        bookingForm.vehicleType === 'car' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'
                      }`}
                    >
                      <Car className="w-5 h-5" />
                      <span>Car</span>
                    </button>
                    <button
                      onClick={() => setBookingForm({...bookingForm, vehicleType: 'bike'})}
                      className={`flex-1 px-6 py-3 rounded-xl font-semibold flex items-center justify-center space-x-2 transition ${
                        bookingForm.vehicleType === 'bike' ? 'bg-orange-600 text-white' : 'bg-gray-200 text-gray-700'
                      }`}
                    >
                      <Bike className="w-5 h-5" />
                      <span>Bike</span>
                    </button>
                  </div>

                  <div className="max-h-96 overflow-y-auto space-y-6">
                    {selectedVenue.floors.map(floor => {
                      const slots = parkingSlots[selectedVenue.id]?.[floor]?.[bookingForm.vehicleType] || [];
                      return (
                        <div key={floor}>
                          <h4 className="font-bold text-gray-800 mb-3 flex items-center">
                            <Building2 className="w-4 h-4 mr-2" />
                            {floor}
                          </h4>
                          <div className="grid grid-cols-6 gap-2">
                            {slots.map(slot => (
                              <button
                                key={slot.id}
                                onClick={() => slot.available && setSelectedSlot(slot)}
                                disabled={!slot.available}
                                className={`p-3 rounded-lg font-semibold text-sm transition ${
                                  selectedSlot?.id === slot.id
                                    ? 'bg-indigo-600 text-white ring-2 ring-indigo-400'
                                    : slot.available
                                    ? 'bg-green-100 text-green-800 hover:bg-green-200'
                                    : 'bg-red-100 text-red-800 cursor-not-allowed'
                                }`}
                              >
                                {slot.id}
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex items-center space-x-6 p-4 bg-gray-50 rounded-xl text-sm">
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 bg-green-100 rounded"></div>
                      <span>Available</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 bg-red-100 rounded"></div>
                      <span>Occupied</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 bg-indigo-600 rounded"></div>
                      <span>Selected</span>
                    </div>
                  </div>

                  <div className="flex space-x-4">
                    <button
                      onClick={() => setStep(2)}
                      className="flex-1 px-6 py-4 bg-gray-200 text-gray-800 rounded-xl font-semibold hover:bg-gray-300 transition"
                    >
                      Back
                    </button>
                    <button
                      onClick={() => setStep(4)}
                      disabled={!selectedSlot}
                      className="flex-1 px-6 py-4 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition disabled:bg-gray-300 disabled:cursor-not-allowed"
                    >
                      Continue
                    </button>
                  </div>
                </div>
              )}

              {/* Step 4: Enter Details */}
              {step === 4 && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-4">Booking Details</h3>
                    <p className="text-gray-600">Slot: <span className="font-semibold">{selectedSlot.id}</span> - {selectedSlot.floor}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Vehicle Number *</label>
                      <input
                        type="text"
                        placeholder="e.g., MH01AB1234"
                        value={bookingForm.vehicleNumber}
                        onChange={(e) => setBookingForm({...bookingForm, vehicleNumber: e.target.value.toUpperCase()})}
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-indigo-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Your Name *</label>
                      <input
                        type="text"
                        placeholder="Full Name"
                        value={bookingForm.userName}
                        onChange={(e) => setBookingForm({...bookingForm, userName: e.target.value})}
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-indigo-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number *</label>
                      <input
                        type="tel"
                        placeholder="10-digit mobile"
                        value={bookingForm.phone}
                        onChange={(e) => setBookingForm({...bookingForm, phone: e.target.value})}
                        maxLength={10}
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-indigo-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
                      <input
                        type="email"
                        placeholder="your@email.com"
                        value={bookingForm.email}
                        onChange={(e) => setBookingForm({...bookingForm, email: e.target.value})}
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-indigo-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Number of Persons</label>
                      <input
                        type="number"
                        min="1"
                        max="10"
                        value={bookingForm.persons}
                        onChange={(e) => setBookingForm({...bookingForm, persons: parseInt(e.target.value)})}
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-indigo-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Duration</label>
                      <input
                        type="number"
                        min="1"
                        value={bookingForm.duration}
                        onChange={(e) => setBookingForm({...bookingForm, duration: parseInt(e.target.value)})}
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-indigo-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Duration Type</label>
                      <select
                        value={bookingForm.durationType}
                        onChange={(e) => setBookingForm({...bookingForm, durationType: e.target.value})}
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-indigo-500 focus:outline-none"
                      >
                        <option value="hours">Hours</option>
                        <option value="days">Days</option>
                      </select>
                    </div>
                  </div>

                  <div className="bg-indigo-50 border-2 border-indigo-200 rounded-xl p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-700 font-semibold">Total Amount:</span>
                      <span className="text-3xl font-bold text-indigo-600">₹{calculatePrice()}</span>
                    </div>
                    <p className="text-sm text-gray-600 mt-2">
                      {bookingForm.duration} {bookingForm.durationType} × ₹{bookingForm.durationType === 'hours' ? selectedVenue.pricePerHour[bookingForm.vehicleType] : selectedVenue.pricePerDay[bookingForm.vehicleType]} per {bookingForm.durationType === 'hours' ? 'hour' : 'day'}
                    </p>
                  </div>

                  <div className="flex space-x-4">
                    <button
                      onClick={() => setStep(3)}
                      className="flex-1 px-6 py-4 bg-gray-200 text-gray-800 rounded-xl font-semibold hover:bg-gray-300 transition"
                    >
                      Back
                    </button>
                    <button
                      onClick={() => setStep(5)}
                      disabled={!bookingForm.vehicleNumber || !bookingForm.userName || !bookingForm.phone}
                      className="flex-1 px-6 py-4 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition disabled:bg-gray-300 disabled:cursor-not-allowed"
                    >
                      Proceed to Payment
                    </button>
                  </div>
                </div>
              )}

              {/* Step 5: Payment */}
              {step === 5 && (
                <div className="space-y-6">
                  <div className="text-center">
                    <div className="bg-indigo-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                      <CreditCard className="w-10 h-10 text-indigo-600" />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-2">Payment</h3>
                    <p className="text-gray-600">Complete your booking payment</p>
                  </div>

                  <div className="bg-gradient-to-br from-indigo-500 to-purple-500 rounded-2xl p-6 text-white">
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span>Vehicle:</span>
                        <span className="font-semibold">{bookingForm.vehicleNumber}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Slot:</span>
                        <span className="font-semibold">{selectedSlot.id} - {selectedSlot.floor}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Duration:</span>
                        <span className="font-semibold">{bookingForm.duration} {bookingForm.durationType}</span>
                      </div>
                      <div className="border-t border-white border-opacity-30 pt-3 mt-3">
                        <div className="flex justify-between items-center text-xl">
                          <span className="font-semibold">Total:</span>
                          <span className="font-bold">₹{calculatePrice()}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Payment Method</label>
                      <div className="grid grid-cols-2 gap-3">
                        <button className="p-4 border-2 border-indigo-500 bg-indigo-50 rounded-xl font-semibold text-indigo-600">
                          💳 Card
                        </button>
                        <button className="p-4 border-2 border-gray-300 rounded-xl font-semibold text-gray-700 hover:border-indigo-300">
                          📱 UPI
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Card Number</label>
                      <input
                        type="text"
                        placeholder="1234 5678 9012 3456"
                        maxLength={19}
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-indigo-500 focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Expiry</label>
                        <input
                          type="text"
                          placeholder="MM/YY"
                          maxLength={5}
                          className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-indigo-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">CVV</label>
                        <input
                          type="text"
                          placeholder="123"
                          maxLength={3}
                          className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-indigo-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex space-x-4">
                    <button
                      onClick={() => setStep(4)}
                      className="flex-1 px-6 py-4 bg-gray-200 text-gray-800 rounded-xl font-semibold hover:bg-gray-300 transition"
                    >
                      Back
                    </button>
                    <button
                      onClick={handleBooking}
                      className="flex-1 px-6 py-4 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl font-semibold hover:from-green-600 hover:to-green-700 transition flex items-center justify-center space-x-2"
                    >
                      <CheckCircle className="w-5 h-5" />
                      <span>Confirm & Pay ₹{calculatePrice()}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Dashboard Sidebar */}
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-6 text-white shadow-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-green-100">Active Bookings</span>
                <CheckCircle className="w-6 h-6" />
              </div>
              <div className="text-4xl font-bold">{bookings.filter(b => b.status === 'active').length}</div>
            </div>

            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-blue-100">Total Revenue</span>
                <CreditCard className="w-6 h-6" />
              </div>
              <div className="text-4xl font-bold">₹{bookings.reduce((sum, b) => sum + b.price, 0)}</div>
            </div>

            <div className="bg-white rounded-2xl shadow-xl p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <Clock className="w-5 h-5 mr-2 text-indigo-600" />
                Recent Bookings
              </h3>
              
              {bookings.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-gray-300 text-6xl mb-3">🅿️</div>
                  <p className="text-gray-500">No bookings yet</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {bookings.map(booking => (
                    <div key={booking.id} className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          {booking.vehicleType === 'car' ? (
                            <Car className="w-5 h-5 text-blue-600" />
                          ) : (
                            <Bike className="w-5 h-5 text-orange-600" />
                          )}
                          <span className="font-bold text-gray-800">{booking.slot.id}</span>
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => {
                              setQrCode(booking.qrCode);
                              setShowQR(true);
                              setSelectedSlot(booking.slot);
                            }}
                            className="text-indigo-600 hover:text-indigo-800"
                            title="View QR"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => deleteBooking(booking.id)}
                            className="text-red-600 hover:text-red-800"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <div className="space-y-1 text-sm">
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Vehicle:</span>
                          <span className="font-semibold text-gray-800">{booking.vehicleNumber}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Name:</span>
                          <span className="font-semibold text-gray-800">{booking.userName}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Venue:</span>
                          <span className="font-semibold text-gray-800">{booking.venue}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Duration:</span>
                          <span className="font-semibold text-gray-800">
                            {booking.duration} {booking.durationType}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Amount:</span>
                          <span className="font-bold text-green-600">₹{booking.price}</span>
                        </div>
                        <div className="text-xs text-gray-500 mt-2">{booking.bookingDate}</div>
                      </div>
                      <div className="mt-3 pt-3 border-t border-gray-200">
                        <div className="flex items-center space-x-2">
                          <QrCode className="w-4 h-4 text-indigo-600" />
                          <span className="text-xs font-mono text-gray-600">{booking.qrCode}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl p-6 text-white shadow-xl">
              <h4 className="font-bold mb-3 flex items-center">
                <AlertCircle className="w-5 h-5 mr-2" />
                Quick Info
              </h4>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start">
                  <span className="mr-2">✓</span>
                  <span>Scan QR code with Google Lens at entrance</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-2">✓</span>
                  <span>Security will verify your booking</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-2">✓</span>
                  <span>Park in your assigned slot only</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-2">✓</span>
                  <span>Extra hours charged automatically</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // CONTACT PAGE
  const ContactPage = () => (
    <div className="pt-20 min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      <div className="container mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-800 mb-4">Contact Us</h1>
          <p className="text-xl text-gray-600">We're here to help you 24/7</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
          <div className="space-y-8">
            <div className="bg-white rounded-2xl p-8 shadow-xl">
              <div className="flex items-start space-x-4">
                <div className="bg-indigo-100 p-4 rounded-xl">
                  <PhoneCall className="w-8 h-8 text-indigo-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">Phone</h3>
                  <p className="text-gray-600 mb-2">Call us anytime</p>
                  <p className="text-indigo-600 font-semibold text-lg">+91 1800-123-4567</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-8 shadow-xl">
              <div className="flex items-start space-x-4">
                <div className="bg-green-100 p-4 rounded-xl">
                  <Mail className="w-8 h-8 text-green-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">Email</h3>
                  <p className="text-gray-600 mb-2">Send us a message</p>
                  <p className="text-green-600 font-semibold text-lg">support@psb.com</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-8 shadow-xl">
              <div className="flex items-start space-x-4">
                <div className="bg-blue-100 p-4 rounded-xl">
                  <MapPin className="w-8 h-8 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">Office</h3>
                  <p className="text-gray-600 mb-2">Visit our headquarters</p>
                  <p className="text-blue-600 font-semibold">
                    123 Tech Park, Bangalore<br/>Karnataka 560001, India
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-indigo-500 to-purple-500 rounded-2xl p-8 text-white">
              <h3 className="text-xl font-bold mb-4">Follow Us</h3>
              <div className="flex space-x-4">
                <button className="bg-white text-indigo-600 p-3 rounded-full hover:bg-gray-100 transition">
                  <Facebook className="w-6 h-6" />
                </button>
                <button className="bg-white text-indigo-600 p-3 rounded-full hover:bg-gray-100 transition">
                  <Twitter className="w-6 h-6" />
                </button>
                <button className="bg-white text-indigo-600 p-3 rounded-full hover:bg-gray-100 transition">
                  <Instagram className="w-6 h-6" />
                </button>
                <button className="bg-white text-indigo-600 p-3 rounded-full hover:bg-gray-100 transition">
                  <Linkedin className="w-6 h-6" />
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-xl">
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Send us a Message</h3>
            <form className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Name</label>
                <input
                  type="text"
                  placeholder="Your full name"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
                <input
                  type="email"
                  placeholder="your@email.com"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Phone</label>
                <input
                  type="tel"
                  placeholder="Your phone number"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Message</label>
                <textarea
                  rows={4}
                  placeholder="How can we help you?"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-indigo-500 focus:outline-none resize-none"
                ></textarea>
              </div>
              <button
                type="submit"
                className="w-full px-6 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold hover:shadow-xl transition"
              >
                Send Message
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen">
      {/* Navigation Bar */}
      <nav className="fixed top-0 w-full bg-white shadow-lg z-50">
        <div className="container mx-auto px-6">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setCurrentPage('home')}>
              <div className="bg-gradient-to-br from-indigo-600 to-purple-600 p-3 rounded-xl">
                <Car className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">PSB</h1>
                <p className="text-xs text-gray-600">Parking Solutions</p>
              </div>
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center space-x-8">
              <button
                onClick={() => setCurrentPage('home')}
                className={`font-semibold transition ${currentPage === 'home' ? 'text-indigo-600' : 'text-gray-700 hover:text-indigo-600'}`}
              >
                Home
              </button>
              <button
                onClick={() => setCurrentPage('about')}
                className={`font-semibold transition ${currentPage === 'about' ? 'text-indigo-600' : 'text-gray-700 hover:text-indigo-600'}`}
              >
                About
              </button>
              <button
                onClick={() => setCurrentPage('booking')}
                className={`font-semibold transition ${currentPage === 'booking' ? 'text-indigo-600' : 'text-gray-700 hover:text-indigo-600'}`}
              >
                Booking
              </button>
              <button
                onClick={() => setCurrentPage('contact')}
                className={`font-semibold transition ${currentPage === 'contact' ? 'text-indigo-600' : 'text-gray-700 hover:text-indigo-600'}`}
              >
                Contact
              </button>
              <button
                onClick={() => setShowScanner(true)}
                className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-full font-semibold hover:shadow-xl transition flex items-center space-x-2"
              >
                <QrCode className="w-5 h-5" />
                <span>Scan QR</span>
              </button>
            </div>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden text-gray-700"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden pb-6 space-y-4">
              <button
                onClick={() => { setCurrentPage('home'); setMobileMenuOpen(false); }}
                className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg font-semibold"
              >
                Home
              </button>
              <button
                onClick={() => { setCurrentPage('about'); setMobileMenuOpen(false); }}
                className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg font-semibold"
              >
                About
              </button>
              <button
                onClick={() => { setCurrentPage('booking'); setMobileMenuOpen(false); }}
                className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg font-semibold"
              >
                Booking
              </button>
              <button
                onClick={() => { setCurrentPage('contact'); setMobileMenuOpen(false); }}
                className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg font-semibold"
              >
                Contact
              </button>
              <button
                onClick={() => { setShowScanner(true); setMobileMenuOpen(false); }}
                className="block w-full px-4 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-semibold"
              >
                Scan QR Code
              </button>
            </div>
          )}
        </div>
      </nav>

      {/* Page Content */}
      {currentPage === 'home' && <HomePage />}
      {currentPage === 'about' && <AboutPage />}
      {currentPage === 'booking' && <BookingPage />}
      {currentPage === 'contact' && <ContactPage />}

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Car className="w-8 h-8 text-indigo-400" />
                <span className="text-2xl font-bold">PSB</span>
              </div>
              <p className="text-gray-400">
                India's smartest parking solution. Book, park, and go!
              </p>
            </div>
            <div>
              <h3 className="font-bold mb-4">Quick Links</h3>
              <div className="space-y-2">
                <button onClick={() => setCurrentPage('home')} className="block text-gray-400 hover:text-white transition">Home</button>
                <button onClick={() => setCurrentPage('about')} className="block text-gray-400 hover:text-white transition">About Us</button>
                <button onClick={() => setCurrentPage('booking')} className="block text-gray-400 hover:text-white transition">Book Now</button>
                <button onClick={() => setCurrentPage('contact')} className="block text-gray-400 hover:text-white transition">Contact</button>
              </div>
            </div>
            <div>
              <h3 className="font-bold mb-4">Services</h3>
              <div className="space-y-2 text-gray-400">
                <p>Mall Parking</p>
                <p>Cinema Parking</p>
                <p>Event Parking</p>
                <p>QR Technology</p>
              </div>
            </div>
            <div>
              <h3 className="font-bold mb-4">Contact</h3>
              <div className="space-y-2 text-gray-400">
                <p>📞 +91 8903500842</p>
                <p>📧 prabhashankarkps@gmail.com</p>
                <p>📍 coimbatore, India</p>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-gray-400">
            <p>© 2025 PSB - Parking Slot Booking. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default ParkingWebsite;