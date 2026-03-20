package com.forpath.config;

import com.forpath.interceptor.FeaturePermissionInterceptor;
import com.forpath.interceptor.LicenseCheckInterceptor;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Web MVC 配置
 * 注册权限拦截器
 */
@Configuration
@RequiredArgsConstructor
public class WebMvcConfig implements WebMvcConfigurer {
    
    private final LicenseCheckInterceptor licenseCheckInterceptor;
    private final FeaturePermissionInterceptor featurePermissionInterceptor;
    
    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        // 注册授权检查拦截器 - 拦截所有 API 请求
        registry.addInterceptor(licenseCheckInterceptor)
                .addPathPatterns("/api/**")
                .excludePathPatterns(
                        "/api/auth/**",
                        "/api/license/check",
                        "/api/license/activate",
                        "/api/trial/**",
                        "/api/public/**"
                );
        
        // 注册功能权限拦截器 - 拦截所有 API 请求
        registry.addInterceptor(featurePermissionInterceptor)
                .addPathPatterns("/api/**")
                .excludePathPatterns(
                        "/api/auth/**",
                        "/api/license/**",
                        "/api/trial/**",
                        "/api/public/**"
                );
    }
}
