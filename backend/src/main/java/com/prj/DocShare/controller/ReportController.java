package com.prj.DocShare.controller;

import com.prj.DocShare.entity.Report;
import com.prj.DocShare.entity.User;
import com.prj.DocShare.service.ReportService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/reports")
@CrossOrigin
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    @PostMapping
    public Report report(@RequestBody Report report) {
        return reportService.createReport(report.getReportedBy(),report.getDocument(),report.getReason());
    }
}
