package com.prj.DocShare.service;

import com.prj.DocShare.entity.Report;
import com.prj.DocShare.repository.ReportRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AdminService {

    private final ReportRepository reportRepository;

    public AdminService(ReportRepository reportRepository) {
        this.reportRepository = reportRepository;
    }

    public List<Report> getPendingReports() {
        return reportRepository.findByStatus(false);
    }

    public Report processReport(Long reportId) {
        Report report = reportRepository.findById(reportId).orElseThrow();
        report.setStatus(true);
        return reportRepository.save(report);
    }
}
