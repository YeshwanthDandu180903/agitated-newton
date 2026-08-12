class SalespersonSession {
  String id;
  String salespersonId;
  String salespersonName;
  bool trackingActive;

  int todayVisitsCount;
  int targetVisits;
  double todayDistanceKm;
  int workingTimeMinutes;
  int leadsCreatedCount;
  int followupsCount;
  int batteryPercentage;
  String checkInTime;

  SalespersonSession({
    required this.id,
    required this.salespersonId,
    required this.salespersonName,
    this.trackingActive = false,
    this.todayVisitsCount = 0,
    this.targetVisits = 5,
    this.todayDistanceKm = 0.0,
    this.workingTimeMinutes = 0,
    this.leadsCreatedCount = 0,
    this.followupsCount = 0,
    this.batteryPercentage = 80,

    this.checkInTime = "Not Checked In",
  });

}

class GarageVisitItem {
  final String id;
  final String garageName;
  final String ownerName;
  final String ownerPhone;
  final String checkInTime;
  final String checkOutTime;
  final int durationMinutes;
  final double latitude;
  final double longitude;
  final String photoDataUrl;
  final String notes;

  GarageVisitItem({
    required this.id,
    required this.garageName,
    required this.ownerName,
    required this.ownerPhone,
    required this.checkInTime,
    required this.checkOutTime,
    required this.durationMinutes,
    required this.latitude,
    required this.longitude,
    required this.photoDataUrl,
    required this.notes,
  });
}

class LeadItem {
  final String id;
  final String garageName;
  final String ownerName;
  final String phone;
  final String status;
  final String notes;

  LeadItem({
    required this.id,
    required this.garageName,
    required this.ownerName,
    required this.phone,
    required this.status,
    required this.notes,
  });
}
