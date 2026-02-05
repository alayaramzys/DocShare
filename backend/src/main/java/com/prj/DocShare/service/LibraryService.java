package com.prj.DocShare.service;

import com.prj.DocShare.entity.Library;
import com.prj.DocShare.entity.User;
import com.prj.DocShare.entity.Document;
import com.prj.DocShare.repository.LibraryRepository;
import com.prj.DocShare.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class LibraryService {

    private final UserRepository userRepository;
    private final LibraryRepository libraryRepository;

    @Transactional
    public void addToLibrary(User user, Document document) {
        // Add document to user's personal documents
        user.getMyDocuments().add(document);
        userRepository.save(user);
    }

    public boolean hasAccess(User user, Document document) {
        // Check if user has access to a document
        if (document.getOwner().equals(user)) {
            return true;
        }
        if (user.getMyDocuments().contains(document)) {
            return true;
        }
        if (document.getPrice() == null || document.getPrice() == 0.0) {
            return true;
        }
        return false;
    }

    public List<Document> getUserCollection(User user) {
        return user.getMyDocuments();
    }

    public Library getLibrary(Long id) {
        return libraryRepository.findById(id).orElseThrow(() -> 
            new RuntimeException("Library not found"));
    }

    public Library create(Library library) {
        return libraryRepository.save(library);
    }
}
