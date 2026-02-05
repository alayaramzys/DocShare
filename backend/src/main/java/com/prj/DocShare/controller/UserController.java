package com.prj.DocShare.controller;

import com.prj.DocShare.dto.LoginRequest;
import com.prj.DocShare.dto.UserDTO;
import com.prj.DocShare.entity.User;
import com.prj.DocShare.exception.ResourceNotFoundException;
import com.prj.DocShare.service.UserService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@CrossOrigin
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/{id}")
    public User getUser(@PathVariable Long id) {
        return userService.getUser(id);
    }

    @PostMapping("/login")
    public UserDTO login(@RequestBody LoginRequest request) {
        User user = userService.login(request.getUsername())
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur introuvable"));

        return new UserDTO(user.getId(), user.getUsername(), user.getEmail());
    }

}
