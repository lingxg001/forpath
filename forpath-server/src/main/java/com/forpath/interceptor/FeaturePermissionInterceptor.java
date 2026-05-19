package com.forpath.interceptor;

import com.forpath.annotation.RequireFeature;
import com.forpath.service.FeatureService;
import com.forpath.utils.ResponseUtil;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;

import java.lang.reflect.Method;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * 功能权限拦截器
 * 拦截带有 @RequireFeature 注解的请求
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class FeaturePermissionInterceptor implements HandlerInterceptor {
    
    private final FeatureService featureService;
    
    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        // 只处理方法请求
        if (!(handler instanceof HandlerMethod)) {
            return true;
        }
        
        HandlerMethod handlerMethod = (HandlerMethod) handler;
        Method method = handlerMethod.getMethod();
        
        // 检查方法上的注解
        RequireFeature requireFeature = method.getAnnotation(RequireFeature.class);
        if (requireFeature == null) {
            // 检查类上的注解
            requireFeature = method.getDeclaringClass().getAnnotation(RequireFeature.class);
        }
        
        // 如果没有注解，直接放行
        if (requireFeature == null) {
            return true;
        }
        
        String featureCode = requireFeature.value();
        
        // 获取当前用户角色
        Set<Long> roleIds = getCurrentUserRoleIds();
        
        if (roleIds == null || roleIds.isEmpty()) {
            log.warn("用户未登录，无权访问功能: {}", featureCode);
            ResponseUtil.writeError(response, 401, "请先登录");
            return false;
        }
        
        // 检查是否有功能权限
        boolean hasPermission = featureService.hasFeaturePermission(roleIds, featureCode);
        
        if (!hasPermission) {
            log.warn("用户无权访问功能: {}", featureCode);
            ResponseUtil.writeError(response, 403, requireFeature.message());
            return false;
        }
        
        // 检查功能是否在授权范围内
        boolean isAvailable = featureService.isFeatureAvailable(featureCode);
        
        if (!isAvailable) {
            log.warn("功能 {} 不在当前授权范围内", featureCode);
            ResponseUtil.writeError(response, 403, "当前授权版本不支持该功能，请升级授权");
            return false;
        }
        
        return true;
    }
    
    /**
     * 获取当前用户角色ID列表
     */
    private Set<Long> getCurrentUserRoleIds() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        
        if (authentication == null || !authentication.isAuthenticated()) {
            return null;
        }
        
        // 从权限中提取角色ID
        return authentication.getAuthorities().stream()
                .map(grantedAuthority -> {
                    String authority = grantedAuthority.getAuthority();
                    // 假设角色权限格式为 ROLE_1, ROLE_2
                    if (authority.startsWith("ROLE_")) {
                        try {
                            return Long.parseLong(authority.substring(5));
                        } catch (NumberFormatException e) {
                            return null;
                        }
                    }
                    return null;
                })
                .filter(id -> id != null)
                .collect(Collectors.toSet());
    }
    

}
