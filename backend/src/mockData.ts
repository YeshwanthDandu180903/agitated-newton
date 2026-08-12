export interface SalespersonMock {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatarUrl: string;
  targetVisits: number;
  status: 'ACTIVE' | 'STATIONARY' | 'OFFLINE' | 'CHECKED_OUT';
  batteryPercentage: number;
  isCharging: boolean;
  currentLat: number;
  currentLng: number;
  lastPingTime: string;
  todayDistanceKm: number;
  todayVisitsCount: number;
  todayLeadsCount: number;
  todayFollowupsCount: number;
  travelTimeMinutes: number;
  garageTimeMinutes: number;
}

export const MOCK_SALESPERSONS: SalespersonMock[] = [
  {
    id: "sp-1",
    name: "Ravi Kumar",
    email: "ravi.kumar@sales.com",
    phone: "9876543210",
    avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80",
    targetVisits: 5,
    status: "ACTIVE",
    batteryPercentage: 67,
    isCharging: false,
    currentLat: 17.4401,
    currentLng: 78.3489,
    lastPingTime: "Just now",
    todayDistanceKm: 42.7,
    todayVisitsCount: 3,
    todayLeadsCount: 4,
    todayFollowupsCount: 2,
    travelTimeMinutes: 145,
    garageTimeMinutes: 180,
  },
  {
    id: "sp-2",
    name: "Kiran Sharma",
    email: "kiran.sharma@sales.com",
    phone: "9876543211",
    avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80",
    targetVisits: 5,
    status: "ACTIVE",
    batteryPercentage: 82,
    isCharging: true,
    currentLat: 17.4211,
    currentLng: 78.4321,
    lastPingTime: "2 min ago",
    todayDistanceKm: 61.4,
    todayVisitsCount: 5,
    todayLeadsCount: 5,
    todayFollowupsCount: 3,
    travelTimeMinutes: 190,
    garageTimeMinutes: 240,
  },
  {
    id: "sp-3",
    name: "Ajay Verma",
    email: "ajay.verma@sales.com",
    phone: "9876543212",
    avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=250&q=80",
    targetVisits: 5,
    status: "STATIONARY",
    batteryPercentage: 45,
    isCharging: false,
    currentLat: 17.3850,
    currentLng: 78.4867,
    lastPingTime: "5 min ago",
    todayDistanceKm: 37.2,
    todayVisitsCount: 3,
    todayLeadsCount: 2,
    todayFollowupsCount: 1,
    travelTimeMinutes: 120,
    garageTimeMinutes: 150,
  },
  {
    id: "sp-4",
    name: "Suresh Patel",
    email: "suresh.patel@sales.com",
    phone: "9876543213",
    avatarUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=250&q=80",
    targetVisits: 5,
    status: "CHECKED_OUT",
    batteryPercentage: 91,
    isCharging: false,
    currentLat: 17.4500,
    currentLng: 78.3800,
    lastPingTime: "Checked out at 07:45 PM",
    todayDistanceKm: 94.1,
    todayVisitsCount: 8,
    todayLeadsCount: 7,
    todayFollowupsCount: 5,
    travelTimeMinutes: 260,
    garageTimeMinutes: 320,
  }
];

export const MOCK_GARAGE_VISITS = [
  {
    id: "visit-101",
    salespersonId: "sp-1",
    salespersonName: "Ravi Kumar",
    garageName: "Sri Lakshmi Motors",
    ownerName: "Venkatesh Rao",
    ownerPhone: "9876543210",
    checkInTime: "10:15 AM",
    checkOutTime: "10:42 AM",
    durationMinutes: 27,
    latitude: 17.4350,
    longitude: 78.3450,
    photoUrl: "https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=600&q=80",
    stampedPhotoUrl: "https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=600&q=80",
    status: "COMPLETED",
    notes: "Interested in bulk lube discount. Scheduled follow-up on Friday."
  },
  {
    id: "visit-102",
    salespersonId: "sp-1",
    salespersonName: "Ravi Kumar",
    garageName: "Balaji Auto Tech",
    ownerName: "Subramanyam",
    ownerPhone: "9123456789",
    checkInTime: "11:30 AM",
    checkOutTime: "12:05 PM",
    durationMinutes: 35,
    latitude: 17.4390,
    longitude: 78.3470,
    photoUrl: "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=600&q=80",
    stampedPhotoUrl: "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=600&q=80",
    status: "COMPLETED",
    notes: "Requested product demo for synthetic oil range."
  },
  {
    id: "visit-103",
    salespersonId: "sp-1",
    salespersonName: "Ravi Kumar",
    garageName: "Speedy Repairs Gachibowli",
    ownerName: "Mahesh Babu",
    ownerPhone: "9988776655",
    checkInTime: "01:45 PM",
    checkOutTime: "02:15 PM",
    durationMinutes: 30,
    latitude: 17.4420,
    longitude: 78.3510,
    photoUrl: "https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?auto=format&fit=crop&w=600&q=80",
    stampedPhotoUrl: "https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?auto=format&fit=crop&w=600&q=80",
    status: "COMPLETED",
    notes: "New garage opening next week. Great potential for annual contract."
  }
];

