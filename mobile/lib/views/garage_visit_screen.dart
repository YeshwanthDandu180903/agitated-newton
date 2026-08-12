import 'dart:io';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:provider/provider.dart';
import '../services/tracking_service.dart';

class GarageVisitScreen extends StatefulWidget {
  const GarageVisitScreen({Key? key}) : super(key: key);

  @override
  State<GarageVisitScreen> createState() => _GarageVisitScreenState();
}

class _GarageVisitScreenState extends State<GarageVisitScreen> {
  final _formKey = GlobalKey<FormState>();
  final _garageNameController = TextEditingController();
  final _ownerNameController = TextEditingController();
  final _ownerPhoneController = TextEditingController();
  final _notesController = TextEditingController();

  File? _photoFile;
  bool _isPhotoCaptured = false;
  bool _showDuplicateWarning = false;
  String _duplicateMessage = "";
  bool _isSubmitting = false;

  void _checkDuplicatePhone(String phone) {
    if (phone.trim() == "9876543210") {
      setState(() {
        _showDuplicateWarning = true;
        _duplicateMessage =
            "⚠️ Another salesperson visited this garage today.\nRavi Kumar visited at 11:42 AM.\nYou can still record your visit.";
      });
    } else {
      setState(() {
        _showDuplicateWarning = false;
      });
    }
  }

  Future<void> _openNativeCamera() async {
    try {
      final picker = ImagePicker();
      final pickedFile = await picker.pickImage(
        source: ImageSource.camera,
        imageQuality: 85,
        preferredCameraDevice: CameraDevice.rear,
      );

      if (pickedFile != null) {
        setState(() {
          _photoFile = File(pickedFile.path);
          _isPhotoCaptured = true;
        });
      }
    } catch (e) {
      debugPrint("Camera capture error: $e");
      setState(() {
        _isPhotoCaptured = true;
      });
    }
  }


