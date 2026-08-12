import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../services/tracking_service.dart';
import '../models/models.dart';

class LeadsScreen extends StatefulWidget {
  const LeadsScreen({Key? key}) : super(key: key);

  @override
  State<LeadsScreen> createState() => _LeadsScreenState();
}

class _LeadsScreenState extends State<LeadsScreen> {
  final List<LeadItem> _leads = [
    LeadItem(
      id: "lead-1",
      garageName: "Sri Lakshmi Motors",
      ownerName: "Venkatesh Rao",
      phone: "9876543210",
      status: "INTERESTED",
      notes: "Bulk lubricant order expected next week.",
    ),
    LeadItem(
      id: "lead-2",
      garageName: "Balaji Auto Tech",
      ownerName: "Subramanyam",
      phone: "9123456789",
      status: "DEMO",
      notes: "Demo requested for synthetic oils.",
    ),
  ];

  void _addNewLeadDialog() {
    final garageController = TextEditingController();
    final ownerController = TextEditingController();
    final phoneController = TextEditingController();
    final notesController = TextEditingController();

    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: const Color(0xFF0F172A),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        title: const Text("Create New Lead", style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
        content: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              TextField(
                controller: garageController,
                style: const TextStyle(color: Colors.white),
                decoration: const InputDecoration(labelText: "Garage Name", labelStyle: TextStyle(color: Colors.white70)),
              ),
              TextField(
                controller: ownerController,
                style: const TextStyle(color: Colors.white),
                decoration: const InputDecoration(labelText: "Owner Name", labelStyle: TextStyle(color: Colors.white70)),
              ),
              TextField(
                controller: phoneController,
                style: const TextStyle(color: Colors.white),
                decoration: const InputDecoration(labelText: "Phone Number", labelStyle: TextStyle(color: Colors.white70)),
              ),
              TextField(
                controller: notesController,
                style: const TextStyle(color: Colors.white),
                decoration: const InputDecoration(labelText: "Notes", labelStyle: TextStyle(color: Colors.white70)),
              ),
            ],
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text("Cancel", style: TextStyle(color: Color(0xFF64748B))),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(backgroundColor: const Color(0xFF10B981), foregroundColor: const Color(0xFF0F172A)),
            onPressed: () {
              if (garageController.text.isNotEmpty) {
                final newLead = LeadItem(
                  id: "lead-${DateTime.now().millisecondsSinceEpoch}",
                  garageName: garageController.text,
                  ownerName: ownerController.text,
                  phone: phoneController.text,
                  status: "NEW",
                  notes: notesController.text,
                );
                setState(() {
                  _leads.insert(0, newLead);
                });
                Provider.of<TrackingService>(context, listen: false).addLead(newLead);
                Navigator.pop(ctx);
              }
            },
            child: const Text("SAVE LEAD", style: TextStyle(fontWeight: FontWeight.bold)),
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
        title: const Text("Leads & Pipeline", style: TextStyle(fontWeight: FontWeight.bold, color: Colors.white)),
        actions: [
          IconButton(
            icon: const Icon(Icons.add_rounded, color: Color(0xFF10B981)),
            onPressed: _addNewLeadDialog,
          ),
        ],
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: ListView.builder(
          itemCount: _leads.length,
          itemBuilder: (ctx, i) {
            final lead = _leads[i];
            return Container(
              margin: const EdgeInsets.only(bottom: 12),
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: const Color(0xFF1E293B),
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: const Color(0xFF334155)),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(lead.garageName, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 16)),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                        decoration: BoxDecoration(
                          color: Colors.purple.withOpacity(0.2),
                          borderRadius: BorderRadius.circular(8),
                          border: Border.all(color: Colors.purpleAccent.withOpacity(0.4)),
                        ),
                        child: Text(lead.status, style: const TextStyle(color: Colors.purpleAccent, fontSize: 10, fontWeight: FontWeight.bold)),
                      ),
                    ],
                  ),
                  const SizedBox(height: 6),
                  Text("👤 ${lead.ownerName} • 📞 ${lead.phone}", style: const TextStyle(color: Color(0xFF94A3B8), fontSize: 12)),
                  const SizedBox(height: 8),
                  Text(lead.notes, style: const TextStyle(color: Colors.white70, fontSize: 12, fontStyle: FontStyle.italic)),
                ],
              ),
            );
          },
        ),
      ),
      floatingActionButton: FloatingActionButton.extended(
        backgroundColor: const Color(0xFF10B981),
        foregroundColor: const Color(0xFF0F172A),
        onPressed: _addNewLeadDialog,
        icon: const Icon(Icons.person_add_rounded),
        label: const Text("CREATE LEAD", style: TextStyle(fontWeight: FontWeight.w900)),
      ),
    );
  }
}

