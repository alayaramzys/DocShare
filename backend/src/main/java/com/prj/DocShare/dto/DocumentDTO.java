package com.prj.DocShare.dto;

public class DocumentDTO {

    private Long id;
    private String title;
    private Double price;
    private boolean isPublic;

    public DocumentDTO(Long id, String title, Double price, boolean isPublic) {
        this.id = id;
        this.title = title;
        this.price = price;
        this.isPublic = isPublic;
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public Double getPrice() { return price; }
    public boolean isPublic() { return isPublic; }
}
