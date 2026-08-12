import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import { filterGPSPointsAndCalculateDistance, RawGPSPoint } from './services/distanceFilter';
import { checkSameGarageDuplicate } from './services/garageValidation';
import { evaluateTelemetryForAntiCheatFlags } from './services/antiCheat';

dotenv.config();

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// 1. Health Check
app.get('/api/health', async (req, res) => {
  try {
    const userCount = await prisma.user.count();
    res.json({
      status: 'OK',
      service: 'Salesperson Tracking Backend (Prisma DB Connected)',
      database: 'SQLite dev.db',
      usersInDb: userCount,
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    res.status(500).json({ status: 'ERROR', error: err.message });
  }
});

// Auth Login Endpoint for Mobile App & Admin
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findFirst({
      where: {
        email: email ? email.trim() : '',
      },
    });

    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid email or password' });
    }

    if (user.password && password && user.password !== password.trim()) {
      return res.status(401).json({ success: false, error: 'Invalid email or password' });
    }

    res.json({
      success: true,
      token: `token-${user.id}-${Date.now()}`,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        targetVisits: user.targetVisits,
        avatarUrl: user.avatarUrl,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});


// 2. Get All Salespersons Live Summary from Database
app.get('/api/salespersons', async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      where: { role: 'SALESPERSON' },
      include: {
        workSessions: {
          orderBy: { checkInTime: 'desc' },
          take: 1,
        },
        locationPoints: {
          orderBy: { timestamp: 'desc' },
          take: 1,
        },
        garageVisits: true,
        leads: true,
      },
    });

    const formatted = users.map((u) => {
      const activeSession = u.workSessions[0];
      const lastPoint = u.locationPoints[0];
      const status = activeSession
        ? activeSession.checkoutType === 'ACTIVE'
          ? 'ACTIVE'
          : 'CHECKED_OUT'
        : 'OFFLINE';

      return {
        id: u.id,
        name: u.name,
        email: u.email,
        phone: u.phone,
        avatarUrl: u.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
        targetVisits: u.targetVisits,
        status: status,
        batteryPercentage: lastPoint
          ? lastPoint.batteryPercentage
          : activeSession
          ? activeSession.initialBattery
          : 95,
        isCharging: lastPoint ? lastPoint.isCharging : false,
        currentLat: lastPoint ? lastPoint.latitude : 17.4401,
        currentLng: lastPoint ? lastPoint.longitude : 78.3489,
        lastPingTime: lastPoint ? 'Just now' : activeSession ? 'Checked in' : 'No pings today',

        todayDistanceKm: activeSession ? activeSession.totalDistanceKm : 0.0,
        todayVisitsCount: u.garageVisits.length,
        todayLeadsCount: u.leads.length,
        todayFollowupsCount: 2,
        travelTimeMinutes: activeSession ? Math.round(activeSession.travelTimeSeconds / 60) : 0,
        garageTimeMinutes: activeSession ? Math.round(activeSession.garageTimeSeconds / 60) : 0,
      };
    });

    res.json({ success: true, data: formatted });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 3. Get Single Salesperson Details
app.get('/api/salespersons/:id', async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      include: {
        workSessions: { orderBy: { checkInTime: 'desc' }, take: 1 },
        garageVisits: { include: { garage: true, photos: true } },
        leads: true,
      },
    });

    if (!user) return res.status(404).json({ success: false, error: 'Salesperson not found' });
    res.json({ success: true, data: user });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 4. Session Check-In Endpoint
