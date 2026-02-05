package com.prj.DocShare.repository;

import com.prj.DocShare.entity.Document;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DocumentRepository extends JpaRepository<Document, Long> {

    List<Document> findByIsPublicTrue();

    List<Document> findByTitleContainingIgnoreCase(String keyword);
}

