package com.prj.DocShare.controller;

import com.prj.DocShare.dto.DocumentDTO;
import com.prj.DocShare.entity.Document;
import com.prj.DocShare.entity.User;
import com.prj.DocShare.service.DocumentService;
import com.prj.DocShare.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/documents")
@RequiredArgsConstructor
public class DocumentController {

    private final DocumentService documentService;
    private final UserService userService;

    //  Upload Doc

    @PostMapping("/upload/{userId}")
    public ResponseEntity<Document> upload(@RequestBody Document document, @PathVariable Long userId) {

        // User owner = userService.findById(userId);
        // Document savedDoc = documentService.uploadDocument(document, owner);
        // return ResponseEntity.ok(savedDoc);
        return ResponseEntity.status(201).build(); // À compléter selon tes méthodes
    }

    //  Lister docs
    @GetMapping
    public List<Document> getAll() {
        return documentService.getAllDocuments();
    }

    // Rechercher par titre
    @GetMapping("/search")
    public List<Document> search(@RequestParam String title) {
        return documentService.searchByTitle(title);
    }

    @GetMapping("/public")
    public List<DocumentDTO> publicDocs() {
        return documentService.getAllDocuments()
                .stream()
                .map(d -> new DocumentDTO(
                        d.getId(),
                        d.getTitle(),
                        d.getPrice(),
                        d.getIsPublic()
                ))
                .toList();
    }
}

