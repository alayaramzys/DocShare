package com.prj.DocShare.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LoginResponse {
    
    @JsonProperty("user")
    private UserDTO user;
    
    @JsonProperty("access_token")
    private String token;
    
    @JsonProperty("token_type")
    private String tokenType;
    
    @JsonProperty("expires_in")
    private Long expiresIn;
    
    @JsonProperty("refresh_token")
    private String refreshToken;
    
    @JsonProperty("message")
    private String message;
    
    @JsonProperty("timestamp")
    private LocalDateTime timestamp;
    
    // Helper method to create success response
    public static LoginResponse success(UserDTO user, String token, String refreshToken, Long expiresIn) {
        return LoginResponse.builder()
                .user(user)
                .token(token)
                .tokenType("Bearer")
                .expiresIn(expiresIn)
                .refreshToken(refreshToken)
                .message("Login successful")
                .timestamp(LocalDateTime.now())
                .build();
    }
    
    // Helper method to create error response
    public static LoginResponse error(String message) {
        return LoginResponse.builder()
                .message(message)
                .timestamp(LocalDateTime.now())
                .build();
    }
}