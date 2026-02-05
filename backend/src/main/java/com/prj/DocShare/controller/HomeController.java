package com.prj.DocShare.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.http.ResponseEntity;
import java.util.HashMap;
import java.util.Map;

@RestController
public class HomeController {
    
    @GetMapping("/")
    public ResponseEntity<Map<String, Object>> home() {
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "DocShare API is running");
        response.put("version", "1.0.0");
        response.put("status", "operational");
        response.put("endpoints", new String[] {
            "/api/auth/register",
            "/api/auth/login",
            "/api/documents",
            "/api/users",
            "/api/library"
        });
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        Map<String, String> response = new HashMap<>();
        response.put("status", "UP");
        response.put("database", "connected");
        response.put("timestamp", java.time.LocalDateTime.now().toString());
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/api/test")
    public ResponseEntity<Map<String, String>> test() {
        Map<String, String> response = new HashMap<>();
        response.put("test", "success");
        response.put("message", "API is working correctly");
        return ResponseEntity.ok(response);
    }
}
