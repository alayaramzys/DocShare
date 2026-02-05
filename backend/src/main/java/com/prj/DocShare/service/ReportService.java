package com.prj.DocShare.service;

import com.prj.DocShare.entity.Document;
import com.prj.DocShare.entity.Report;
import com.prj.DocShare.entity.User;
import com.prj.DocShare.repository.ReportRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final ReportRepository reportRepository;

    @Transactional
    public Report createReport(User reporter, Document document, String reason) {
        Report report = new Report();
        report.setReportedBy(reporter);
        report.setDocument(document);
        report.setReason(reason);
        report.setStatus(false);

        return reportRepository.save(report);
    }

    // admin only
    public List<Report> getAllReports() {
        return reportRepository.findAll();
    }

    // admin only
    @Transactional
    public void resolveReport(Long reportId, boolean newStatus) {
        Report report = reportRepository.findById(reportId)
                .orElseThrow(() -> new RuntimeException("Signalement introuvable"));

        report.setStatus(newStatus);
        reportRepository.save(report);
    }
}

