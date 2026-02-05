package com.prj.DocShare.entity;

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
public class Library {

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
        return document.getOwner().equals(user) ||
                user.getMyDocuments().contains(document) ||
                document.getPrice() == 0 || (document.getPrice() != null && document.getPrice() == 0.0);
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