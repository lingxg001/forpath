package com.forpath.controller;

import com.forpath.dto.PageResult;
import com.forpath.dto.Result;
import com.forpath.entity.User;
import com.forpath.enums.UserStatus;
import com.forpath.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * 用户管理接口
 */
@RestController
@RequestMapping("/api/internal/users")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class UserManagementController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @GetMapping
    @Transactional(readOnly = true)
    public Result<PageResult<Map<String, Object>>> getUsers(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String keyword) {
        Pageable pageable = PageRequest.of(page - 1, size);
        Page<User> userPage;
        if (keyword != null && !keyword.isBlank()) {
            userPage = userRepository.findByUsernameContainingOrRealNameContaining(keyword, keyword, pageable);
        } else {
            userPage = userRepository.findAll(pageable);
        }

        List<Map<String, Object>> list = userPage.getContent().stream().map(this::toMap).collect(Collectors.toList());
        return Result.success(PageResult.of(list, userPage.getTotalElements(), userPage.getTotalPages()));
    }

    @GetMapping("/{id}")
    @Transactional(readOnly = true)
    public Result<Map<String, Object>> getUserById(@PathVariable Long id) {
        return userRepository.findById(id)
                .map(user -> Result.success(toMap(user)))
                .orElse(Result.error("用户不存在"));
    }

    @PostMapping
    public Result<Map<String, Object>> createUser(@RequestBody Map<String, Object> data) {
        User user = new User();
        user.setUsername((String) data.get("username"));
        String rawPassword = (String) data.get("password");
        if (rawPassword == null || rawPassword.isEmpty()) {
            rawPassword = UUID.randomUUID().toString().substring(0, 12);
        }
        user.setPassword(passwordEncoder.encode(rawPassword));
        user.setRealName((String) data.get("name"));
        user.setDepartment((String) data.get("department"));
        user.setStatus(UserStatus.ACTIVE);
        userRepository.save(user);
        return Result.success(toMap(user));
    }

    @PutMapping("/{id}")
    public Result<Map<String, Object>> updateUser(@PathVariable Long id, @RequestBody Map<String, Object> data) {
        User user = userRepository.findById(id).orElse(null);
        if (user == null) return Result.error("用户不存在");
        if (data.containsKey("name")) user.setRealName((String) data.get("name"));
        if (data.containsKey("department")) user.setDepartment((String) data.get("department"));
        if (data.containsKey("phone")) user.setPhone((String) data.get("phone"));
        if (data.containsKey("email")) user.setEmail((String) data.get("email"));
        userRepository.save(user);
        return Result.success(toMap(user));
    }

    private Map<String, Object> toMap(User user) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", user.getId());
        map.put("username", user.getUsername());
        map.put("name", user.getRealName());
        map.put("department", user.getDepartment());
        map.put("phone", user.getPhone());
        map.put("email", user.getEmail());
        map.put("status", user.getStatus() == UserStatus.ACTIVE ? "启用" : "禁用");
        map.put("role", user.getRoles().isEmpty() ? "未分配" : user.getRoles().iterator().next().getRoleName());
        return map;
    }
}