export const MOCK_LEADS = [
  {
    id: "lead-1",
    salespersonId: "sp-1",
    salespersonName: "Ravi Kumar",
    garageName: "Sri Lakshmi Motors",
    ownerName: "Venkatesh Rao",
    phone: "9876543210",
    status: "INTERESTED",
    notes: "High monthly turnover (~120 vehicles/month).",
    scheduledFollowup: "2026-08-16 11:00 AM"
  },
  {
    id: "lead-2",
    salespersonId: "sp-1",
    salespersonName: "Ravi Kumar",
    garageName: "Balaji Auto Tech",
    ownerName: "Subramanyam",
    phone: "9123456789",
    status: "DEMO",
    notes: "Demo requested for synthetic oils.",
    scheduledFollowup: "2026-08-14 03:00 PM"
  },
  {
    id: "lead-3",
    salespersonId: "sp-2",
    salespersonName: "Kiran Sharma",
    garageName: "Royal Enfield Care Hitech",
    ownerName: "Anand Reddy",
    phone: "9849012345",
    status: "WON",
    notes: "Closed annual lubricant supply contract (₹1.2L value).",
    scheduledFollowup: null
  }
];

export const MOCK_ANTI_CHEAT_EVENTS = [
  {
    id: "ac-1",
    salespersonId: "sp-3",
    salespersonName: "Ajay Verma",
    eventType: "TRACKING_GAP",
    severity: "MEDIUM",
    details: "⚠️ No location telemetry received for 18 minutes between 02:14 PM and 02:32 PM.",
    timestamp: "13 Aug 2026 • 02:32 PM",
    reviewed: false
  },
  {
    id: "ac-2",
    salespersonId: "sp-1",
    salespersonName: "Ravi Kumar",
    eventType: "DUPLICATE_VISIT",
    severity: "LOW",
    details: "⚠️ Visit recorded at Sri Lakshmi Motors which was previously visited by Kiran Sharma on 11 Aug.",
    timestamp: "13 Aug 2026 • 10:15 AM",
    reviewed: true
  }
];

export const MOCK_ROUTES = {
  "sp-1": [
    { type: "CHECK_IN", title: "Checked In (10:00 AM)", lat: 17.4300, lng: 78.3400, time: "10:00 AM" },
    { type: "POINT", lat: 17.4320, lng: 78.3420, time: "10:07 AM" },
    { type: "VISIT", title: "Sri Lakshmi Motors", lat: 17.4350, lng: 78.3450, time: "10:15 AM", photoUrl: "https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=600&q=80" },
    { type: "POINT", lat: 17.4370, lng: 78.3460, time: "11:15 AM" },
    { type: "VISIT", title: "Balaji Auto Tech", lat: 17.4390, lng: 78.3470, time: "11:30 AM", photoUrl: "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=600&q=80" },
    { type: "POINT", lat: 17.4400, lng: 78.3490, time: "01:20 PM" },
    { type: "VISIT", title: "Speedy Repairs Gachibowli", lat: 17.4420, lng: 78.3510, time: "01:45 PM", photoUrl: "https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?auto=format&fit=crop&w=600&q=80" },
    { type: "CURRENT", title: "Current Location (Active)", lat: 17.4401, lng: 78.3489, time: "Just now" }
  ]
};