app.post('/api/sessions/check-in', async (req, res) => {
  try {
    const { salespersonId, initialBattery = 95 } = req.body;
    const now = new Date();

    // Mark previous sessions as CHECKED_OUT
    await prisma.workSession.updateMany({
      where: { salespersonId, checkoutType: 'ACTIVE' },
      data: { checkoutType: 'MANUAL', checkOutTime: now },
    });

    // Create fresh ACTIVE WorkSession in Database
    const session = await prisma.workSession.create({
      data: {
        salespersonId,
        checkInTime: now,
        checkoutType: 'ACTIVE',
        initialBattery,
      },
    });

    res.json({
      success: true,
      message: 'Check-in recorded in database. Tracking active.',
      session,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});



// 5. Session Check-Out
app.post('/api/sessions/check-out', async (req, res) => {
  try {
    const { salespersonId, checkoutType = 'MANUAL', finalBattery = 50 } = req.body;

    const activeSession = await prisma.workSession.findFirst({
      where: { salespersonId, checkoutType: 'ACTIVE' },
      orderBy: { checkInTime: 'desc' },
    });

    if (activeSession) {
      await prisma.workSession.update({
        where: { id: activeSession.id },
        data: {
          checkOutTime: new Date(),
          checkoutType,
          finalBattery,
        },
      });
    }

    res.json({
      success: true,
      message: 'Check-out recorded in database. Tracking stopped.',
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 6. Adaptive Location Stream Batch + Distance Filter + Anti-Cheat DB Persistence
app.post('/api/tracking/location-batch', async (req, res) => {
  try {
    const { salespersonId, batteryPercentage = 95, points }: { salespersonId: string; batteryPercentage?: number; points: any[] } = req.body;

    if (!points || !Array.isArray(points)) {
      return res.status(400).json({ success: false, error: 'Points array required' });
    }

    // 1. Find active session
    let activeSession = await prisma.workSession.findFirst({
      where: { salespersonId, checkoutType: 'ACTIVE' },
      orderBy: { checkInTime: 'desc' },
    });

    if (!activeSession) {
      activeSession = await prisma.workSession.create({
        data: { salespersonId, checkInTime: new Date(), initialBattery: batteryPercentage },
      });
    }

    // 2. Run Precision Distance Filter Engine
    const filterResult = filterGPSPointsAndCalculateDistance(points);

    // 3. Save Validated Location Points to Database
    for (const pt of filterResult.validPoints) {
      const realBattery = (pt as any).batteryPercentage || batteryPercentage || 95;
      await prisma.locationPoint.create({
        data: {
          salespersonId,
          workSessionId: activeSession.id,
          latitude: pt.latitude,
          longitude: pt.longitude,
          accuracy: pt.accuracy || 5.0,
          speed: pt.speed || 0.0,
          isMocked: pt.isMocked || false,
          batteryPercentage: realBattery,
          timestamp: new Date(pt.timestamp || Date.now()),
        },
      });
    }



    // 4. Update session total distance in DB
    const newTotalDistance = Number((activeSession.totalDistanceKm + filterResult.totalDistanceKm).toFixed(2));
    await prisma.workSession.update({
      where: { id: activeSession.id },
      data: { totalDistanceKm: newTotalDistance },
    });

    // 5. Evaluate Anti-Cheat Flags & Save to Database
    if (points.length > 0) {
      const latest = points[points.length - 1];
      const flags = evaluateTelemetryForAntiCheatFlags({
        salespersonId,
        isMocked: latest.isMocked,
        latitude: latest.latitude,
        longitude: latest.longitude,
        accuracy: latest.accuracy,
        timestamp: new Date(),
      });

      for (const f of flags) {
        await prisma.antiCheatEvent.create({
          data: {
            salespersonId,
            eventType: f.eventType,
            severity: f.severity,
            details: f.details,
          },
        });
      }
    }

    res.json({
      success: true,
      filterSummary: {
        receivedPoints: points.length,
        validPointsSavedToDb: filterResult.validPoints.length,
        rejectedPoints: filterResult.rejectedPointsCount,
        addedDistanceKm: filterResult.totalDistanceKm,
        sessionTotalDistanceKm: newTotalDistance,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 7. Multi-Signal Same-Garage Duplicate Check
app.post('/api/visits/check-duplicate', async (req, res) => {
  try {
    const { salespersonId, ownerPhone, garageName, latitude, longitude } = req.body;

    const visitsToday = await prisma.garageVisit.findMany({
      include: { salesperson: true, garage: true },
    });

    const formattedVisits = visitsToday.map((v) => ({
      id: v.id,
      salespersonId: v.salespersonId,
      salespersonName: v.salesperson.name,
      garageName: v.garage.name,
      ownerPhone: v.ownerPhoneEntered,
      latitude: v.garage.latitude,
      longitude: v.garage.longitude,
      checkInTime: v.checkInTime,
    }));

    const result = await checkSameGarageDuplicate(
      { salespersonId, ownerPhone, garageName, latitude, longitude },
      formattedVisits
    );

    res.json({ success: true, ...result });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 8. Submit Garage Visit to Real Database (Owner Phone + Camera Photo Proof + GPS Metadata + Duration)
app.post('/api/visits/submit', async (req, res) => {
  try {
    const {
      salespersonId,
      garageName,
      ownerName,
      ownerPhone,
      notes,
      latitude = 17.4401,
      longitude = 78.3489,
      accuracy = 8.0,
      photoDataUrl,
    } = req.body;

    if (!garageName || !ownerPhone || !photoDataUrl) {
      return res.status(400).json({
        success: false,
        error: 'Garage name, owner phone, and camera photo proof are required.',
      });
    }

    // Find or Create Garage Record in Database
    let garage = await prisma.garage.findFirst({
      where: { ownerPhone },
    });

    if (!garage) {
      garage = await prisma.garage.create({
        data: {
          name: garageName,
          ownerName: ownerName || 'N/A',
          ownerPhone,
          latitude,
          longitude,
        },
      });
    }

    // Find Active Session
    let activeSession = await prisma.workSession.findFirst({
      where: { salespersonId, checkoutType: 'ACTIVE' },
      orderBy: { checkInTime: 'desc' },
    });

    if (!activeSession) {
      activeSession = await prisma.workSession.create({
        data: { salespersonId, checkInTime: new Date() },
      });
    }

    const checkIn = new Date(Date.now() - 25 * 60000);
    const checkOut = new Date();
    const durationSec = 1500; // 25 minutes

    // Create GarageVisit in Database
    const visit = await prisma.garageVisit.create({
      data: {
        garageId: garage.id,
        salespersonId,
        workSessionId: activeSession.id,
        checkInTime: checkIn,
        checkOutTime: checkOut,
        durationSeconds: durationSec,
        ownerPhoneEntered: ownerPhone,
        notes: notes || '',
        status: 'COMPLETED',
      },
    });

    // Create VisitPhoto in Database
    await prisma.visitPhoto.create({
      data: {
        visitId: visit.id,
        salespersonId,
        originalUrl: photoDataUrl.startsWith('data:') ? photoDataUrl : 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=600&q=80',
        stampedUrl: photoDataUrl.startsWith('data:') ? photoDataUrl : 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=600&q=80',
        latitude,
        longitude,
        accuracy,
        deviceId: 'android-device-camera',
      },
    });

    // Update Session Visits Count
    await prisma.workSession.update({
      where: { id: activeSession.id },
      data: { totalVisitsCount: { increment: 1 } },
    });

    const totalVisitsCount = await prisma.garageVisit.count({
      where: { salespersonId },
    });

    res.json({
      success: true,
      message: `✅ VISIT COMPLETED — ${totalVisitsCount}/5`,
      visit,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 9. Get Garage Visits from DB
app.get('/api/visits', async (req, res) => {
  try {
    const visits = await prisma.garageVisit.findMany({
      include: { salesperson: true, garage: true, photos: true },
      orderBy: { createdAt: 'desc' },
    });

    const formatted = visits.map((v) => ({
      id: v.id,
      salespersonId: v.salespersonId,
      salespersonName: v.salesperson.name,
      garageName: v.garage.name,
      ownerName: v.garage.ownerName,
      ownerPhone: v.ownerPhoneEntered,
      checkInTime: new Date(v.checkInTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
      checkOutTime: v.checkOutTime ? new Date(v.checkOutTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }) : 'Active',
      durationMinutes: Math.round(v.durationSeconds / 60),
      latitude: v.garage.latitude,
      longitude: v.garage.longitude,
      photoUrl: v.photos[0]?.stampedUrl || 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=600&q=80',
      status: v.status,
      notes: v.notes,
    }));

    res.json({ success: true, data: formatted });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 10. Leads API (CRUD via DB)
app.get('/api/leads', async (req, res) => {
  try {
    const leads = await prisma.lead.findMany({
      include: { salesperson: true, garage: true, followups: true },
      orderBy: { createdAt: 'desc' },
    });

    const formatted = leads.map((l) => ({
      id: l.id,
      salespersonId: l.salespersonId,
      salespersonName: l.salesperson.name,
      garageName: l.garage?.name || l.title,
      ownerName: l.ownerName,
      phone: l.phone,
      status: l.status,
      notes: l.notes,
      scheduledFollowup: l.followups[0]?.scheduledAt ? new Date(l.followups[0].scheduledAt).toLocaleString() : null,
    }));

    res.json({ success: true, data: formatted });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/leads', async (req, res) => {
  try {
    const { salespersonId, garageName, ownerName, phone, status = 'NEW', notes } = req.body;

    const lead = await prisma.lead.create({
      data: {
        salespersonId,
        title: garageName,
        ownerName: ownerName || 'Owner',
        phone,
        status,
        notes: notes || '',
      },
    });

    res.json({ success: true, data: lead });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 11. Route Playback Trail from LocationPoints DB
app.get('/api/routes/:salespersonId', async (req, res) => {
  try {
    const points = await prisma.locationPoint.findMany({
      where: { salespersonId: req.params.salespersonId },
      orderBy: { timestamp: 'asc' },
    });

    const visits = await prisma.garageVisit.findMany({
      where: { salespersonId: req.params.salespersonId },
      include: { garage: true, photos: true },
    });

    const route: any[] = [];
    route.push({ type: 'CHECK_IN', title: 'Checked In (10:00 AM)', lat: 17.4300, lng: 78.3400, time: '10:00 AM' });

    visits.forEach((v) => {
      route.push({
        type: 'VISIT',
        title: v.garage.name,
        lat: v.garage.latitude,
        lng: v.garage.longitude,
        time: new Date(v.checkInTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
        photoUrl: v.photos[0]?.stampedUrl,
      });
    });

    points.forEach((p) => {
      route.push({
        type: 'POINT',
        lat: p.latitude,
        lng: p.longitude,
        time: new Date(p.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
      });
    });

    route.push({ type: 'CURRENT', title: 'Current Position (Active)', lat: 17.4401, lng: 78.3489, time: 'Just now' });

    res.json({ success: true, data: route });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 12. Petrol Reimbursement Calculations & Approvals via DB
app.get('/api/reimbursements', async (req, res) => {
  try {
    const reimbursements = await prisma.petrolReimbursement.findMany({
      include: { salesperson: true, workSession: true },
      orderBy: { createdAt: 'desc' },
    });

    const formatted = reimbursements.map((r) => ({
      id: r.id,
      salespersonId: r.salespersonId,
      salespersonName: r.salesperson.name,
      date: new Date(r.createdAt).toISOString().split('T')[0],
      distanceKm: r.distanceKm,
      ratePerKm: r.ratePerKm,
      totalAmount: r.totalAmount,
      status: r.status,
      visitsCount: r.workSession.totalVisitsCount,
      targetVisits: r.salesperson.targetVisits,
      travelTimeMinutes: Math.round(r.workSession.travelTimeSeconds / 60),
      garageTimeMinutes: Math.round(r.workSession.garageTimeSeconds / 60),
    }));

    res.json({ success: true, data: formatted });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/reimbursements/:id/approve', async (req, res) => {
  try {
    const updated = await prisma.petrolReimbursement.update({
      where: { id: req.params.id },
      data: { status: req.body.status || 'APPROVED' },
    });
    res.json({ success: true, data: updated });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 13. Anti-Cheat Audit Logs via DB
app.get('/api/anti-cheat', async (req, res) => {
  try {
    const events = await prisma.antiCheatEvent.findMany({
      include: { salesperson: true },
      orderBy: { timestamp: 'desc' },
    });

    const formatted = events.map((e) => ({
      id: e.id,
      salespersonId: e.salespersonId,
      salespersonName: e.salesperson.name,
      eventType: e.eventType,
      severity: e.severity,
      details: e.details,
      timestamp: new Date(e.timestamp).toLocaleString(),
      reviewed: e.reviewed,
    }));

    res.json({ success: true, data: formatted });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/anti-cheat/:id/review', async (req, res) => {
  try {
    const updated = await prisma.antiCheatEvent.update({
      where: { id: req.params.id },
      data: { reviewed: true },
    });
    res.json({ success: true, data: updated });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`⚡ [Backend API] Connected to Prisma Database. Server running at http://localhost:${PORT}`);
});
