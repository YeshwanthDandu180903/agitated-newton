import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'services/tracking_service.dart';
import 'views/login_screen.dart';

void main() {
  runApp(
    ChangeNotifierProvider(
      create: (_) => TrackingService(),
      child: const AgitatedSalesApp(),
    ),
  );
}

class AgitatedSalesApp extends StatelessWidget {
  const AgitatedSalesApp({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Salesperson Field Tracker',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        brightness: Brightness.dark,
        primarySwatch: Colors.teal,
        scaffoldBackgroundColor: const Color(0xFF0B1329),
      ),

      home: const LoginScreen(),
    );
  }
}

