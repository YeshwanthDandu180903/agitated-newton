import 'dart:async';
import 'dart:convert';
import 'package:battery_plus/battery_plus.dart';
import 'package:flutter/foundation.dart';
import 'package:geolocator/geolocator.dart';
import 'package:http/http.dart' as http;
import '../models/models.dart';

class TrackingService extends ChangeNotifier {
  static const String baseUrl = 'http://localhost:4000/api';

  SalespersonSession _session = SalespersonSession(
    id: 'sp-1',
    salespersonId: 'sp-1',
    salespersonName: 'Ravi Kumar',
    trackingActive: false,
  );

  bool _consentGiven = false;
  String _persistentNotificationText =
      "Sales tracking active — location is being recorded. Tracking automatically ends at checkout or 8:00 PM, whichever comes first.";
  
  String _trackingState = "MOVING"; // MOVING, STATIONARY, LOW_BATTERY
  int _offlineQueueCount = 0;
  Timer? _timer;

  SalespersonSession get session => _session;
  bool get consentGiven => _consentGiven;
  String get persistentNotificationText => _persistentNotificationText;
  String get trackingState => _trackingState;
  int get offlineQueueCount => _offlineQueueCount;

  void giveConsent() {
    _consentGiven = true;
    updateRealDeviceStats();
    notifyListeners();
  }

  Future<void> updateRealDeviceStats() async {
    try {
      final batteryLevel = await Battery().batteryLevel;
      _session.batteryPercentage = batteryLevel;
    } catch (e) {
      debugPrint("Battery error: $e");
    }

    try {
      LocationPermission permission = await Geolocator.checkPermission();
      if (permission == LocationPermission.denied) {
        permission = await Geolocator.requestPermission();
      }

      Position? position;
      try {
        position = await Geolocator.getCurrentPosition(
          desiredAccuracy: LocationAccuracy.high,
          timeLimit: const Duration(seconds: 4),
        );
      } catch (e) {
        position = await Geolocator.getLastKnownPosition();
      }

      if (position != null) {
        await sendLocationPing(lat: position.latitude, lng: position.longitude);
      }
    } catch (e) {
      debugPrint("Geolocator error: $e");
    }

    notifyListeners();
  }

  Future<void> checkIn() async {
    final now = DateTime.now();
    _session.trackingActive = true;
    _session.checkInTime = "${now.hour}:${now.minute.toString().padLeft(2, '0')}";
    
    // Fetch live battery level directly from hardware
    try {
      final realBattery = await Battery().batteryLevel;
      debugPrint("🔋 LIVE BATTERY READ FROM DEVICE: $realBattery%");
      _session.batteryPercentage = realBattery;
    } catch (e) {
      debugPrint("Battery error on checkIn: $e");
    }

    await updateRealDeviceStats();
    notifyListeners();

    // Periodic live telemetry timer every 10s while active
    _timer?.cancel();
    _timer = Timer.periodic(const Duration(seconds: 10), (_) {
      if (_session.trackingActive) {
        updateRealDeviceStats();
      }
    });

    try {
      await http.post(
        Uri.parse('$baseUrl/sessions/check-in'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          'salespersonId': _session.salespersonId,
          'initialBattery': _session.batteryPercentage,
        }),
      );
    } catch (e) {
      debugPrint("HTTP CheckIn Sync Error: $e");
    }
  }



  Future<void> checkOut({String checkoutType = "MANUAL"}) async {
    _session.trackingActive = false;
    _timer?.cancel();
    await updateRealDeviceStats();
    notifyListeners();

    try {
      await http.post(
        Uri.parse('$baseUrl/sessions/check-out'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          'salespersonId': _session.salespersonId,
          'checkoutType': checkoutType,
          'finalBattery': _session.batteryPercentage,
        }),
      );
    } catch (e) {
      debugPrint("HTTP CheckOut Sync Error: $e");
    }
  }

  Future<void> sendLocationPing({required double lat, required double lng}) async {
    try {
      final currentBattery = _session.batteryPercentage;
      await http.post(
        Uri.parse('$baseUrl/tracking/location-batch'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          'salespersonId': _session.salespersonId,
          'batteryPercentage': currentBattery,
          'points': [
            {
              'latitude': lat,
              'longitude': lng,
              'accuracy': 5.0,
              'speed': 12.5,
              'batteryPercentage': currentBattery,
              'timestamp': DateTime.now().toIso8601String(),
              'isMocked': false,
            }
          ]
        }),
      );
    } catch (e) {
      debugPrint("Location Ping Error: $e");
    }
  }


  void addVisit(GarageVisitItem visit) {
    _session.todayVisitsCount += 1;
    notifyListeners();
  }

  void addLead(LeadItem lead) {
    _session.leadsCreatedCount += 1;
    notifyListeners();
  }

  void updateBattery(int level) {
    _session.batteryPercentage = level;
    if (level < 20) {
      _trackingState = "LOW_BATTERY";
    }
    notifyListeners();
  }
}


