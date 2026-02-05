package com.prj.DocShare.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "users")
@Data
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String username;
    private String email;
    private String password;
    
    @OneToOne(mappedBy = "user", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Wallet wallet;
    
    @OneToMany(mappedBy = "owner", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Document> myDocuments = new ArrayList<>();
    
    // Helper method to add a document
    public void addDocument(Document document) {
        document.setOwner(this);
        this.myDocuments.add(document);
    }
    
    // Helper method to get documents
    public List<Document> getMyDocuments() {
        return myDocuments;
    }
}
