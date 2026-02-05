package com.prj.DocShare.controller;

import com.prj.DocShare.entity.Report;
import com.prj.DocShare.service.AdminService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/reports")
    public List<Report> pendingReports() {
        return adminService.getPendingReports();
    }

    @PostMapping("/reports/{id}/process")
    public Report process(@PathVariable Long id) {
        return adminService.processReport(id);
    }
}

