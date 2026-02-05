package com.prj.DocShare.service;

import com.prj.DocShare.entity.Document;
import com.prj.DocShare.entity.User;
import com.prj.DocShare.repository.DocumentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class DocumentService {

    private final DocumentRepository documentRepository;

    private final WalletService walletService;


    @Transactional
    public Document uploadDocument(Document doc, User owner) {
        doc.setOwner(owner);
        Document docs = documentRepository.save(doc);
        walletService.uploadReward(owner);
        return docs;
    }

    public List<Document> getAllDocuments() {
        return documentRepository.findAll();
    }

    // recherche par ID
    public Document getDocumentById(Long id) {
        return documentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Document non trouvé avec l'id : " + id));
    }

    // recherche par titre
    public List<Document> searchByTitle(String title) {
        return documentRepository.findByTitleContainingIgnoreCase(title);
    }

    @Transactional
    public void deleteDocument(Long id) {
        documentRepository.deleteById(id);
    }
}

