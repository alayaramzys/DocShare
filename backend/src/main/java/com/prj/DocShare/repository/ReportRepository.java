package com.prj.DocShare.repository;

import com.prj.DocShare.entity.Report;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReportRepository extends JpaRepository<Report, Long> {

    List<Report> findByStatus(boolean status);
}