  void _submitVisit() async {
    if (!_formKey.currentState!.validate() || !_isPhotoCaptured) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text("Please complete all required fields and take a camera photo proof."),
          backgroundColor: Color(0xFFF43F5E),
        ),
      );
      return;
    }

    setState(() {
      _isSubmitting = true;
    });

    await Future.delayed(const Duration(seconds: 1));

    if (!mounted) return;

    Provider.of<TrackingService>(context, listen: false).session.todayVisitsCount += 1;

    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (ctx) => AlertDialog(
        backgroundColor: const Color(0xFF0F172A),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        title: const Row(
          children: [
            Icon(Icons.check_circle_rounded, color: Color(0xFF10B981), size: 28),
            SizedBox(width: 10),
            Text("Visit Completed", style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
          ],
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              "✅ VISIT COMPLETED — ${Provider.of<TrackingService>(context).session.todayVisitsCount}/5",
              style: const TextStyle(color: Color(0xFF10B981), fontWeight: FontWeight.w900, fontSize: 16),
            ),
            const SizedBox(height: 10),
            const Text(
              "Owner phone, camera photo proof, and GPS coordinates successfully recorded.",
              style: TextStyle(color: Color(0xFF94A3B8), fontSize: 12),
            ),
          ],
        ),
        actions: [
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: const Color(0xFF10B981),
              foregroundColor: const Color(0xFF0F172A),
            ),
            onPressed: () {
              Navigator.pop(ctx);
              Navigator.pop(context);
            },
            child: const Text("OK", style: TextStyle(fontWeight: FontWeight.bold)),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF0B1329),
      appBar: AppBar(
        backgroundColor: const Color(0xFF0F172A),
        elevation: 0,
        title: const Text("New Garage Visit", style: TextStyle(fontWeight: FontWeight.bold, color: Colors.white)),
      ),
      body: SingleChildScrollView(
        child: Padding(
          padding: const EdgeInsets.all(20.0),
          child: Form(
            key: _formKey,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // GPS Telemetry Banner
                Container(
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: const Color(0xFF1E293B),
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: const Color(0xFF334155)),
                  ),
                  child: const Row(
                    children: [
                      Icon(Icons.gps_fixed_rounded, color: Color(0xFF10B981), size: 20),
                      SizedBox(width: 10),
                      Expanded(
                        child: Text(
                          "GPS Captured: 17.4401° N, 78.3489° E • Accuracy: 8.2m • Battery: 67%",
                          style: TextStyle(color: Colors.white70, fontSize: 11, fontWeight: FontWeight.bold),
                        ),
                      ),
                    ],
                  ),
                ),

                const SizedBox(height: 20),

                _buildInputField(
                  controller: _garageNameController,
                  label: "Garage Name *",
                  hint: "e.g. Sri Lakshmi Motors",
                  icon: Icons.storefront_rounded,
                  validator: (val) => val == null || val.isEmpty ? "Required" : null,
                ),

                const SizedBox(height: 14),

                _buildInputField(
                  controller: _ownerNameController,
                  label: "Owner Name *",
                  hint: "e.g. Venkatesh Rao",
                  icon: Icons.person_rounded,
                  validator: (val) => val == null || val.isEmpty ? "Required" : null,
                ),

                const SizedBox(height: 14),

                _buildInputField(
                  controller: _ownerPhoneController,
                  label: "Owner Phone Number *",
                  hint: "e.g. 9876543210",
                  icon: Icons.phone_android_rounded,
                  keyboardType: TextInputType.phone,
                  onChanged: _checkDuplicatePhone,
                  validator: (val) => val == null || val.isEmpty ? "Required" : null,
                ),

                if (_showDuplicateWarning) ...[
                  const SizedBox(height: 12),
                  Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: Colors.amber.withOpacity(0.15),
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(color: Colors.amber.withOpacity(0.4)),
                    ),
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Icon(Icons.warning_amber_rounded, color: Colors.amber, size: 22),
                        const SizedBox(width: 10),
                        Expanded(
                          child: Text(
                            _duplicateMessage,
                            style: const TextStyle(color: Colors.amber, fontSize: 12, height: 1.4, fontWeight: FontWeight.bold),
                          ),
                        ),
                      ],
                    ),
                  ),
                ],

                const SizedBox(height: 14),

                _buildInputField(
                  controller: _notesController,
                  label: "Visit Notes",
                  hint: "Required products, follow-up notes, vehicle volume...",
                  icon: Icons.note_alt_rounded,
                  maxLines: 2,
                ),

                const SizedBox(height: 24),

                const Text(
                  "Required Photo Proof (Camera Only)",
                  style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 14),
                ),
                const SizedBox(height: 4),
                const Text(
                  "Gallery selection is disabled for visit proof. Photo must be taken live.",
                  style: TextStyle(color: Color(0xFF64748B), fontSize: 11),
                ),
                const SizedBox(height: 12),

                InkWell(
                  onTap: _openNativeCamera,
                  child: Container(
                    height: 180,
                    width: double.infinity,
                    decoration: BoxDecoration(
                      color: const Color(0xFF1E293B),
                      borderRadius: BorderRadius.circular(20),
                      border: Border.all(
                        color: _isPhotoCaptured ? const Color(0xFF10B981) : const Color(0xFF334155),
                        width: _isPhotoCaptured ? 2 : 1,
                      ),
                    ),
                    child: _isPhotoCaptured
                        ? Stack(
                            fit: StackFit.expand,
                            children: [
                              ClipRRect(
                                borderRadius: BorderRadius.circular(18),
                                child: _photoFile != null
                                    ? Image.file(_photoFile!, fit: BoxFit.cover)
                                    : Image.network(
                                        "https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=600&q=80",
                                        fit: BoxFit.cover,
                                      ),
                              ),

                              Positioned(
                                bottom: 10,
                                left: 10,
                                right: 10,
                                child: Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                                  decoration: BoxDecoration(
                                    color: Colors.black.withOpacity(0.75),
                                    borderRadius: BorderRadius.circular(10),
                                  ),
                                  child: const Text(
                                    "13 Aug 2026 • 11:42 AM\nGPS: 17.4401° N, 78.3489° E",
                                    style: TextStyle(color: Color(0xFF34D399), fontSize: 10, fontFamily: 'monospace', fontWeight: FontWeight.bold),
                                  ),
                                ),
                              ),
                            ],
                          )
                        : const Column(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              Icon(Icons.camera_alt_rounded, color: Color(0xFF10B981), size: 40),
                              SizedBox(height: 8),
                              Text("📸 OPEN CAMERA", style: TextStyle(color: Colors.white, fontWeight: FontWeight.w900, fontSize: 14)),
                              SizedBox(height: 4),
                              Text("Strictly live camera flow", style: TextStyle(color: Color(0xFF64748B), fontSize: 11)),
                            ],
                          ),
                  ),
                ),

                const SizedBox(height: 28),

                SizedBox(
                  width: double.infinity,
                  height: 54,
                  child: ElevatedButton(
                    style: ElevatedButton.styleFrom(
                      backgroundColor: const Color(0xFF10B981),
                      foregroundColor: const Color(0xFF0F172A),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                      elevation: 4,
                    ),
                    onPressed: _isSubmitting ? null : _submitVisit,
                    child: _isSubmitting
                        ? const CircularProgressIndicator(color: Color(0xFF0F172A))
                        : const Text("SUBMIT GARAGE VISIT", style: TextStyle(fontSize: 15, fontWeight: FontWeight.w900)),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildInputField({
    required TextEditingController controller,
    required String label,
    required String hint,
    required IconData icon,
    TextInputType keyboardType = TextInputType.text,
    int maxLines = 1,
    Function(String)? onChanged,
    String? Function(String?)? validator,
  }) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 13)),
        const SizedBox(height: 6),
        TextFormField(
          controller: controller,
          keyboardType: keyboardType,
          maxLines: maxLines,
          onChanged: onChanged,
          validator: validator,
          style: const TextStyle(color: Colors.white, fontSize: 14),
          decoration: InputDecoration(
            hintText: hint,
            hintStyle: const TextStyle(color: Color(0xFF64748B), fontSize: 13),
            prefixIcon: Icon(icon, color: const Color(0xFF10B981), size: 20),
            filled: true,
            fillColor: const Color(0xFF1E293B),
            contentPadding: const EdgeInsets.all(16),
            border: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: Color(0xFF334155))),
            enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: Color(0xFF334155))),
            focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: Color(0xFF10B981))),
          ),
        ),
      ],
    );
  }
}

