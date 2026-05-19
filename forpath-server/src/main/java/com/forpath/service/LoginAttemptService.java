package com.forpath.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.concurrent.ConcurrentHashMap;

/**
 * 登录尝试锁定服务
 * 内存实现，适用于单机部署场景
 */
@Service
public class LoginAttemptService {

    @Value("${app.security.max-login-attempts:5}")
    private int maxAttempts;

    @Value("${app.security.lock-duration-minutes:15}")
    private long lockDurationMinutes;

    private final ConcurrentHashMap<String, LoginAttempt> attempts = new ConcurrentHashMap<>();

    private String normalizeUsername(String username) {
        return username == null ? "" : username.toLowerCase();
    }

    public void loginSucceeded(String username) {
        attempts.remove(normalizeUsername(username));
    }

    public void loginFailed(String username) {
        String key = normalizeUsername(username);
        attempts.merge(key, new LoginAttempt(1), (old, newOne) -> {
            old.incrementAttempts();
            return old;
        });
    }

    public boolean isBlocked(String username) {
        LoginAttempt attempt = attempts.get(normalizeUsername(username));
        if (attempt == null) {
            return false;
        }
        if (attempt.isExpired(lockDurationMinutes)) {
            attempts.remove(normalizeUsername(username));
            return false;
        }
        return attempt.getAttempts() >= maxAttempts;
    }

    public int getRemainingAttempts(String username) {
        LoginAttempt attempt = attempts.get(normalizeUsername(username));
        if (attempt == null) {
            return maxAttempts;
        }
        return Math.max(0, maxAttempts - attempt.getAttempts());
    }

    private static class LoginAttempt {
        private int attempts;
        private LocalDateTime lastAttempt;

        LoginAttempt() {
            this.attempts = 0;
            this.lastAttempt = LocalDateTime.now();
        }

        LoginAttempt(int attempts) {
            this.attempts = attempts;
            this.lastAttempt = LocalDateTime.now();
        }

        void incrementAttempts() {
            this.attempts++;
            this.lastAttempt = LocalDateTime.now();
        }

        int getAttempts() {
            return attempts;
        }

        boolean isExpired(long lockDurationMinutes) {
            return ChronoUnit.MINUTES.between(lastAttempt, LocalDateTime.now()) > lockDurationMinutes;
        }
    }
}
