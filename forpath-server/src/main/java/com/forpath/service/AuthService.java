package com.forpath.service;

import com.forpath.dto.LoginRequest;
import com.forpath.dto.LoginResponse;

public interface AuthService {
    LoginResponse login(LoginRequest request);
    LoginResponse getCurrentUser();
    void logout();
}
