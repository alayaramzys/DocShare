package com.prj.DocShare.controller;

import com.prj.DocShare.entity.Library;
import com.prj.DocShare.service.LibraryService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/libraries")
@CrossOrigin
public class LibraryController {

    private final LibraryService libraryService;

    public LibraryController(LibraryService libraryService) {
        this.libraryService = libraryService;
    }

    @PostMapping
    public Library create(@RequestBody Library library) {
        return libraryService.create(library);
    }

    @GetMapping("/{id}")
    public Library get(@PathVariable Long id) {
        return libraryService.getLibrary(id);
    }
}

