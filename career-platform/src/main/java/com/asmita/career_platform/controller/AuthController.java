package com.asmita.career_platform.controller;

import com.asmita.career_platform.dto.AuthRequest;
import com.asmita.career_platform.dto.AuthResponse;
import com.asmita.career_platform.entity.User;
import com.asmita.career_platform.service.AuthService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @GetMapping("/test")
    public String testApi() {
        return "Backend is working!";
    }

    // Register
    @PostMapping("/register")
    public String registerUser(
            @RequestBody User user
    ) {

        return authService.register(user);
    }

    // Login
    @PostMapping("/login")
    public AuthResponse login(
            @RequestBody AuthRequest request
    ) {

        return authService.login(request);
    }
}