package com.forpath.service.impl;

import com.forpath.dto.LoginRequest;
import com.forpath.dto.LoginResponse;
import com.forpath.entity.License;
import com.forpath.entity.User;
import com.forpath.repository.UserRepository;
import com.forpath.service.AuthService;
import com.forpath.service.LicenseConfigService;
import com.forpath.service.LicenseService;
import com.forpath.service.LoginAttemptService;
import com.forpath.utils.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;
    private final LicenseService licenseService;
    private final LicenseConfigService licenseConfigService;
    private final LoginAttemptService loginAttemptService;

    @Override
    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest request) {
        String username = request.getUsername();
        
        // 检查账号是否被锁定
        if (loginAttemptService.isBlocked(username)) {
            throw new RuntimeException("登录失败次数过多，账号已锁定，请15分钟后重试");
        }
        
        try {
            Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                    username,
                    request.getPassword()
                )
            );

            SecurityContextHolder.getContext().setAuthentication(authentication);
            UserDetails userDetails = (UserDetails) authentication.getPrincipal();
            
            User user = userRepository.findByUsername(userDetails.getUsername())
                    .orElseThrow(() -> new RuntimeException("用户不存在"));

            String role = user.getRoles().isEmpty() ? "USER" : 
                    user.getRoles().iterator().next().getRoleCode();

            String token = jwtUtil.generateToken(user.getUsername(), user.getId(), role);

            LoginResponse response = new LoginResponse();
            response.setToken(token);
            response.setUserId(user.getId());
            response.setUsername(user.getUsername());
            response.setRealName(user.getRealName());
            response.setRole(role);
            response.setAvatar(user.getAvatar());
            
            // 添加授权信息
            response.setLicenseInfo(getLicenseInfo());
            
            // 登录成功，清除失败记录
            loginAttemptService.loginSucceeded(username);

            return response;
        } catch (org.springframework.security.core.AuthenticationException e) {
            // 登录失败，记录失败次数
            loginAttemptService.loginFailed(username);
            int remaining = loginAttemptService.getRemainingAttempts(username);
            if (remaining <= 0) {
                throw new RuntimeException("登录失败次数过多，账号已锁定，请15分钟后重试");
            }
            throw new RuntimeException("用户名或密码错误，还剩 " + remaining + " 次机会");
        }
    }
    
    /**
     * 获取当前授权信息
     */
    private LoginResponse.LicenseInfo getLicenseInfo() {
        Optional<License> licenseOpt = licenseService.getCurrentLicense();
        if (licenseOpt.isEmpty()) {
            return null;
        }
        
        License license = licenseOpt.get();
        LoginResponse.LicenseInfo info = new LoginResponse.LicenseInfo();
        info.setLicenseType(license.getLicenseType().name());
        info.setLicenseTypeDesc(license.getLicenseType().getDescription());
        info.setRemainingDays(license.getRemainingDays());
        info.setTotalDays(license.getLicenseType().getDefaultDays());
        info.setEndDate(license.getEndDate().toString());
        
        // 获取启用的功能列表
        List<String> enabledFeatures = licenseConfigService.getLicenseFeatureConfig(license.getLicenseType())
                .getFeatures()
                .stream()
                .filter(f -> f.getEnabled())
                .map(f -> f.getFeatureCode())
                .collect(Collectors.toList());
        info.setEnabledFeatures(enabledFeatures);
        
        return info;
    }

    @Override
    @Transactional(readOnly = true)
    public LoginResponse getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new RuntimeException("未登录");
        }

        String username = authentication.getName();
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("用户不存在"));

        String role = user.getRoles().isEmpty() ? "USER" : 
                user.getRoles().iterator().next().getRoleCode();

        LoginResponse response = new LoginResponse();
        response.setUserId(user.getId());
        response.setUsername(user.getUsername());
        response.setRealName(user.getRealName());
        response.setRole(role);
        response.setAvatar(user.getAvatar());
        
        // 添加授权信息
        response.setLicenseInfo(getLicenseInfo());

        return response;
    }

    @Override
    public void logout() {
        SecurityContextHolder.clearContext();
    }
}
